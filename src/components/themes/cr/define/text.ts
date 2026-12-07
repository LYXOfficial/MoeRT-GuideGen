import { useEffect, useState } from "react";
import { fontFamilyEn, fontFamilyZh } from "./colors";

/**
 * 中国铁路主题的字体/度量工具（照深圳/广州那套）。
 *
 * 汉字用思源黑体（Noto Sans SC，标准 §4.2 的「汉仪中黑简体」的 OFL 替代，默认 500），
 * 拉丁字母与数字用 Arial（`/fonts/Arial.ttf`，标准 §4.2 明确指定）。
 * 比例换算一律用**墨迹**（中文 ink ≈ 0.88em、拉丁 cap ≈ 0.716em），不用 fontSize 居中。
 */
export type TextWeight = "normal" | "medium" | "bold";

export const WEIGHT_VALUE: Record<TextWeight, number> = {
  normal: 400,
  medium: 500,
  bold: 700,
};

/** 字重 → CSS 数值；也接受直接给数值（字号数字要同时喂测量和 fontWeight） */
export const weightCss = (weight: TextWeight | number): number =>
  typeof weight === "number" ? weight : WEIGHT_VALUE[weight];

/** 中文字体串（用于 canvas measureText 与 SVG font-family） */
export const fontZh = (weight: TextWeight | number, size: number): string =>
  `${weightCss(weight)} ${size}px ${fontFamilyZh}`;

/** 拉丁/数字字体串 */
export const fontEn = (weight: TextWeight | number, size: number): string =>
  `${weightCss(weight)} ${size}px ${fontFamilyEn}`;

/** 单行文本的空白预处理（实现统一在 utils/svgText） */
export { normalizeSvgLine } from "../../../../utils/svgText";

let measureCtx: CanvasRenderingContext2D | null = null;

/** 用 canvas 量文字宽度；无 DOM 环境时退化为按字号估算，保证不抛错 */
export const measureText = (text: string, font: string): number => {
  if (!text) return 0;
  if (!measureCtx && typeof document !== "undefined") {
    measureCtx = document.createElement("canvas").getContext("2d");
  }
  if (!measureCtx) {
    const size = Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 12);
    return Array.from(text).length * size * 0.6;
  }
  measureCtx.font = font;
  return measureCtx.measureText(text).width;
};

/**
 * 字体就绪开关：云端 SimHei（R2 WOFF2）与 Arial 是异步加载的，
 * 显式触发 load 并在就绪后清掉墨迹缓存，避免首帧按回退字体量宽。
 */
export const useFontsReady = (): boolean => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    const loads = [
      document.fonts?.load('400 16px "SimHei"').catch(() => []),
      document.fonts?.load('500 16px "SimHei"').catch(() => []),
      document.fonts?.load('700 16px "SimHei"').catch(() => []),
      document.fonts?.load('400 16px "Arial"').catch(() => []),
      document.fonts?.ready.catch(() => undefined),
    ];
    Promise.all(loads)
      .then(() => {
        clearInkCache();
        if (mounted) setReady(true);
      })
      .catch(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);
  return ready;
};

/**
 * 文字**墨迹**边界（不是排字宽度）。
 *
 * 以 `<text x=0 textAnchor="start">` 绘制时：墨迹范围 = [-inkLeft, +inkRight]。
 */
export interface InkMetrics {
  /** 原点左侧的墨迹宽度（正数；**可为负** = 墨迹起点在原点右侧，即首字 side bearing） */
  inkLeft: number;
  /** 原点右侧的墨迹宽度（正数） */
  inkRight: number;
  /** 墨迹总宽 = inkLeft + inkRight（有前导空白时 inkLeft 钳成 0，前导空格也算进宽度） */
  inkWidth: number;
  /** 基线以上的墨迹高度（实际值，比 0.88em 准） */
  inkAscent: number;
  /** 基线以下的墨迹高度 */
  inkDescent: number;
}

/** 空文本（或没扫到墨迹）的零值 */
const EMPTY_INK: InkMetrics = {
  inkLeft: 0,
  inkRight: 0,
  inkWidth: 0,
  inkAscent: 0,
  inkDescent: 0,
};

