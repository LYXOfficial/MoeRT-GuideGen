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
 * ## 17 / 18 强制彩色
 *
 * 标准 §4.1.4(1)「禁止类标识…版面基准色建议采用铝板原色，信息采用黑色，**图形符号颜色按国标执行**。
 * 红色 C0 M100 Y100 K0，黑色 C0 M0 Y0 K100」。
 * 所以 **17 旅客止步**（黑图形 + 红斜杠）和 **18 禁止通行**（红圆环 + 红斜杠 + 黑图形）**不跟 `fill` 走**：
 * 主色强制 `colors.ink`、第二色取 `innerFill`（默认 `colors.signRed`）。
 * 选到这两个时编辑器**隐藏「图形颜色」**（强制项，改了也没用，不如不显示），只留「内部填充色」。
 */
const SIDE_GAP = 5;
const SIZE_MIN = 20;
const SIZE_MAX = 64;
/** 默认边长（用户 2026-12-07 指定 48） */
const DEFAULT_SIZE = 48;

const SCOPE = "themes.cr.components.Icon.props";

/** 强制彩色的图形符号（标准 §4.1.4(1) 禁止类，红黑双色，不跟前景色走） */
const FORCED_COLOR_ICONS = new Set(["17", "18"]);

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
    {
      // 17/18 是强制彩色，改「图形颜色」没有效果 —— 直接隐藏，避免用户以为坏了
      ...colorFormItem(SCOPE, "fill"),
      visible: props => !FORCED_COLOR_ICONS.has(String(props.icon ?? "")),
    },
    colorFormItem(SCOPE, "innerFill"),
    colorFormItem(SCOPE, "plateColor"),
    { key: "showFrame", label: `${SCOPE}.showFrame`, element: <Switch size="small" /> },
    colorFormItem(SCOPE, "frameColor"),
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
  const forced = FORCED_COLOR_ICONS.has(iconId);
  // 强制彩色：主色固定标准黑，第二色取「内部填充色」
  const ink = forced ? colors.ink : fill;
  const secondary = forced ? innerFill || colors.signRed : innerFill;
  const frame = frameColor || fill;
  const showBorder = showFrame !== false && !!frame;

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
          // 圆角方块内部 = 填充色；外层那层才是「背景色」
          backgroundColor: plateColor,
          borderRadius: FRAME_RADIUS_RATIO * edge,
          // 关掉外框时不画描边，但圆角仍在（形状记忆不变）
          boxShadow: showBorder
            ? `inset 0 0 0 ${FRAME_STROKE_RATIO * edge}px ${frame}`
            : undefined,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: GLYPH_BOX_RATIO * edge,
            height: GLYPH_BOX_RATIO * edge,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {Glyph ? <Glyph color={ink} secondary={secondary} /> : null}
        </div>
      </div>
    </div>
  );
}

Icon.getEditorConfig = (t: (key: string) => string) => iconEditorConfig(t);

export default Icon;
