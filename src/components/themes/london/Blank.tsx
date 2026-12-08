import type { FC } from "react";
import type { EditorConfig } from "../../../interfaces/editor";
import { BackgroundBox, backgroundFormItems, numberFormItem } from "./Background";
import colors from "./define/colors";
import { ROW_H } from "./define/layout";

export interface BlankProps {
  width: number;
  background: string;
}

export const blankDefaultProps: BlankProps = {
  width: 24,
  background: colors.transparent,
};

export const blankEditorConfig = (): EditorConfig => {
  const scope = "themes.london.components.Blank.props";
  return {
    forms: [
      numberFormItem(scope, "width", 4, 400, 4),
      ...backgroundFormItems(scope),
    ],
  };
};

/** 固定宽度空格（用于手册 2.5x / 0.75x 精确间距补位） */
const Blank: FC<Partial<BlankProps>> & {
  getEditorConfig: () => EditorConfig;
} = rawProps => {
  const props = { ...blankDefaultProps, ...rawProps };
  const width = Math.max(4, Number(props.width) || 24);
  return (
    <BackgroundBox
      background={props.background}
      className="h-16 inline-block shrink-0"
      style={{ width, height: ROW_H }}
    />
  );
};

Blank.getEditorConfig = blankEditorConfig;

export default Blank;
