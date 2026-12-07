import colors from "./define/colors";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  numberFormItem,
} from "./Background";

/**
 * 中国铁路主题：空格。
 * 固定宽度的空白（默认 16），背景透明。
 */
export interface BlankProps {
  width?: number;
  background?: string;
}

export const blankDefaultProps: BlankProps = {
  width: 16,
  background: colors.transparent,
};

const SCOPE = "themes.cr.components.Blank.props";

export const blankEditorConfig = (
  _t: (key: string) => string
): EditorConfig => ({
  forms: [
    numberFormItem(SCOPE, "width", 0, 1000, 1),
    ...backgroundFormItems(SCOPE),
  ],
});

function Blank({
  width = blankDefaultProps.width,
  background = blankDefaultProps.background,
}: BlankProps) {
  return (
    <BackgroundBox
      background={background}
      className="h-full"
      style={{ width: width ?? 16 }}
    />
  );
}

Blank.getEditorConfig = (t: (key: string) => string) => blankEditorConfig(t);

export default Blank;
