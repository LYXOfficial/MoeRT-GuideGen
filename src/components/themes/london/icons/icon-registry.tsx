import type { ReactNode } from "react";
import colors from "../define/colors";
import { LU_PICTOGRAMS } from "./lu-pictograms";

export interface LondonIconMeta {
  id: string;
  /** 归一化宽高比（height = 100 时的 width） */
  width: number;
  height: number;
  /** 官方标准固定主色（如 National Rail 红、Information 灰、Roundel 环色） */
  officialColor?: string;
  /** 官方标准第二色（Roundel 横条色或反白细节色） */
  officialSecondary?: string;
  /** 是否为双色 Roundel 模式徽标 */
  isRoundel?: boolean;
  /** 渲染 SVG 内容（假定外部已变换到 0..width, 0..height 坐标系） */
  render: (primary: string, secondary: string) => ReactNode;
}

/**
 * 按《LU Signs Manual (Issue 4)》p06 官方 PDF 实测几何绘制的 TfL 模式小 Roundel：
 *  - 圆环外径 = 100（半径 50，圆心 61.58, 50）
 *  - 圆环内径 = 61.30（环厚 19.35）
 *  - 横条总宽 = 123.16，横条高 = 20.20（居中 y = 39.90..60.10）
 */
function makeModeRoundel(
  id: string,
  ringColor: string,
  barColor: string
): LondonIconMeta {
  const cx = 61.58;
  const cy = 50;
  const rMid = (50 + 30.65) / 2; // 40.325
  const strokeW = 50 - 30.65; // 19.35
  return {
    id,
    width: 123.16,
    height: 100,
    officialColor: ringColor,
    officialSecondary: barColor,
    isRoundel: true,
    render: (primary, secondary) => (
      <g>
        <circle
          cx={cx}
          cy={cy}
          r={rMid}
          fill="none"
          stroke={primary}
          strokeWidth={strokeW}
        />
        <rect x={0} y={39.9} width={123.16} height={20.2} fill={secondary} />
      </g>
    ),
  };
}

function makeLuPictogram(
  id: string,
  officialColor?: string
): LondonIconMeta {
  const def = LU_PICTOGRAMS[id];
  return {
    id,
    width: def.width,
    height: def.height,
    officialColor,
    officialSecondary: colors.background,
    render: (primary, secondary) => (
      <g>
        {def.paths.map((p, idx) => (
          <path
            key={idx}
            d={p.d}
            fill={p.role === "cutout" ? secondary : primary}
            fillRule={p.fillRule}
          />
        ))}
      </g>
    ),
  };
}

/**
 * 伦敦地铁官方图记与交通网络标志注册表（共 28 项，扁平有序列表）。
 * - 1–7：TfL 各交通模式小 Roundel（p06 实测几何 + Issue 11 官方色）
 * - 8：National Rail 英国国铁双箭头（p26 矢量提取）
 * - 9–28：LU 官方设施与交通图记（p27 矢量提取）
 */
export const LONDON_ICONS: readonly LondonIconMeta[] = [
  // 网络与交通模式标志
  makeModeRoundel(
    "roundel-underground",
    colors.lineCentral,
    colors.foreground
  ),
  makeModeRoundel(
    "roundel-overground",
    colors.lineOverground,
    colors.foreground
  ),
  makeModeRoundel(
    "roundel-elizabeth",
    colors.lineElizabeth,
    colors.foreground
  ),
  makeModeRoundel("roundel-dlr", colors.lineDlr, colors.foreground),
  makeModeRoundel("roundel-trams", colors.lineTrams, colors.foreground),
  makeModeRoundel("roundel-buses", colors.modeBuses, colors.modeBuses),
  makeModeRoundel("roundel-river", colors.modeRiver, colors.foreground),
  makeLuPictogram("national-rail", colors.lineCentral),

  // LU 官方交通图记（p27）
  makeLuPictogram("airport"),
  makeLuPictogram("buses-left"),
  makeLuPictogram("buses-right"),
  makeLuPictogram("taxi"),
  makeLuPictogram("rivercraft"),
  makeLuPictogram("trams"),
  makeLuPictogram("cycles"),
  makeLuPictogram("parking"),

  // LU 官方设施图记（p27）
  makeLuPictogram("disabled"),
  makeLuPictogram("pushchair"),
  makeLuPictogram("men"),
  makeLuPictogram("women"),
  makeLuPictogram("baby-changing"),
  makeLuPictogram("tickets"),
  makeLuPictogram("luggage"),
  makeLuPictogram("information", colors.border),
  makeLuPictogram("telephones"),
  makeLuPictogram("change"),
  makeLuPictogram("queue"),
  makeLuPictogram("cctv"),
];

export const LONDON_ICON_MAP: Record<string, LondonIconMeta> =
  Object.fromEntries(LONDON_ICONS.map(item => [item.id, item]));
