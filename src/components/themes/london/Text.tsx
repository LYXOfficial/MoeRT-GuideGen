import type { FC } from "react";
import { TextArea } from "@douyinfe/semi-ui";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  commonSelectFormItem,
  numberFormItem,
  weightFormItem,
} from "./Background";
import colors, { fontFamilyEn } from "./define/colors";
import { EDGE_PAD, INK_PAD, ROW_H } from "./define/layout";
import {
  type TextWeight,
  fontEn,
  measureText,
  normalizeSvgLine,
  useFontsReady,
  weightCss,
} from "./define/text";

export type TextAlign = "left" | "center" | "right";
export type TextAlignV = "top" | "center" | "bottom";

export interface TextProps {
  text: string;
  fontSize: number;
  lineGap: number;
  letterSpacing: number;
  fontWeight: TextWeight;
  align: TextAlign;
  alignV: TextAlignV;
  offsetY: number;
  padX: number;
  color: string;
  background: string;
}

export const textDefaultProps: TextProps = {
  text: "Victoria line",
  fontSize: 26,
  lineGap: 10,
  letterSpacing: 0,
  fontWeight: "medium",
  align: "left",
  alignV: "center",
  offsetY: 0,
  padX: EDGE_PAD,
  color: colors.foreground,
  background: colors.transparent,
};

export const textEditorConfig = (t: (key: string) => string): EditorConfig => {
  const scope = "themes.london.components.Text.props";
  return {
    forms: [
      {
        key: "text",
        label: `${scope}.text`,
        element: <TextArea autosize={{ minRows: 2, maxRows: 6 }} />,
      },
      numberFormItem(scope, "fontSize", 10, 56, 1),
      numberFormItem(scope, "lineGap", 0, 32, 1),
      numberFormItem(scope, "letterSpacing", -2, 16, 0.5),
      weightFormItem(t, scope, "fontWeight"),
      commonSelectFormItem(t, scope, "align", "align", [
        "left",
        "center",
        "right",
      ]),
      commonSelectFormItem(t, scope, "alignV", "alignV", [
        "top",
        "center",
        "bottom",
      ]),
      numberFormItem(scope, "offsetY", -24, 24, 1),
      numberFormItem(scope, "padX", 0, 64, 1),
      colorFormItem(scope, "color"),
      ...backgroundFormItems(scope),
    ],
  };
};

const Text: FC<Partial<TextProps>> & {
  getEditorConfig: (t: (key: string) => string) => EditorConfig;
} = rawProps => {
  useFontsReady();
  const props = { ...textDefaultProps, ...rawProps };
  const fontSize = Math.max(8, Math.min(60, Number(props.fontSize) || 26));
  const lineGap = Math.max(0, Number(props.lineGap) || 0);
  const letterSpacing = Number(props.letterSpacing) || 0;
  const padX = Math.max(0, Number(props.padX) || 0);
  const offsetY = Number(props.offsetY) || 0;
  const weight = weightCss(props.fontWeight);

  const rawLines = String(props.text ?? "").split(/\r?\n/);
  const lines = rawLines.map(l => normalizeSvgLine(l));

  const fontSpec = fontEn(weight, fontSize);
  const maxTextW = lines.reduce(
    (acc, line) => Math.max(acc, measureText(line, fontSpec, letterSpacing)),
    0
  );

  const totalW = Math.max(24, Math.ceil(maxTextW + padX * 2 + INK_PAD * 2));
  const capH = fontSize * 0.72;
  const totalTextH =
    lines.length * capH + Math.max(0, lines.length - 1) * lineGap;

  const topPad = 6;
  const startY =
    props.alignV === "top"
      ? topPad
      : props.alignV === "bottom"
        ? ROW_H - topPad - totalTextH
        : (ROW_H - totalTextH) / 2;

  const anchor =
    props.align === "center"
      ? "middle"
      : props.align === "right"
        ? "end"
        : "start";
  const textX =
    props.align === "center"
      ? totalW / 2
      : props.align === "right"
        ? totalW - padX - INK_PAD
        : padX + INK_PAD;

  return (
    <BackgroundBox
      background={props.background}
      className="h-16 inline-flex items-center shrink-0"
      style={{ width: totalW, height: ROW_H }}
    >
      <svg
        width={totalW}
        height={ROW_H}
        viewBox={`0 0 ${totalW} ${ROW_H}`}
        className="block shrink-0"
      >
        {lines.map((line, idx) => {
          const y = startY + idx * (capH + lineGap) + capH - offsetY;
          return (
            <text
              key={idx}
              x={textX}
              y={y}
              fill={props.color || colors.foreground}
              fontFamily={fontFamilyEn}
              fontSize={fontSize}
              fontWeight={weight}
              letterSpacing={letterSpacing || undefined}
              textAnchor={anchor}
              xmlSpace="preserve"
            >
              {line}
            </text>
          );
        })}
      </svg>
    </BackgroundBox>
  );
};

Text.getEditorConfig = textEditorConfig;

export default Text;
