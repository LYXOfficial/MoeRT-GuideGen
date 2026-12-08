/**
 * 把 Semi 挂在 body 上的浮层（下拉选择器 / 取色板 / 气泡 / tooltip）
 * 限制在视口内 —— 全主题、全浮层通用。
 *
 * 背景：Semi 浮层的定位容器是 body，autoAdjustOverflow 也按 body 的尺寸判断；
 * 一旦有浮层把 document 撑高（或 body 比视口高），它就永远认为「放得下」，
 * 不会向上翻转。表现为：编辑弹窗里的选择器 / 取色板超出屏幕下沿，
 * 且整页出现竖向滚动条（配合 global.css 里 html/body 的 overflow:hidden，
 * 滚动条已消灭，这里负责把浮层本身拉回视口）。
 *
 * 做法：MutationObserver 盯浮层的出现与 style/class 变化（Semi 重定位会改
 * .semi-portal-inner 的内联 top/left），直接在回调里把越界浮层用独立的
 * translate 属性推回视口。注意两点：
 * - 不用 requestAnimationFrame：页面不可见 / 被遮挡时 rAF 会被跳过，
 *   MutationObserver 的微任务回调不受影响；
 * - 不用 transform：Semi 的入场动画在 transform 上，fill-mode: forwards
 *   会盖掉内联值；translate 是独立属性，互不干扰；
 * - 量几何前不清空 translate，而是把它的当前值从 rect 里减掉还原原始位置，
 *   且只在目标值变化时才写 —— 否则「清空→写回」自身就是突变，观察器会
 *   无限自触发。
 */
const MARGIN = 8;
/** Semi 隐藏浮层时停放的哨兵坐标（left/top = -9999） */
const HIDDEN_PARK = -5000;

function parseTranslate(style: string): { x: number; y: number } {
  if (!style || style === "none") return { x: 0, y: 0 };
  // getComputedStyle(el).translate 返回带单位的字符串（如 "12px -40px"），
  // 必须用 parseFloat 而不是 Number（Number("12px") 为 NaN，会导致读回恒为 0、
  // 移动端小屏浮层反复越界震荡甚至卡死主线程）；单值时按 CSS 规范 y 为 0。
  const parts = style
    .split(/\s+/)
    .map(token => Number.parseFloat(token))
    .filter(n => Number.isFinite(n));
  if (!parts.length) return { x: 0, y: 0 };
  return { x: parts[0] || 0, y: parts[1] ?? 0 };
}

function isPortalRelatedNode(node: Node | null): boolean {
  if (!node) return false;
  const el = node instanceof Element ? node : node.parentElement;
  if (!el) return false;
  return Boolean(
    el.closest(".semi-portal, .semi-portal-inner") ||
      el.querySelector?.(".semi-portal-inner")
  );
}

export function installPortalClamp(): () => void {
  if (typeof window === "undefined" || typeof MutationObserver === "undefined") {
    return () => {};
  }

  // 自触发保护与节流：
  // 1. 运行期间置 running 并在 finally 里 takeRecords() 丢弃自身写入记录；
  // 2. 用 rAF 合并同一帧内密集的 DOM 变化，避免移动端触屏平移/缩放画布时每帧同步回流；
  // 3. 仅在存在 .semi-portal-inner 且变更与 portal 相关时才测量，平时零开销。
  let observer: MutationObserver | null = null;
  let running = false;
  let scheduledRaf = 0;

  const clampAll = () => {
    scheduledRaf = 0;
    if (running) return;
    const portals = document.querySelectorAll<HTMLElement>(".semi-portal-inner");
    if (portals.length === 0) return;

    running = true;
    try {
      const vw = window.visualViewport?.width ?? window.innerWidth;
      const vh = window.visualViewport?.height ?? window.innerHeight;
      portals.forEach(el => {
        const rect0 = el.getBoundingClientRect();
        if (rect0.width === 0) return;
        // Semi 把「还没显示 / 已隐藏」的浮层停在 (-9999, -9999)。
        // 看到哨兵就只把自己之前写的偏移清掉，然后跳过。
        if (rect0.left < HIDDEN_PARK || rect0.top < HIDDEN_PARK) {
          if (el.style.translate) el.style.translate = "";
          return;
        }
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none") return;

        // 当前 translate 从 rect 里减掉，还原 Semi 定位的原始位置
        const cur = parseTranslate(cs.translate);
        const rawLeft = rect0.left - cur.x;
        const rawRight = rect0.right - cur.x;
        const rawTop = rect0.top - cur.y;
        const rawBottom = rect0.bottom - cur.y;
        let dx = 0;
        let dy = 0;
        if (rawBottom > vh - MARGIN) dy = vh - MARGIN - rawBottom;
        if (rawTop + dy < MARGIN) dy = MARGIN - rawTop;
        if (rawRight > vw - MARGIN) dx = vw - MARGIN - rawRight;
        if (rawLeft + dx < MARGIN) dx = MARGIN - rawLeft;
        // 已经在目标位置（误差 < 0.5px）就一个字都别写
        if (Math.abs(cur.x - dx) < 0.5 && Math.abs(cur.y - dy) < 0.5) return;
        el.style.translate = dx || dy ? `${dx}px ${dy}px` : "";
      });
    } finally {
      running = false;
      observer?.takeRecords();
    }
  };

  const scheduleClamp = () => {
    if (running || scheduledRaf) return;
    if (!document.querySelector(".semi-portal-inner")) return;
    scheduledRaf = window.requestAnimationFrame(clampAll);
  };

  observer = new MutationObserver(records => {
    if (running) return;
    for (const r of records) {
      if (r.type === "childList") {
        if (
          isPortalRelatedNode(r.target) ||
          Array.from(r.addedNodes).some(isPortalRelatedNode)
        ) {
          scheduleClamp();
          return;
        }
      } else if (r.attributeName && isPortalRelatedNode(r.target)) {
        scheduleClamp();
        return;
      }
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["style", "class"],
  });
  window.addEventListener("resize", scheduleClamp);
  window.visualViewport?.addEventListener("resize", scheduleClamp);
  // 捕获阶段：弹窗内部滚动改变浮层相对位置时也要重新钳制
  window.addEventListener("scroll", scheduleClamp, true);

  return () => {
    if (scheduledRaf) window.cancelAnimationFrame(scheduledRaf);
    observer?.disconnect();
    window.removeEventListener("resize", scheduleClamp);
    window.visualViewport?.removeEventListener("resize", scheduleClamp);
    window.removeEventListener("scroll", scheduleClamp, true);
  };
}
