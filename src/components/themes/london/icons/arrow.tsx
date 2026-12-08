import type { FC } from "react";

/**
 * 伦敦地铁（London Underground）标准 8 向箭头。
 *
 * 几何直接提取自《London Underground Signs Manual (Issue 4)》p23 官方 PDF 矢量：
 *  - 正向（左/右/上/下）：8 等分网格，宽:高 = 125 : 100（原图 29.30 × 23.44 pt），
 *    杆厚 = 25（1/4 高度），45° 人字双翼。
 *  - 斜向（左上/右上/左下/右下）：独立设计的 11×11 正方形等高字形（原图 22.79 × 22.80 pt），
 *    确保斜向箭头与文字 Cap height 严丝合缝且视觉重量一致。
 */
export type LuArrowDirection =
  | "left"
  | "right"
  | "up"
  | "down"
  | "upLeft"
  | "upRight"
  | "downLeft"
  | "downRight";

export const LU_ARROW_DIRECTIONS: LuArrowDirection[] = [
  "left",
  "right",
  "up",
  "down",
  "upLeft",
  "upRight",
  "downLeft",
  "downRight",
];

// p23 [106] 正左箭头归一化（viewBox 0 0 125 100）
const CARDINAL_LEFT_D =
  "M 50 0 L 87.5 0 L 50 37.5 L 125 37.5 L 125 62.5 L 50 62.5 L 87.5 100 L 50 100 L 0 50 Z";

// p23 [108] 45° 右上箭头归一化（viewBox 0 0 100 100）
const DIAGONAL_UP_RIGHT_D =
  "M 27.27 0 L 0 27.27 L 54.55 27.27 L 0 81.82 L 18.18 100 L 72.73 45.45 L 72.73 100 L 100 72.73 L 100 0 Z";

export function getLuArrowBox(direction: LuArrowDirection, size: number) {
  switch (direction) {
    case "left":
    case "right":
      return { width: size * 1.25, height: size };
    case "up":
    case "down":
      return { width: size, height: size * 1.25 };
    default:
      return { width: size, height: size };
  }
}

export const LuArrowGlyph: FC<{
  direction: LuArrowDirection;
  color: string;
  size: number;
  x?: number;
  y?: number;
}> = ({ direction, color, size, x = 0, y = 0 }) => {
  const { width, height } = getLuArrowBox(direction, size);

  if (direction === "left" || direction === "right") {
    const scale = size / 100;
    const transform =
      direction === "left"
        ? `translate(${x} ${y}) scale(${scale})`
        : `translate(${x + width} ${y}) scale(${-scale} ${scale})`;
    return <path d={CARDINAL_LEFT_D} fill={color} transform={transform} />;
  }

  if (direction === "up" || direction === "down") {
    const scale = size / 100;
    const transform =
      direction === "up"
        ? `translate(${x} ${y}) scale(${scale}) rotate(90 50 50) translate(0 0)`
        : `translate(${x} ${y + height}) scale(${scale}) rotate(-90 0 0)`;
    // 精确对齐：left 箭头在 (0..125, 0..100)
    // 顺时针 90° 后 (x, y) -> (100 - y, x)，落在 (0..100, 0..125)
    // 逆时针 90° 后 (x, y) -> (y, 125 - x)，落在 (0..100, 0..125)
    const exactTransform =
      direction === "up"
        ? `translate(${x} ${y}) scale(${scale}) translate(100 0) rotate(90)`
        : `translate(${x} ${y}) scale(${scale}) translate(0 125) rotate(-90)`;
    void transform;
    return <path d={CARDINAL_LEFT_D} fill={color} transform={exactTransform} />;
  }

  // 四斜向均以 100x100 正方形内的 upRight 为基准旋转
  const rotMap: Record<
    "upRight" | "downRight" | "downLeft" | "upLeft",
    number
  > = {
    upRight: 0,
    downRight: 90,
    downLeft: 180,
    upLeft: 270,
  };
  const scale = size / 100;
  const rot = rotMap[direction];
  return (
    <path
      d={DIAGONAL_UP_RIGHT_D}
      fill={color}
      transform={`translate(${x} ${y}) scale(${scale}) rotate(${rot} 50 50)`}
    />
  );
};
