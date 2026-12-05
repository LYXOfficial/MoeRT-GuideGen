import colors from "./define/colors";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  numberFormItem,
} from "./Background";
import { ROW_H } from "./define/layout";

/**
 * 分隔线（方案 §3.9）：线宽 3（= 64 × 0.047）、上下留白 8、z-10。
 * 必须在 DraggableItem.tsx 注册（透明热区 + z-index 10）。
 */
export interface SpecLineProps {
  /** 线宽（px） */
  width?: number;
  /** 线体上下留白（px） */
  insetY?: number;
  /** 线色 */
  color?: string;
  background?: string;
}

export const specLineDefaultProps: SpecLineProps = {
  width: 3,
  insetY: 8,
  color: colors.specline,
  background: colors.transparent,
};

const SCOPE = "themes.shenzhen.components.SpecLine.props";

export const specLineEditorConfig = (
  _t: (key: string) => string
): EditorConfig => ({
  forms: [
    numberFormItem(SCOPE, "width", 1, 12, 1),
    numberFormItem(SCOPE, "insetY", 0, 30, 1),
    colorFormItem(SCOPE, "color"),
    ...backgroundFormItems(SCOPE),
  ],
});

function SpecLine({
  width = specLineDefaultProps.width,
  insetY = specLineDefaultProps.insetY,
  color = specLineDefaultProps.color,
  background = specLineDefaultProps.background,
}: SpecLineProps) {
  const lineWidth = Math.max(1, width ?? 3);
  const inset = Math.max(0, Math.min(ROW_H / 2 - 1, insetY ?? 8));
  return (
    <BackgroundBox
      background={background}
      className="z-10"
      style={{ width: lineWidth, height: ROW_H }}
    >
      <svg
        style={{ width: lineWidth, height: ROW_H, display: "block" }}
        viewBox={`0 0 ${lineWidth} ${ROW_H}`}
      >
        <rect
          x={0}
          y={inset}
          width={lineWidth}
          height={ROW_H - inset * 2}
          fill={color}
        />
      </svg>
    </BackgroundBox>
  );
}

SpecLine.getEditorConfig = (t: (key: string) => string) =>
  specLineEditorConfig(t);

export default SpecLine;
