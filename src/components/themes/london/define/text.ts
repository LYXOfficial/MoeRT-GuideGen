import { useEffect, useState } from "react";
import { fontFamilyEn } from "./colors";

export type TextWeight = "normal" | "medium" | "bold";

export const WEIGHT_VALUE: Record<TextWeight, number> = {
  normal: 400,
  medium: 500,
  bold: 700,
};

export const weightCss = (w: TextWeight | number): number =>
  typeof w === "number" ? w : (WEIGHT_VALUE[w] ?? 400);

export const fontEn = (w: TextWeight | number, size: number) =>
  `${weightCss(w)} ${size}px ${fontFamilyEn}`;

export { normalizeSvgLine } from "../../../../utils/svgText";

let ctx: CanvasRenderingContext2D | null = null;

/** Canvas 文本宽度测量（含 letterSpacing 修正）；无 DOM 时按字号估算 */
export const measureText = (
  text: string,
  font: string,
  letterSpacing = 0
): number => {
  if (!text) return 0;
  let baseWidth = 0;
  if (!ctx && typeof document !== "undefined") {
    ctx = document.createElement("canvas").getContext("2d");
  }
  if (!ctx) {
    const size = Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 16);
    baseWidth = Array.from(text).length * size * 0.58;
  } else {
    ctx.font = font;
    baseWidth = ctx.measureText(text).width;
  }
  const chars = Array.from(text).length;
  return baseWidth + (chars > 1 ? letterSpacing * (chars - 1) : 0);
};

/**
 * 监听云端字体（Railway Sans）就绪，触发重绘与宽度重算。
 */
export function useFontsReady(): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (typeof document === "undefined" || !("fonts" in document)) return;
    let alive = true;
    const bump = () => {
      if (alive) setTick(v => v + 1);
    };
    document.fonts.ready.then(bump);
    document.fonts.addEventListener?.("loadingdone", bump);
    const t1 = setTimeout(bump, 120);
    const t2 = setTimeout(bump, 500);
    return () => {
      alive = false;
      document.fonts.removeEventListener?.("loadingdone", bump);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);
  return tick;
}
