import type { FC } from "react";
import type { EditorConfig } from "../../../interfaces/editor";
import { BackgroundBox, colorFormItem, numberFormItem } from "./Background";
import colors from "./define/colors";
import { ROW_H } from "./define/layout";

export interface SpecLineProps {
  width: number;
  height: number;
  color: string;
  padX: number;
}

export const specLineDefaultProps: SpecLineProps = {
  width: 2,
  height: ROW_H,
  color: colors.border,
  padX: 6,
};

export const specLineEditorConfig = (): EditorConfig => {
  const scope = "themes.london.components.SpecLine.props";
  return {
    forms: [
      numberFormItem(scope, "width", 1, 12, 1),
      numberFormItem(scope, "height", 16, ROW_H, 2),
      colorFormItem(scope, "color"),
      numberFormItem(scope, "padX", 0, 32, 1),
    ],
  };
};

/** 竖向分隔细线（手册 §1.2 `3mm dividing line`，透明背景，须注册于 DraggableItem.tsx） */
const SpecLine: FC<Partial<SpecLineProps>> & {
  getEditorConfig: () => EditorConfig;
} = rawProps => {
  const props = { ...specLineDefaultProps, ...rawProps };
  const lineW = Math.max(1, Number(props.width) || 2);
  const lineH = Math.max(8, Math.min(ROW_H, Number(props.height) || ROW_H));
  const padX = Math.max(0, Number(props.padX) || 0);
  const totalW = lineW + padX * 2;

  return (
    <BackgroundBox
      background={colors.transparent}
      className="h-16 inline-flex items-center justify-center shrink-0"
      style={{ width: totalW, height: ROW_H }}
    >
      <div
        style={{
          width: lineW,
          height: lineH,
          backgroundColor: props.color || colors.border,
        }}
      />
    </BackgroundBox>
  );
};

SpecLine.getEditorConfig = specLineEditorConfig;

export default SpecLine;
