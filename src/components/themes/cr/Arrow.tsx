import { InputNumber, Select } from "@douyinfe/semi-ui";
import colors from "./define/colors";
import ArrowIcon, { type ArrowDirection } from "./icons/arrow";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
} from "./Background";
import { ARROW_EDGE_PAD, ROW_H } from "./define/layout";

/**
 * 中国铁路主题：方向符号（箭头）。
 *
 * 造型（几何见 `./icons/arrow.tsx` 顶部注释）：**实心三角头 + 内凹燕尾肩 + 独立矩形杆**，
 * 杆与肩之间留一道真实的缝 —— 与深圳的「人字臂 + 矩形杆」**完全不同**，别照深圳的比例改这里。
 * 8 个方向是同一个字形绕中心旋转（斜向 = `rotate(45°)`），`size` 语义是「沿轴向的高度」；
 * 斜向旋转后外接 ≈ 0.77 × size（默认 44 → ≈33.9），**不会超过 64px 行高**。
 *
 * 默认 size = 44（用户 2026-12-07 指定；`size` 语义是「沿轴向的高度」）。
 * 下拉顺序按标准 §4.3.3 的方位排列顺序，**不是**上下左右自然序。
 */
export type ArrowType = ArrowDirection;

export interface ArrowProps {
  type: ArrowType;
  /** 箭头沿轴向的高（默认 44；斜向旋转后外接 ≈ 0.77 × size） */
  size?: number;
  fill?: string;
  background?: string;
}

export const arrowDefaultProps: ArrowProps = {
  type: "right",
  size: 44,
  fill: colors.foreground,
  background: colors.transparent,
};

/**
 * 标准 §4.3.3 的方位排列顺序（原文）：
 * 「向前（向上）、向左上（向左前）、向左、向左下、向右上（向右前）、向右、向右下、向下」
 * —— 编辑器下拉必须按这个顺序，不是上下左右自然序。
 */
const ARROW_TYPES: ArrowType[] = [
  "up",
  "up-left",
  "left",
  "down-left",
  "up-right",
  "right",
  "down-right",
  "down",
];

const SCOPE = "themes.cr.components.Arrow.props";

export const arrowEditorConfig = (
  t: (key: string) => string
): EditorConfig => ({
  forms: [
    {
      key: "type",
      label: `${SCOPE}.type.displayName`,
      element: (
        <Select>
          {ARROW_TYPES.map(v => (
            <Select.Option key={v} value={v}>
              {t(`${SCOPE}.type.${v}`)}
            </Select.Option>
          ))}
        </Select>
      ),
    },
    {
      key: "size",
      label: `${SCOPE}.size`,
      element: <InputNumber min={16} max={64} step={1} />,
    },
    colorFormItem(SCOPE, "fill"),
    ...backgroundFormItems(SCOPE),
  ],
});

function Arrow({
  type = arrowDefaultProps.type,
  size = arrowDefaultProps.size,
  fill = arrowDefaultProps.fill ?? colors.foreground,
  background = arrowDefaultProps.background ?? colors.transparent,
}: ArrowProps) {
  const glyph = Math.max(16, Math.min(64, size ?? 44));
  return (
    <BackgroundBox
      background={background}
      style={{
        width: glyph + ARROW_EDGE_PAD * 2,
        height: ROW_H,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: fill,
      }}
    >
      <div style={{ width: glyph, height: glyph }} className="block">
        <ArrowIcon type={type} />
      </div>
    </BackgroundBox>
  );
}

Arrow.getEditorConfig = (t: (key: string) => string) => arrowEditorConfig(t);

export default Arrow;