/**
 * 扫描直接在**目标字号**的 1× 画布上绘制，不做字号超采样。
 *
 * 实测（Linux/FreeType，Arial 13.5px）：把字号放大 4 倍再扫，字形被网格拟合得更高，
 * ascent 比浏览器真正画出来的多 0.75–0.93px；1× 绘制 + 边界像素 alpha 覆盖率细化
 * （≈0.1px 精度）才和 SVG 实际墨迹一致。
 */
const INK_SCALE = 1;

/** 扫描结果缓存条数上限（超了按 FIFO 丢最旧的一条） */
const INK_CACHE_LIMIT = 600;

/**
 * 墨迹扫描专用 canvas。
 * 与 measureText 的 measureCtx 分开：这里会设 letterSpacing，
 * 共用一个上下文会把字距残留给排字宽测量。
 */
let inkCanvas: HTMLCanvasElement | null = null;
let inkCtx: CanvasRenderingContext2D | null = null;

const inkCache = new Map<string, InkMetrics>();

/**
 * 缓存整体失效。
 *
 * 云端思源黑体是异步加载的：首帧量到的可能是回退字体（PingFang / SimHei），
 * 不清缓存就会把错值永久留住，所以 fonts.ready 与 loadingdone 都要清。
 */
const clearInkCache = () => inkCache.clear();

if (typeof document !== "undefined") {
  // 之后的二次加载（换字重、字体晚到）由 loadingdone 兜住
  document.fonts?.addEventListener?.("loadingdone", clearInkCache);
  document.fonts?.ready.then(clearInkCache).catch(() => {});
}

/** 取字号：优先用调用方给的 fontSize，否则从字体串里解析 */
const fontSizeOf = (font: string, fontSize: number): number =>
  Number.isFinite(fontSize) && fontSize > 0
    ? fontSize
    : Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 12);

/** 无 DOM 环境（SSR / 测试）的兜底：按字号估算，保证不抛错 */
const estimateInk = (text: string, font: string): InkMetrics => {
  const size = fontSizeOf(font, 0);
  const width = Array.from(text).length * size * 0.6;
  return {
    inkLeft: 0,
    inkRight: width,
    inkWidth: width,
    inkAscent: size * 0.88,
    inkDescent: size * 0.12,
  };
};

/**
 * 像素扫描墨迹框。
 *
 * 为什么不用 measureText().actualBoundingBox*：
 * 本项目只装了 Arial 400（/fonts/Arial.ttf），700 字重是浏览器**合成**的，
 * canvas 的 actualBoundingBox 与 SVG 里真实渲染的墨迹对不上（合成加粗的横向加厚、
 * 中文的左右 side bearing 都量不准），深圳主题的文字因此被裁切、压到相邻组件。
 * canvas 与 SVG 用同一个 font 串绘制时栅格化方式一致，扫描像素即为 SVG 的实际墨迹。
 */
