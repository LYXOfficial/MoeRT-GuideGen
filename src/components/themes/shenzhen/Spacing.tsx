import colors from "./define/colors";
import type { EditorConfig } from "../../../interfaces/editor";
import { BackgroundBox, backgroundFormItems } from "./Background";

/** 间距：flex:1 拉伸，背景永远透明（方案 §3.9） */
export interface SpacingProps {
  background?: string;
}

export const spacingDefaultProps: SpacingProps = {
  background: colors.transparent,
};

export const spacingEditorConfig = (
  _t: (key: string) => string
): EditorConfig => ({
  forms: [...backgroundFormItems("themes.shenzhen.components.Spacing.props")],
});

function Spacing({
  background = spacingDefaultProps.background,
}: SpacingProps) {
  return (
    <BackgroundBox
      background={background}
      className="flex-1 w-full h-full"
    />
  );
}

Spacing.getEditorConfig = (t: (key: string) => string) =>
  spacingEditorConfig(t);

export default Spacing;
