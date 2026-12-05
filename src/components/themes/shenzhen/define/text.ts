import { useEffect, useState } from "react";
import { fontFamilyEn, fontFamilyZh } from "./colors";

/**
 * 深圳主题的字体/度量工具（照广州那套，方案 §5.1 / §6.5）。
 *
 * 汉字用思源黑体（Noto Sans SC），拉丁字母与数字用 Arial（/fonts/Arial.ttf）。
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
 * 字体就绪开关：云端思源黑体是异步加载的，
 * 量宽前必须等 document.fonts.ready，否则首帧宽度会偏小。
 */
export const useFontsReady = (): boolean => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let mounted = true;
    document.fonts?.ready
      .then(() => {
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
  /** 原点左侧的墨迹宽度（正数） */
  inkLeft: number;
  /** 原点右侧的墨迹宽度（正数） */
  inkRight: number;
  /** 墨迹总宽 */
  inkWidth: number;
  /** 基线以上的墨迹高度（实际值，比 0.88em 准） */
  inkAscent: number;
  /** 基线以下的墨迹高度 */
  inkDescent: number;
}

export const measureInk = (
  text: string,
  font: string,
  letterSpacing = 0,
  fontSize = 0
): InkMetrics => {
  if (!text)
    return {
      inkLeft: 0,
      inkRight: 0,
      inkWidth: 0,
      inkAscent: 0,
      inkDescent: 0,
    };
  if (!measureCtx && typeof document !== "undefined") {
    measureCtx = document.createElement("canvas").getContext("2d");
  }
  if (!measureCtx) {
    const size = Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 12);
    const width = Array.from(text).length * size * 0.6;
    return {
      inkLeft: 0,
      inkRight: width,
      inkWidth: width,
      inkAscent: size * 0.88,
      inkDescent: size * 0.12,
    };
  }
  measureCtx.font = font;
  const m = measureCtx.measureText(text);
  const gaps = Math.max(0, Array.from(text).length - 1);
  const extra = letterSpacing * fontSize * gaps;
  const left = m.actualBoundingBoxLeft ?? 0;
  const right = (m.actualBoundingBoxRight ?? m.width) + extra;
  const size = Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 12);
  return {
    inkLeft: left,
    inkRight: right,
    inkWidth: left + right,
    inkAscent: m.actualBoundingBoxAscent ?? size * 0.88,
    inkDescent: m.actualBoundingBoxDescent ?? size * 0.12,
  };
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
