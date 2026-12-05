import { Pictogram003 } from "./gb-pictograms";

/**
 * GB/T 10001.1-2012「出口」图形符号（id 003）。
 *
 * 出口牌（ExitBadge）里的那个图形用它，**不是文字「出」**（方案 §3.5 / §8-12：
 * 禁止用文字冒充图形符号）。字形是本主题自带的 icons/gb-pictograms.tsx 里的官方矢量，
 * 这里只做重导出，不复制坐标。
 *
 * 该字形的 viewBox 是 34.8 35.0 314.7 303.4（宽高比 ≈ 1.037），内部按 meet 等比缩放，
 * 所以外层给一个确定尺寸的盒子即可。
 */
export { Pictogram003 as ExitPictogram };
