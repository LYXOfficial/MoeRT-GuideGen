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

export type ArrowType = ArrowDirection;

/** 箭头（方案 §3.3）：人字臂 + 矩形杆，8 方向 */
export interface ArrowProps {
  type: ArrowType;
  /** 箭头高（= 64 × 0.5625）；实测 0.47（岗头牌头）– 0.69（黄贝岭立式牌头）牌高 */
  size?: number;
  fill?: string;
  background?: string;
}

export const arrowDefaultProps: ArrowProps = {
  type: "right",
  size: 36,
  fill: colors.foreground,
  background: colors.transparent,
};

const ARROW_TYPES: ArrowType[] = [
  "up",
  "down",
  "left",
  "right",
  "up-left",
  "up-right",
  "down-left",
  "down-right",
];

const SCOPE = "themes.shenzhen.components.Arrow.props";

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
  const glyph = Math.max(16, Math.min(64, size ?? 36));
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
