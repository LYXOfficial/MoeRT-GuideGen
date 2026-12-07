/**
 * 导出 PNG 专用的按需字体内联器。
 *
 * 解决两个导出性能杀手：
 *  1. modern-screenshot 默认忽略 unicode-range，会把 Noto Sans SC / Blueaka 全部 ~1000+ 切片
 *     全部打包进 ~70MB SVG，导致主线程卡死；
 *  2. 项目全量注册了 11 套主题样式表（含多份外部 Google Fonts 镜像 @import），若不按当前画板
 *     实际已加载字族过滤 @import URL，每次导出都会白等无关远程 CSS 拉取。
 *
 * 这里只做精准最小集内联：
 *  - 仅扫描含真实文本的节点，收集实际用到的 font-family、字重与字符码位；
 *  - 结合 document.fonts 的 loaded 状态剔除「写在 fallback 链里但从未实际渲染」的字族；
 *  - 远程 @import 先按 URL 里的 family 参数过滤，无关外部样式表绝不发请求；
 *  - 命中的字体文件走会话级内存缓存（含失败短缓存）+ 并发限流 + 超时保护。
 */

interface ParsedFontFace {
  family: string;
  rawFamily: string;
  weight: string;
  style: string;
  unicodeRange: string;
  src: string;
  baseUrl: string;
}

/** 远程 @import CSS 文本缓存（空串表示拉取失败，避免每次重复等超时） */
const remoteCssCache = new Map<string, string>();
/** 字体文件 URL -> data:...;base64,... 缓存（null 表示失败短缓存） */
const fontDataUrlCache = new Map<string, string | null>();

const IGNORED_CLASS_PARTS = [
  "operation-btn",
  "guide-item-hint",
  "sortable-",
  "dnd-kit-",
  "drag-overlay",
  "guide-item-selected-mask",
  "guide-item-dashed-frame",
];

function isIgnoredElement(el: Element | null): boolean {
  let cur: Element | null = el;
  while (cur) {
    if (cur.id?.startsWith("empty-")) return true;
    const cls = cur.classList;
    if (cls && cls.length > 0) {
      for (const name of cls) {
        if (IGNORED_CLASS_PARTS.some(part => name.includes(part))) return true;
      }
    }
    cur = cur.parentElement;
  }
  return false;
}

