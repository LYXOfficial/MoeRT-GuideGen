import type { FC } from "react";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  commonSelectFormItem,
  numberFormItem,
  switchFormItem,
} from "./Background";
import colors from "./define/colors";
import { ROW_H } from "./define/layout";

export type StripAlignV = "top" | "center" | "bottom" | "full";

export interface LineStripProps {
  lineCount: number;
  color1: string;
  color2: string;
  color3: string;
  stripHeight: number;
  alignV: StripAlignV;
  fillRow: boolean;
  width: number;
  background: string;
}

export const lineStripDefaultProps: LineStripProps = {
  lineCount: 1,
  color1: colors.lineVictoria,
  color2: colors.lineCircle,
  color3: colors.lineMetropolitan,
  stripHeight: 64,
  alignV: "full",
  fillRow: true,
  width: 200,
  background: colors.transparent,
};

export const lineStripEditorConfig = (
  t: (key: string) => string
): EditorConfig => {
  const scope = "themes.london.components.LineStrip.props";
  return {
    forms: [
      commonSelectFormItem(t, scope, "lineCount", "lineCount", [
        "1",
        "2",
        "3",
      ]),
      colorFormItem(scope, "color1"),
      colorFormItem(scope, "color2", p => Number(p.lineCount) >= 2),
      colorFormItem(scope, "color3", p => Number(p.lineCount) >= 3),
      commonSelectFormItem(t, scope, "alignV", "stripAlignV", [
        "full",
        "top",
        "center",
        "bottom",
      ]),
      numberFormItem(
        scope,
        "stripHeight",
        4,
        64,
        2,
        p => p.alignV !== "full"
      ),
      switchFormItem(scope, "fillRow"),
      numberFormItem(scope, "width", 24, 1600, 8, p => !p.fillRow),
      ...backgroundFormItems(scope),
    ],
  };
};

/**
 * 线路色条（手册 §1.4）：
 *  - 配合编辑器自定义行高（如 24px 矮行）+ fillRow=true，直接构成横贯整块导向牌顶部的 50mm 线路色带；
 *  - 支持 1–3 条共线色带纵向等分叠层（如 Hammersmith & City + Circle + Metropolitan）。
 */
const LineStrip: FC<Partial<LineStripProps>> & {
  getEditorConfig: (t: (key: string) => string) => EditorConfig;
} = rawProps => {
  const props = { ...lineStripDefaultProps, ...rawProps };
  const count = Math.min(3, Math.max(1, Number(props.lineCount) || 1));
  const stripColors = [
    props.color1 || colors.lineVictoria,
    props.color2 || colors.lineCircle,
    props.color3 || colors.lineMetropolitan,
  ].slice(0, count);

  const height =
    props.alignV === "full"
      ? ROW_H
      : Math.max(4, Math.min(ROW_H, Number(props.stripHeight) || 16));
  const justify =
    props.alignV === "top"
      ? "flex-start"
      : props.alignV === "bottom"
        ? "flex-end"
        : "center";
  const width = Math.max(24, Number(props.width) || 200);

  return (
    <BackgroundBox
      background={props.background}
      className="h-16 flex flex-col"
      style={{
        height: ROW_H,
        justifyContent: justify,
        ...(props.fillRow
          ? { flex: "1 1 0%", minWidth: 32, width: "100%" }
          : { width, flexShrink: 0 }),
      }}
    >
      <div
        className="w-full flex flex-col shrink-0"
        style={{ height }}
      >
        {stripColors.map((c, idx) => (
          <div
            key={idx}
            style={{
              flex: 1,
              width: "100%",
              backgroundColor: c,
            }}
          />
        ))}
      </div>
    </BackgroundBox>
  );
};

LineStrip.getEditorConfig = lineStripEditorConfig;

export default LineStrip;
