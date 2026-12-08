import { Select, Switch } from "@douyinfe/semi-ui";
import colors from "./define/colors";
import { PICTOGRAMS, pictogramById } from "./icons/icon-registry";
import type { EditorConfig } from "../../../interfaces/editor";
import { backgroundFormItems, colorFormItem, numberFormItem } from "./Background";
import {
  FRAME_RADIUS_RATIO,
  FRAME_STROKE_RATIO,
  GLYPH_BOX_RATIO,
  ROW_H,
} from "./define/layout";

/**
 * 图形符号（标准 §4.4「图形符号」/ 附录 9.1）。
 *
 * 字形三组，**下拉是扁平列表**（用户 2026-12-07 要求去掉分组小标题）：
 *  - 国铁专用 18 项：`icons/rail-pictograms.tsx`（标准附录 9.1，PDF p122–124，脚本描摹）
 *  - GB/T 10001.1 通用 39 项：`icons/gb-pictograms.tsx`（官方矢量，脚本生成）
 *  - 品牌标志：中国铁路路徽（`icons/logo-real.tsx`）+ 和谐号（`icons/crh-logo.tsx`）
 * 全是脚本生成的，**勿手改坐标**。
 *
 * ## 颜色分三层（别混）
 *
 * | 字段 | 含义 |
 * |---|---|
 * | `plateColor` | **圆角方块内部**的填充色（最里层底衬） |
 * | `fill` | **图形本身**的颜色（单色字形的全部、多色字形的主色） |
 * | `innerFill` | **内部填充色** —— 多色字形的第二色（17/18 的红色部分） |
 * | `frameColor` | **外框描边**的颜色，与 `fill` 解耦 |
 * | `background` | 组件底板（transparent 体系，板色永不进组件） |
 *
 * ⚠️ **`frameColor` / `innerFill` 都必须有真实默认色值，不能是空串。**
 * 空串会让取色器的色块退到 `ComponentsList` 给的 `fallbackColor`
 * （= 主题 `defaultBackground` = 进站蓝），编辑器里看着像「外框颜色是蓝色的」—— 踩过。
 *
 * ## 16 / 17 / 18 警示类符号
 *
 * 按标准正文实际牌面图例（PDF p110 点位⑥、p111 点位⑧⑨、p118 点位⑪）与国标 GB 2894：
 *  - **17 旅客止步** / **18 禁止通行** 的小人不锁死黑色，而是跟随 `fill`（深灰/蓝底牌面为白色小人，
 *    浅底铝板或白底圆盘可自由选黑色），红斜杠 / 红圆环走 `innerFill`（默认标准红 `colors.signRed`）。
 *  - **16 小心站台间隙**（三角形）与 **18 禁止通行**（圆环）自带几何外轮廓，不套外部圆角方框，
 *    直接撑满 `edge × edge`；`plateColor` 作为 `ground` 填充在其三角形 / 圆形内部（而非方形底块）。
 *  - **17 旅客止步** 保留圆角方框，但字形铺满整个方框并将外框描边叠在最上层，
 *    使红色斜杠从左上圆角内缘直通右下圆角内缘（还原 p111/p118 图例）。
 */
const SIDE_GAP = 5;
const SIZE_MIN = 20;
const SIZE_MAX = 64;
/** 默认边长（用户 2026-12-07 指定 48） */
const DEFAULT_SIZE = 48;

const SCOPE = "themes.cr.components.Icon.props";

/** 双色图形符号（17 旅客止步、18 禁止通行：人形跟 fill，红色斜杠/圆环跟 innerFill） */
const DUAL_COLOR_ICONS = new Set(["17", "18"]);

/** 自带几何外轮廓（无外部圆角方框，plateColor 填在自身三角/圆形内部） */
const SHAPED_ICONS = new Set(["16", "18"]);

/** 铺满圆角方框内缘的符号（17 旅客止步：红斜杠顶满圆角对角，描边叠在最上层） */
const FULL_BLEED_FRAME_ICONS = new Set(["17"]);

export interface IconProps {
  icon?: string;
  /** 边长（px，默认 48） */
  size?: number;
  /** 图形颜色（单色字形的全部 / 多色字形的主色） */
  fill?: string;
  /** 内部填充色：多色字形的第二色（17/18 的红色部分） */
  innerFill?: string;
  /** 圆角方块内部的填充色（跟组件「背景色」是两回事） */
  plateColor?: string;
  /** 外框开关，默认 true */
  showFrame?: boolean;
  /** 外框颜色（与 fill 解耦，默认白色） */
  frameColor?: string;
  /** 组件底板（transparent 体系） */
  background?: string;
}

