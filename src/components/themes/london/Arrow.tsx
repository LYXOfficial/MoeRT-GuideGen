import type { FC } from "react";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  commonSelectFormItem,
  numberFormItem,
} from "./Background";
import colors from "./define/colors";
import { ARROW_EDGE_PAD, ROW_H } from "./define/layout";
import {
  LU_ARROW_DIRECTIONS,
  LuArrowGlyph,
  type LuArrowDirection,
  getLuArrowBox,
} from "./icons/arrow";

export interface ArrowProps {
  direction: LuArrowDirection;
  size: number;
  color: string;
  offsetY: number;
  padX: number;
  background: string;
}

export const arrowDefaultProps: ArrowProps = {
  direction: "left",
  size: 28,
  color: colors.foreground,
  offsetY: 0,
  padX: ARROW_EDGE_PAD,
  background: colors.transparent,
};

export const arrowEditorConfig = (t: (key: string) => string): EditorConfig => {
  const scope = "themes.london.components.Arrow.props";
  return {
    forms: [
      commonSelectFormItem(
        t,
        scope,
        "direction",
        "direction",
        LU_ARROW_DIRECTIONS
      ),
      numberFormItem(scope, "size", 12, 56, 1),
      colorFormItem(scope, "color"),
      numberFormItem(scope, "offsetY", -24, 24, 1),
      numberFormItem(scope, "padX", 0, 48, 1),
      ...backgroundFormItems(scope),
    ],
  };
};

const Arrow: FC<Partial<ArrowProps>> & {
  getEditorConfig: (t: (key: string) => string) => EditorConfig;
} = rawProps => {
  const props = { ...arrowDefaultProps, ...rawProps };
  const size = Math.max(8, Math.min(ROW_H - 4, Number(props.size) || 28));
  const padX = Math.max(0, Number(props.padX) || 0);
  const offsetY = Number(props.offsetY) || 0;
  const dir: LuArrowDirection = LU_ARROW_DIRECTIONS.includes(props.direction)
    ? props.direction
    : "left";

  const box = getLuArrowBox(dir, size);
  const totalW = Math.ceil(box.width + padX * 2);
  const gx = (totalW - box.width) / 2;
  const gy = (ROW_H - box.height) / 2 - offsetY;

  return (
    <BackgroundBox
      background={props.background}
      className="h-16 inline-flex items-center justify-center shrink-0"
      style={{ width: totalW, height: ROW_H }}
    >
      <svg
        width={totalW}
        height={ROW_H}
        viewBox={`0 0 ${totalW} ${ROW_H}`}
        className="block shrink-0"
      >
        <LuArrowGlyph
          direction={dir}
          color={props.color || colors.foreground}
          size={size}
          x={gx}
          y={gy}
        />
      </svg>
    </BackgroundBox>
  );
};

Arrow.getEditorConfig = arrowEditorConfig;

export default Arrow;
