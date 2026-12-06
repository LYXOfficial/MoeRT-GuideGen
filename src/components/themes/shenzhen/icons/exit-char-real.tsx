import type { FC } from "react";

/**
 * 「出 + EXIT」图符（官方矢量）。
 *
 * 来源：北京地铁视觉系统的 visys.pdf 第 3 页（出口 A 的「出」字图符）矢量图层，
 * 由 docs/beijing/raw/gen_batch.py 直接提取；深圳主题自带一份副本（项目惯例：不跨主题 import），
 * **路径坐标、填充规则一个数字都没改**，不要手改。
 *
 * 原始 viewBox 6.744 4.025 10.512 15.95（墨迹高 15.95、宽 10.512，宽高比 ≈ 0.659）：
 *  - 第 1 条 path = 汉字「出」（y 4.025 → 15.190，墨迹高 11.165）
 *  - 后 4 条 path = E / X / I / T（y 16.386 → 19.975，墨迹高 3.589）
 */

export type ExitCharPart = "all" | "char" | "text";

/** 按段裁切的 viewBox（只换视框，不改坐标） */
export const EXIT_CHAR_VIEWBOX: Record<ExitCharPart, string> = {
  all: "6.744 4.025 10.512 15.95",
  char: "6.744 4.025 10.512 11.165",
  text: "6.744 16.386 10.512 3.589",
};

/** 与上表一一对应的墨迹尺寸（单位同 viewBox），调用方据此按比例定盒 */
export const EXIT_CHAR_INK: Record<ExitCharPart, { w: number; h: number }> = {
  all: { w: 10.512, h: 15.95 },
  char: { w: 10.512, h: 11.165 },
  text: { w: 10.512, h: 3.589 },
};

/** 0 = 「出」，1..4 = E / X / I / T */
const PATHS: readonly string[] = [
  "M 12.913 13.315 L 15.478 13.315 L 15.478 10.564 L 17.256 10.564 L 17.256 15.190 L 6.744 15.190 L 6.744 10.564 L 8.522 10.564 L 8.522 13.315 L 11.088 13.315 L 11.088 9.429 L 6.891 9.429 L 6.891 4.787 L 8.670 4.787 L 8.670 7.480 L 11.088 7.480 L 11.088 4.025 L 12.913 4.025 L 12.913 7.480 L 15.478 7.480 L 15.478 4.787 L 17.109 4.787 L 17.109 9.429 L 12.913 9.429 Z M 12.913 13.315",
  "M 6.744 19.975 L 6.744 16.386 L 9.192 16.386 L 9.192 16.994 L 7.411 16.994 L 7.411 17.789 L 9.068 17.789 L 9.068 18.394 L 7.411 18.394 L 7.411 19.370 L 9.254 19.370 L 9.254 19.975 Z M 6.744 19.975",
  "M 9.715 19.975 L 10.844 18.102 L 9.821 16.386 L 10.600 16.386 L 11.262 17.539 L 11.910 16.386 L 12.684 16.386 L 11.656 18.129 L 12.785 19.975 L 11.981 19.975 L 11.248 18.734 L 10.514 19.975 Z M 9.715 19.975",
  "M 13.338 16.386 L 14.004 16.386 L 14.004 19.975 L 13.338 19.975 Z M 13.338 16.386",
  "M 15.612 19.975 L 15.612 16.994 L 14.633 16.994 L 14.633 16.386 L 17.256 16.386 L 17.256 16.994 L 16.279 16.994 L 16.279 19.975 Z M 15.612 19.975",
];

export interface ExitCharGlyphProps {
  /** 主绘制色（出口牌里是文字色 / 白色） */
  color: string;
  /** 渲染哪一段：整体 / 只「出」/ 只 EXIT（默认整体） */
  part?: ExitCharPart;
  width?: number | string;
  height?: number | string;
  /** 作为嵌套 <svg> 放进外层 SVG 时用 */
  x?: number;
  y?: number;
}

export const ExitCharGlyph: FC<ExitCharGlyphProps> = ({
  color,
  part = "all",
  width = "100%",
  height = "100%",
  x,
  y,
}) => {
  const d = part === "char" ? PATHS.slice(0, 1) : part === "text" ? PATHS.slice(1) : PATHS;
  return (
    <svg
      viewBox={EXIT_CHAR_VIEWBOX[part]}
      width={width}
      height={height}
      x={x}
      y={y}
      preserveAspectRatio="xMidYMid meet"
      style={{ display: "block" }}
      aria-hidden="true"
    >
      {d.map((path) => (
        <path key={path.slice(0, 24)} d={path} fill={color} />
      ))}
    </svg>
  );
};