const scanInk = (
  text: string,
  font: string,
  letterSpacing: number,
  size: number
): InkMetrics => {
  if (!inkCanvas && typeof document !== "undefined") {
    inkCanvas = document.createElement("canvas");
    inkCtx = inkCanvas.getContext("2d", { willReadFrequently: true });
  }
  const canvas = inkCanvas;
  const ctx = inkCtx;
  if (!canvas || !ctx) return estimateInk(text, font);

  // letterSpacing 在部分浏览器 / TS lib 里没有声明；单独取个别名做能力探测，
  // 直接在 ctx 上用 in 会让 TS 把 ctx 收窄成 never（别名条件收窄）
  const spacingCtx = ctx as CanvasRenderingContext2D & {
    letterSpacing?: string;
  };
  const supportsLetterSpacing = typeof spacingCtx.letterSpacing === "string";
  const scale = INK_SCALE;
  // SVG 的 letter-spacing 无单位 = px；组件那边传的是 em 比例（letterSpacing * fontSize）
  const deviceSpacing = letterSpacing * size * scale;
  // 四周留白：墨迹可能探出排字框（side bearing / 合成粗体），给足 1em
  const padding = Math.ceil(size * scale) + 8;

  // 先量排字宽：改 canvas 尺寸会重置上下文状态，所以这一步用 1×1 探针
  canvas.width = 1;
  canvas.height = 1;
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  if (supportsLetterSpacing) spacingCtx.letterSpacing = `${deviceSpacing}px`;
  const advanceWidth = ctx.measureText(text).width;

  const width = Math.max(1, Math.ceil(padding * 2 + advanceWidth));
  const baselineY = padding + Math.ceil(size * scale);
  const height = Math.max(
    1,
    baselineY + Math.ceil(size * scale * 0.5) + Math.ceil(padding * 0.5)
  );

  // 改尺寸会重置 font / textAlign / letterSpacing，重设一遍
  canvas.width = width;
  canvas.height = height;
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#000000";
  if (supportsLetterSpacing) spacingCtx.letterSpacing = `${deviceSpacing}px`;

  const originX = padding;
  if (supportsLetterSpacing || deviceSpacing === 0) {
    // 整串一次画：与 <text letterSpacing> 一致，保留字偶间距（kerning）
    ctx.fillText(text, originX, baselineY);
  } else {
    // 不支持 letterSpacing：逐字符画，advance = 排字宽 + 字距
    let x = originX;
    for (const ch of text) {
      ctx.fillText(ch, x, baselineY);
      x += ctx.measureText(ch).width + deviceSpacing;
    }
  }

  const data = ctx.getImageData(0, 0, width, height).data;
  let minX = width;
  let maxX = -1;
  let minY = height;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    const row = y * width * 4;
    for (let x = 0; x < width; x++) {
      if (data[row + x * 4 + 3] >= 128) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return EMPTY_INK;

  // 边界像素再细分到亚像素：alpha 即该像素的覆盖率，边缘 = 索引 + 覆盖率。
  // 精度靠这一步（而不是放大字号）来保证，避免字形网格拟合造成的系统性偏差。
  const colMax = new Uint8Array(width);
  const rowMax = new Uint8Array(height);
  for (let y = minY; y <= maxY; y++) {
    const row = y * width * 4;
    for (let x = minX; x <= maxX; x++) {
      const a = data[row + x * 4 + 3];
      if (a >= 128) {
        if (a > colMax[x]) colMax[x] = a;
        if (a > rowMax[y]) rowMax[y] = a;
      }
    }
  }
  const left = minX + 1 - colMax[minX] / 255;
  const right = maxX + colMax[maxX] / 255;
  const top = minY + 1 - rowMax[minY] / 255;
  const bottom = maxY + rowMax[maxY] / 255;

  // inkLeft **允许为负**（墨迹起点在原点右侧 = 首字 side bearing）：不钳制，左对齐的墨迹才真正贴到
  // 盒子左缘、居中才真正居中 —— 钳成 0 会让左对齐凭空多缩进 1–2px（实测）。
  // 唯一例外是**前导空白**：Text 用 xmlSpace="preserve" 原样保留用户敲的空格，墨迹对齐会把前导空格吃掉，
  // 所以有前导空白时钳回 0（空格照常显示成缩进）。
  const rawLeft = (originX - left) / scale;
  const inkLeft = /^\s/.test(text) ? Math.max(0, rawLeft) : rawLeft;
  const inkRight = Math.max(0, (right - originX) / scale);
  return {
    inkLeft,
    inkRight,
    inkWidth: inkLeft + inkRight,
    inkAscent: Math.max(0, (baselineY - top) / scale),
    inkDescent: Math.max(0, (bottom - baselineY) / scale),
  };
};

export const measureInk = (
  text: string,
  font: string,
  letterSpacing = 0,
  fontSize = 0
): InkMetrics => {
  if (!text) return EMPTY_INK;
  const size = fontSizeOf(font, fontSize);
  const key = `${text}\u0001${font}\u0001${letterSpacing}\u0001${size}`;
  const cached = inkCache.get(key);
  // 返回副本：度量对象是共享缓存，调用方改字段不该污染后续渲染
  if (cached) return { ...cached };

  const metrics = scanInk(text, font, letterSpacing, size);
  if (inkCache.size >= INK_CACHE_LIMIT) {
    const oldest = inkCache.keys().next();
    if (!oldest.done) inkCache.delete(oldest.value);
  }
  inkCache.set(key, metrics);
  return metrics;
};

/** 按对齐方式求「让墨迹边界对齐」所需的绘制原点偏移 */
export const inkShift = (
  metrics: InkMetrics,
  width: number,
  align: "left" | "center" | "right"
): number => {
  if (align === "right") return width - metrics.inkRight;
  if (align === "center")
    return width / 2 - (metrics.inkRight - metrics.inkLeft) / 2;
  return metrics.inkLeft;
};
