import type { FC } from "react";
import type { EditorConfig } from "../../../interfaces/editor";
import colors from "./define/colors";
import { ROW_H } from "./define/layout";

export interface SpacingProps {
  background?: string;
}

export const spacingDefaultProps: SpacingProps = {
  background: colors.transparent,
};

export const spacingEditorConfig = (): EditorConfig => ({
  forms: [],
});

/** 弹性间距（flex: 1，透明背景，须注册于 DraggableItem.tsx） */
const Spacing: FC<Partial<SpacingProps>> & {
  getEditorConfig: () => EditorConfig;
} = () => (
  <div
    data-guide-spacing="true"
    className="h-16 flex-1 min-w-2"
    style={{
      height: ROW_H,
      backgroundColor: colors.transparent,
    }}
  />
);

Spacing.getEditorConfig = spacingEditorConfig;

export default Spacing;
