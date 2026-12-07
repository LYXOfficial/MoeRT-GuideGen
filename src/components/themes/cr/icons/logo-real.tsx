import type { FC } from "react";

/**
 * 中国铁路路徽（现行国铁集团 VI，圆形 + 人形 + 机车头 + 轨道）。
 *
 * 源：`docs/cr/raw/vectors/logo/China_Railways.svg`（Wikimedia Commons，单 path，
 * 原 `viewBox="-100 -110 200 230"`、`fill="#e60012"`）。**坐标由脚本平移归一化，不要手改。**
 *
 * 几何（解析 path 极值 + 600dpi 渲染 PIL 逐像素复核）：
 *  - 外圆：圆心 (0,0) 半径 100；内圆（镂空）半径 77 → 环厚 0.23 R
 *  - 顶部凸起：`a 110 110` 弧，圆心 (0,0) r=110，端点 (±10, −109.5445)，两侧 r=10 圆角。
 *    **顶部极值是 −109.5445（= −√(110²−10²)），不是 −110**
 *  - 底部基座（工字轨）：y 到 +120，宽 130（x −65..65），左右下角 r=4 圆角
 *  - 图形包围盒：x ∈ [−100, 100]、y ∈ [−109.5445, 120] → **200 × 229.5445**
 *
 * 归一化：整体平移 (+100, +109.5445) 到 `viewBox="0 0 200 229.5445"`。
 *
 * ⚠️ **颜色**：维基 SVG 里的 `#e60012` 只是上传者取色，**不是官方色**。
 * 官方 VI 色取自国铁官网 logo.png（6329 个不透明像素 100% 同色）= `#165D9C`，
 * 见 `define/colors.ts` 的 `railBlue`。导向牌上路徽是白色反白，所以组件默认 `color` 走前景色。
 */

export interface RailLogoGlyphProps {
  /** 图形颜色 */
  color?: string;
  width?: number | string;
  height?: number | string;
}

/** 官方图形宽高比（宽 ÷ 高）= 200 / 229.5445 */
export const RAIL_LOGO_ASPECT = 0.87129;

/** 归一化后的图形高（viewBox 单位） */
export const RAIL_LOGO_VIEW_H = 229.5445;

const PATH =
  "M 134.899 178.1817 a 77 77 0 1 0 -69.798 0 l -14.152 18.5064 A 100 100 0 0 1 81.0084 11.3645 10 10 0 0 1 90 -0 a 110 110 0 0 1 20 0 10 10 0 0 1 8.9916 11.3645 100 100 0 0 1 30.0594 185.3236 z m 26.8855 38.7197 A 4 4 0 0 1 165 220.8237 V 229.5445 H 35 v -8.7208 a 4 4 0 0 1 3.2155 -3.9223 l 42.5301 -8.506 A 14 14 0 0 0 92 194.6672 V 137.8018 a 10 10 0 0 0 -7.2528 -9.6152 L 65 122.5445 V 104.3747 A 14 14 0 0 1 77.8947 90.4184 a 280 280 0 0 1 44.2105 0 A 14 14 0 0 1 135 104.3747 V 122.5445 l -19.7472 5.6421 A 10 10 0 0 0 108 137.8018 v 56.8654 a 14 14 0 0 0 11.2544 13.7281 z";

export const RailLogoGlyph: FC<RailLogoGlyphProps> = ({
  color = "currentColor",
  width = "100%",
  height = "100%",
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 200 229.5445"
    width={width}
    height={height}
    preserveAspectRatio="xMidYMid meet"
    style={{ display: "block" }}
    aria-hidden
  >
    <path fill={color} fillRule="evenodd" d={PATH} />
  </svg>
);

export default RailLogoGlyph;
