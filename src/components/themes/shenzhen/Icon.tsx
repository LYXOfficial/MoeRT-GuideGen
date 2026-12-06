import { Select } from "@douyinfe/semi-ui";
import colors from "./define/colors";
import { PICTOGRAMS, pictogramById } from "./icons/icon-registry";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  backgroundFormItems,
  colorFormItem,
  numberFormItem,
} from "./Background";
import { ROW_H } from "./define/layout";

/**
 * 设施图标（方案 §3.7）。
 *
 * 字形来自 GB/T 10001.1-2012 官方矢量（icons/gb-pictograms.tsx，脚本生成，勿手改坐标；
 * 是广州那份的副本，**不跨主题 import**），外加上一个非 GB 的巴士（icons/bus.tsx，实拍复刻）。
 *
 * 外框常开，几何全部按实体牌实测比例随 size 缩放（不再暴露成字段）。
 */

/**
 * 外框几何 —— 全部是「÷ 外框边长」的比例。
 * 实拍：荔湾门 A 口接驳板，外框 231.2px（docs/shenzhen/raw/ref/exit-liyumen-A.jpg，逐像素量）。
 */
/** 外框圆角（外缘）28px / 231.2 = 0.121 */
const FRAME_RADIUS_RATIO = 0.121;
/** 白色描边宽 5.05px / 231.2 = 0.022（贴外缘，画在方框内侧） */
const FRAME_STROKE_RATIO = 0.022;
/** 图形墨迹宽 189px / 231.2 = 0.817（正方形盒子，居中） */
const GLYPH_BOX_RATIO = 0.817;
/** 左右留白（方案 §3.7） */
const SIDE_GAP = 4;
const SIZE_MIN = 20;
const SIZE_MAX = 64;

const SCOPE = "themes.shenzhen.components.Icon.props";

export interface IconProps {
  icon?: string;
  /** 边长（px，= 64 × 0.6875） */
  size?: number;
  /** 图形颜色（同时是外框颜色） */
  fill?: string;
  /** 圆角方块内部的填充色（跟组件「背景色」是两回事） */
  plateColor?: string;
  /** 组件背景色（整行底衬，transparent 体系） */
  background?: string;
}

export const iconDefaultProps: IconProps = {
  icon: "005",
  size: 44,
  fill: colors.foreground,
  plateColor: colors.transparent,
  background: colors.transparent,
};

export const iconEditorConfig = (t: (key: string) => string): EditorConfig => ({
  forms: [
    {
      key: "icon",
      label: `${SCOPE}.icon`,
      element: (
        <Select filter={false}>
          {PICTOGRAMS.map(entry => {
            const Glyph = entry.glyph;
            const key = `themes.shenzhen.pictograms.${entry.id}`;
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
                      <Glyph color="currentColor" />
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
    colorFormItem(SCOPE, "plateColor"),
    ...backgroundFormItems(SCOPE),
  ],
});

function Icon({
  icon = iconDefaultProps.icon,
  size = iconDefaultProps.size,
  fill = iconDefaultProps.fill,
  plateColor = iconDefaultProps.plateColor,
  background = iconDefaultProps.background,
}: IconProps) {
  const edge = Math.max(SIZE_MIN, Math.min(SIZE_MAX, Number(size) || 44));
  const entry = pictogramById(icon ?? "");
  const Glyph = entry?.glyph;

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
          boxShadow: `inset 0 0 0 ${FRAME_STROKE_RATIO * edge}px ${fill}`,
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
          {Glyph ? <Glyph color={fill} /> : null}
        </div>
      </div>
    </div>
  );
}

Icon.getEditorConfig = (t: (key: string) => string) => iconEditorConfig(t);

export default Icon;