function splitFamilies(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map(s => s.trim().replace(/^["']|["']$/g, "").toLowerCase())
    .filter(Boolean);
}

function normalizeFamily(raw: string): string {
  return raw.trim().replace(/^["']|["']$/g, "").toLowerCase();
}

/** 从 Google Fonts / 镜像 CSS URL 的 ?family= 参数中解析声明的字族名 */
function extractFamiliesFromCssUrl(url: string): string[] {
  try {
    const parsed = new URL(url, window.location.href);
    const params = parsed.searchParams.getAll("family");
    if (params.length === 0) return [];
    const families: string[] = [];
    for (const p of params) {
      // 兼容 css2 (`Noto Sans SC:wght@400;500`) 和 v1 (`Noto Serif TC:700|Foo:400`)
      for (const piece of p.split("|")) {
        const name = piece.split(":")[0]?.trim();
        if (name) families.push(normalizeFamily(name));
      }
    }
    return families;
  } catch {
    return [];
  }
}

/** 解析 CSS unicode-range，判断是否命中码位集合中的任意字符 */
function matchesUnicodeRange(
  rangeStr: string,
  codePoints: Set<number>
): boolean {
  const trimmed = rangeStr.trim();
  if (!trimmed) return true;
  if (codePoints.size === 0) return false;

  const ranges: Array<[number, number]> = [];
  for (const part of trimmed.split(",")) {
    const token = part.trim().toUpperCase();
    if (!token) continue;
    const m = /^U\+([0-9A-F?]+)(?:-([0-9A-F]+))?$/.exec(token);
    if (!m) return true;
    const startRaw = m[1];
    const endRaw = m[2];
    if (startRaw.includes("?")) {
      const lo = Number.parseInt(startRaw.replace(/\?/g, "0"), 16);
      const hi = Number.parseInt(startRaw.replace(/\?/g, "F"), 16);
      if (Number.isFinite(lo) && Number.isFinite(hi)) ranges.push([lo, hi]);
    } else if (endRaw) {
      const lo = Number.parseInt(startRaw, 16);
      const hi = Number.parseInt(endRaw, 16);
      if (Number.isFinite(lo) && Number.isFinite(hi)) ranges.push([lo, hi]);
    } else {
      const cp = Number.parseInt(startRaw, 16);
      if (Number.isFinite(cp)) ranges.push([cp, cp]);
    }
  }

  if (ranges.length === 0) return true;
  for (const cp of codePoints) {
    for (const [lo, hi] of ranges) {
      if (cp >= lo && cp <= hi) return true;
    }
  }
  return false;
}

/** 解析单条 @font-face 的字重是否覆盖任意已用字重 */
function matchesWeight(ruleWeight: string, usedWeights: Set<number>): boolean {
  const w = ruleWeight.trim().toLowerCase();
  if (!w || usedWeights.size === 0) return true;
  if (w === "normal") return usedWeights.has(400);
  if (w === "bold") return usedWeights.has(700);
  const rangeMatch = /^(\d+)\s+(\d+)$/.exec(w);
  if (rangeMatch) {
    const lo = Number(rangeMatch[1]);
    const hi = Number(rangeMatch[2]);
    for (const uw of usedWeights) {
      if (uw >= lo && uw <= hi) return true;
    }
    return false;
  }
  const single = Number(w);
  if (!Number.isFinite(single)) return true;
  return usedWeights.has(single);
}

/** 从文本中解析 @font-face 声明块（用于远程 @import 拉回来的 CSS） */
function parseFontFaceBlocks(cssText: string, baseUrl: string): ParsedFontFace[] {
  const cleaned = cssText.replace(/\/\*[\s\S]*?\*\//g, "");
  const out: ParsedFontFace[] = [];
  const re = /@font-face\s*\{([^}]+)\}/gi;
  let match: RegExpExecArray | null = re.exec(cleaned);
  while (match) {
    const body = match[1];
    const getProp = (prop: string): string => {
      const propRe = new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`, "i");
      return propRe.exec(body)?.[1]?.trim() ?? "";
    };
    const rawFamily = getProp("font-family").replace(/^["']|["']$/g, "");
    const family = normalizeFamily(rawFamily);
    const src = getProp("src");
    if (family && src && /url\(/i.test(src)) {
      out.push({
        family,
        rawFamily,
        weight: getProp("font-weight"),
        style: getProp("font-style"),
        unicodeRange: getProp("unicode-range"),
        src,
        baseUrl,
      });
    }
    match = re.exec(cleaned);
  }
  return out;
}

async function fetchWithTimeout(
  url: string,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchRemoteCss(url: string): Promise<string> {
  const cached = remoteCssCache.get(url);
  if (cached !== undefined) return cached;
  try {
    const res = await fetchWithTimeout(url, 4000);
    if (!res.ok) {
      remoteCssCache.set(url, "");
      return "";
    }
    const text = await res.text();
    remoteCssCache.set(url, text);
    return text;
  } catch {
    remoteCssCache.set(url, "");
    return "";
  }
}

async function fetchAsDataUrl(url: string): Promise<string | null> {
  if (fontDataUrlCache.has(url)) {
    return fontDataUrlCache.get(url) ?? null;
  }
  try {
    const res = await fetchWithTimeout(url, 6000);
    if (!res.ok) {
      fontDataUrlCache.set(url, null);
      return null;
    }
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ""));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
    fontDataUrlCache.set(url, dataUrl || null);
    return dataUrl || null;
  } catch {
    fontDataUrlCache.set(url, null);
    return null;
  }
}

/** 读取浏览器当前已真正加载过（status === "loaded"）的 webfont 字族集合 */
function getLoadedWebFontFamilies(doc: Document): Set<string> {
  const loaded = new Set<string>();
  try {
    for (const face of doc.fonts) {
      if (face.status === "loaded") {
        loaded.add(normalizeFamily(face.family));
      }
    }
  } catch {
    // ignore
  }
  return loaded;
}

/** 只收集与目标字族集合相关的 @font-face（无关的远程 @import 绝不发请求） */
async function collectRelevantFontFaces(
  doc: Document,
  targetFamilies: Set<string>
): Promise<ParsedFontFace[]> {
  const faces: ParsedFontFace[] = [];
  const importUrls = new Set<string>();

  const shouldFetchImport = (resolvedUrl: string): boolean => {
    const urlFamilies = extractFamiliesFromCssUrl(resolvedUrl);
    if (urlFamilies.length === 0) return true;
    return urlFamilies.some(f => targetFamilies.has(f));
  };

  const walkRules = (rules: CSSRuleList, baseUrl: string) => {
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSFontFaceRule) {
        const rawFamily = rule.style
          .getPropertyValue("font-family")
          .trim()
          .replace(/^["']|["']$/g, "");
        const family = normalizeFamily(rawFamily);
        if (!family || !targetFamilies.has(family)) continue;
        const src = rule.style.getPropertyValue("src");
        if (src && /url\(/i.test(src)) {
          faces.push({
            family,
            rawFamily,
            weight: rule.style.getPropertyValue("font-weight"),
            style: rule.style.getPropertyValue("font-style"),
            unicodeRange: rule.style.getPropertyValue("unicode-range"),
            src,
            baseUrl,
          });
        }
      } else if (rule instanceof CSSImportRule) {
        if (rule.href) {
          const resolved = new URL(rule.href, baseUrl).href;
          if (!shouldFetchImport(resolved)) continue;
          try {
            if (rule.styleSheet?.cssRules?.length) {
              walkRules(rule.styleSheet.cssRules, resolved);
              continue;
            }
          } catch {
            // cross-origin sheet: fallback to fetch
          }
          importUrls.add(resolved);
        }
      } else if ("cssRules" in rule) {
        try {
          walkRules((rule as CSSGroupingRule).cssRules, baseUrl);
        } catch {
          // ignore
        }
      }
    }
  };

  for (const sheet of Array.from(doc.styleSheets)) {
    const sheetBase = sheet.href || window.location.href;
    try {
      if (sheet.cssRules?.length) {
        walkRules(sheet.cssRules, sheetBase);
      }
    } catch {
      if (sheet.href && shouldFetchImport(sheet.href)) {
        importUrls.add(sheet.href);
      }
    }
  }

  if (importUrls.size > 0) {
    const fetched = await Promise.all(
      Array.from(importUrls).map(async url => ({
        url,
        css: await fetchRemoteCss(url),
      }))
    );
    for (const { url, css } of fetched) {
      if (!css) continue;
      for (const f of parseFontFaceBlocks(css, url)) {
        if (targetFamilies.has(f.family)) faces.push(f);
      }
    }
  }

  return faces;
}

const URL_RE = /url\(\s*(['"]?)([^'")]+)\1\s*\)/gi;

/**
 * 为指定画板根节点生成精简后的内联 @font-face CSS 文本。
 */
export async function buildExportFontCss(guide: HTMLElement): Promise<string> {
  const usedFamilies = new Set<string>();
  const usedWeights = new Set<number>();
  const usedCodePoints = new Set<number>();
  const inspectedEls = new Set<Element>();

  // 1. 只遍历真实包含文本的节点，同时收集码位、字族与字重（跳过纯图形 path/line/div）
  const walker = document.createTreeWalker(guide, NodeFilter.SHOW_TEXT);
  let textNode = walker.nextNode();
  while (textNode) {
    const content = textNode.nodeValue ?? "";
    const parent = textNode.parentElement;
    if (parent && /\S/.test(content) && !isIgnoredElement(parent)) {
      for (const ch of content) {
        if (!/\s/.test(ch)) {
          const cp = ch.codePointAt(0);
          if (cp !== undefined) usedCodePoints.add(cp);
        }
      }
      if (!inspectedEls.has(parent)) {
        inspectedEls.add(parent);
        const cs = getComputedStyle(parent);
        for (const f of splitFamilies(cs.fontFamily)) usedFamilies.add(f);
        const attrFamily = parent.getAttribute("font-family");
        if (attrFamily) {
          for (const f of splitFamilies(attrFamily)) usedFamilies.add(f);
        }
        const w = Number.parseInt(cs.fontWeight, 10);
        if (Number.isFinite(w)) usedWeights.add(w);
      }
    }
    textNode = walker.nextNode();
  }

  if (usedFamilies.size === 0 || usedCodePoints.size === 0) {
    return "";
  }

  // 2. 与 document.fonts 实际已加载字族求交集：
  // 浏览器只会把画板上真的渲染到字的 webfont 标为 loaded；
  // 例如国铁主题写了 `"SimHei", "Noto Sans SC"`，若 SimHei 已覆盖全部字形、
  // Noto Sans SC 一条切片都没加载过，就直接跳过，无需白拉 Noto Sans SC CSS 和切片。
  const loadedWebFamilies = getLoadedWebFontFamilies(guide.ownerDocument);
  let targetFamilies = usedFamilies;
  if (loadedWebFamilies.size > 0) {
    const intersection = new Set<string>();
    for (const f of usedFamilies) {
      if (loadedWebFamilies.has(f)) intersection.add(f);
    }
    if (intersection.size > 0) {
      targetFamilies = intersection;
    }
  }

  // 3. 收集并按「字族 + unicode-range + 字重」筛选 @font-face
  const allFaces = await collectRelevantFontFaces(
    guide.ownerDocument,
    targetFamilies
  );
  const byFamilyAndRange = allFaces.filter(f =>
    matchesUnicodeRange(f.unicodeRange, usedCodePoints)
  );

  const matchedByFamily = new Map<string, ParsedFontFace[]>();
  for (const f of byFamilyAndRange) {
    const arr = matchedByFamily.get(f.family) ?? [];
    arr.push(f);
    matchedByFamily.set(f.family, arr);
  }

  const selected: ParsedFontFace[] = [];
  const seenKeys = new Set<string>();
  for (const [, list] of matchedByFamily) {
    const weightMatched = list.filter(f => matchesWeight(f.weight, usedWeights));
    const chosen = weightMatched.length > 0 ? weightMatched : list;
    for (const f of chosen) {
      const key = `${f.family}|${f.weight}|${f.style}|${f.unicodeRange}|${f.src}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      selected.push(f);
    }
  }

  if (selected.length === 0) return "";

  // 4. 拉取命中的字体绝对 URL（已缓存的直接 0ms 跳过）
  const urlsToFetch = new Set<string>();
  for (const f of selected) {
    URL_RE.lastIndex = 0;
    let m: RegExpExecArray | null = URL_RE.exec(f.src);
    while (m) {
      const rawUrl = m[2].trim();
      if (rawUrl && !rawUrl.startsWith("data:")) {
        try {
          const abs = new URL(rawUrl, f.baseUrl).href;
          if (!fontDataUrlCache.has(abs)) urlsToFetch.add(abs);
        } catch {
          // ignore malformed url
        }
      }
      m = URL_RE.exec(f.src);
    }
  }

  if (urlsToFetch.size > 0) {
    const queue = Array.from(urlsToFetch);
    const CONCURRENCY = 8;
    const worker = async () => {
      while (queue.length > 0) {
        const url = queue.pop();
        if (!url) break;
        await fetchAsDataUrl(url);
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker)
    );
  }

  // 5. 拼装内联 @font-face CSS
  const cssParts: string[] = [];
  for (const f of selected) {
    let embedded = false;
    const replacedSrc = f.src.replace(URL_RE, (full, _quote, rawUrl: string) => {
      const trimmed = rawUrl.trim();
      if (trimmed.startsWith("data:")) {
        embedded = true;
        return full;
      }
      try {
        const abs = new URL(trimmed, f.baseUrl).href;
        const dataUrl = fontDataUrlCache.get(abs);
        if (dataUrl) {
          embedded = true;
          return `url("${dataUrl}")`;
        }
      } catch {
        // ignore
      }
      return full;
    });
    if (!embedded) continue;
    const lines = [
      `font-family: "${f.rawFamily || f.family}";`,
      `src: ${replacedSrc};`,
      f.weight ? `font-weight: ${f.weight};` : "",
      f.style ? `font-style: ${f.style};` : "",
      f.unicodeRange ? `unicode-range: ${f.unicodeRange};` : "",
    ].filter(Boolean);
    cssParts.push(`@font-face {\n  ${lines.join("\n  ")}\n}`);
  }

  return cssParts.join("\n");
}