export const iconDefaultProps: IconProps = {
  icon: "03",
  size: DEFAULT_SIZE,
  fill: colors.foreground,
  innerFill: colors.signRed,
  plateColor: colors.transparent,
  showFrame: true,
  frameColor: colors.foreground,
  background: colors.transparent,
};

export const iconEditorConfig = (t: (key: string) => string): EditorConfig => ({
  forms: [
    {
      key: "icon",
      label: `${SCOPE}.icon`,
      element: (
        // 扁平列表：不分组、不带小标题（用户 2026-12-07 要求）
        <Select filter={false}>
          {PICTOGRAMS.map(entry => {
            const Glyph = entry.glyph;
            const key = `themes.cr.pictograms.${entry.id}`;
            const translated = t(key);
            const name =
              translated && translated !== key ? translated : entry.nameZh;
            return (
              <Select.Option
                key={entry.id}
                value={entry.id}
                // Semi 的 Option 只认 label，children 会被忽略
                label={
                  <div className="flex items-center gap-2">
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        display: "inline-flex",
                        color: "var(--semi-color-text-0)",
                      }}
                    >
                      <Glyph
                        color="currentColor"
                        secondary={colors.signRed}
                      />
                    </span>
                    <span>{name}</span>
                  </div>
                }
              />
            );
          })}
        </Select>
      ),
    },
    numberFormItem(SCOPE, "size", SIZE_MIN, SIZE_MAX, 1),
    colorFormItem(SCOPE, "fill"),
    {
      ...colorFormItem(SCOPE, "innerFill"),
      visible: props => DUAL_COLOR_ICONS.has(String(props.icon ?? "")),
    },
    colorFormItem(SCOPE, "plateColor"),
    {
      key: "showFrame",
      label: `${SCOPE}.showFrame`,
      element: <Switch size="small" />,
      visible: props => !SHAPED_ICONS.has(String(props.icon ?? "")),
    },
    {
      ...colorFormItem(SCOPE, "frameColor"),
      visible: props => !SHAPED_ICONS.has(String(props.icon ?? "")),
    },
    ...backgroundFormItems(SCOPE),
  ],
});

function Icon({
  icon = iconDefaultProps.icon,
  size = iconDefaultProps.size,
  fill = iconDefaultProps.fill,
  innerFill = iconDefaultProps.innerFill,
  plateColor = iconDefaultProps.plateColor,
  showFrame = iconDefaultProps.showFrame,
  frameColor = iconDefaultProps.frameColor,
  background = iconDefaultProps.background,
}: IconProps) {
  const edge = Math.max(
    SIZE_MIN,
    Math.min(SIZE_MAX, Number(size) || DEFAULT_SIZE)
  );
  const iconId = String(icon ?? "");
  const entry = pictogramById(iconId);
  const Glyph = entry?.glyph;
  const isShaped = SHAPED_ICONS.has(iconId);
  const isFullBleed = FULL_BLEED_FRAME_ICONS.has(iconId);
  const secondary = DUAL_COLOR_ICONS.has(iconId)
    ? innerFill || colors.signRed
    : innerFill;
  const ground =
    isShaped && plateColor && plateColor !== colors.transparent
      ? plateColor
      : undefined;
  const frame = frameColor || fill;
  const showBorder = !isShaped && showFrame !== false && !!frame;
  const radius = FRAME_RADIUS_RATIO * edge;
  const borderShadow = showBorder
    ? `inset 0 0 0 ${FRAME_STROKE_RATIO * edge}px ${frame}`
    : undefined;
  const glyphSize = isShaped || isFullBleed ? edge : GLYPH_BOX_RATIO * edge;

  return (
    <div
      style={{
        height: ROW_H,
        display: "flex",
        alignItems: "center",
        paddingLeft: SIDE_GAP,
        paddingRight: SIDE_GAP,
        backgroundColor: background,
      }}
    >
      <div
        style={{
          width: edge,
          height: edge,
          position: isFullBleed ? "relative" : undefined,
          overflow: isFullBleed ? "hidden" : undefined,
          // 自带几何外轮廓（16 三角 / 18 圆形）的填充走字形内 ground，不铺方形底块
          backgroundColor: isShaped ? colors.transparent : plateColor,
          borderRadius: isShaped ? 0 : radius,
          // 17 旅客止步的描边叠在顶层以切齐红斜杠两端；其余普通图标直接画在容器上
          boxShadow: isFullBleed ? undefined : borderShadow,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: glyphSize,
            height: glyphSize,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {Glyph ? (
            <Glyph color={fill} secondary={secondary} ground={ground} />
          ) : null}
        </div>
        {isFullBleed && borderShadow ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: radius,
              boxShadow: borderShadow,
              pointerEvents: "none",
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

Icon.getEditorConfig = (t: (key: string) => string) => iconEditorConfig(t);

export default Icon;
