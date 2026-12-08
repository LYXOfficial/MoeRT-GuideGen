import type { FC } from "react";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  commonSelectFormItem,
  numberFormItem,
  textFormItem,
} from "./Background";
import colors, { fontFamilyEn } from "./define/colors";
import { EDGE_PAD, ROW_H, WAYOUT_ASPECT_RATIO } from "./define/layout";
import {
  fontEn,
  measureText,
  normalizeSvgLine,
  useFontsReady,
} from "./define/text";
import {
  LU_ARROW_DIRECTIONS,
  LuArrowGlyph,
  type LuArrowDirection,
  getLuArrowBox,
} from "./icons/arrow";

export type WayOutArrowSide = "left" | "right" | "both" | "none";
export type WayOutWidthMode = "standard" | "auto";

export interface WayOutProps {
  text: string;
  arrowSide: WayOutArrowSide;
  arrowDirection: LuArrowDirection;
  rightArrowDirection: LuArrowDirection;
  patchHeight: number;
  widthMode: WayOutWidthMode;
  patchColor: string;
  textColor: string;
  padX: number;
  offsetY: number;
  background: string;
}

export const wayOutDefaultProps: WayOutProps = {
  text: "Way out",
  arrowSide: "left",
  arrowDirection: "up",
  rightArrowDirection: "up",
  patchHeight: 44,
  widthMode: "standard",
  patchColor: colors.wayOutBlack,
  textColor: colors.wayOutYellow,
  padX: EDGE_PAD,
  offsetY: 0,
  background: colors.transparent,
};

export const wayOutEditorConfig = (
  t: (key: string) => string
): EditorConfig => {
  const scope = "themes.london.components.WayOut.props";
  return {
    forms: [
      textFormItem(scope, "text"),
      commonSelectFormItem(t, scope, "arrowSide", "arrowSide", [
        "left",
        "right",
        "both",
        "none",
      ]),
      commonSelectFormItem(
        t,
        scope,
        "arrowDirection",
        "direction",
        LU_ARROW_DIRECTIONS,
        p => p.arrowSide !== "none"
      ),
      commonSelectFormItem(
        t,
        scope,
        "rightArrowDirection",
        "direction",
        LU_ARROW_DIRECTIONS,
        p => p.arrowSide === "both"
      ),
      numberFormItem(scope, "patchHeight", 24, 64, 1),
      commonSelectFormItem(t, scope, "widthMode", "widthMode", [
        "standard",
        "auto",
      ]),
      colorFormItem(scope, "patchColor"),
      colorFormItem(scope, "textColor"),
      numberFormItem(scope, "padX", 0, 48, 1),
      numberFormItem(scope, "offsetY", -20, 20, 1),
      ...backgroundFormItems(scope),
    ],
  };
};

const WayOut: FC<Partial<WayOutProps>> & {
  getEditorConfig: (t: (key: string) => string) => EditorConfig;
} = rawProps => {
  useFontsReady();
  const props = { ...wayOutDefaultProps, ...rawProps };
  const patchH = Math.max(
    20,
    Math.min(ROW_H, Number(props.patchHeight) || 44)
  );
  const padX = Math.max(0, Number(props.padX) || 0);
  const offsetY = Number(props.offsetY) || 0;
  const label = normalizeSvgLine(props.text ?? "Way out");

  // 手册 §1.7：黑块总高 = 3x，Cap height ≈ 1.375x -> fontSize ≈ patchH * 0.62
  const fontSize = Math.round(patchH * 0.62 * 10) / 10;
  const capH = fontSize * 0.72;
  const arrowSize = capH * 0.96;

  const hasLeftArrow =
    props.arrowSide === "left" || props.arrowSide === "both";
  const hasRightArrow =
    props.arrowSide === "right" || props.arrowSide === "both";
  const leftDir: LuArrowDirection = LU_ARROW_DIRECTIONS.includes(
    props.arrowDirection
  )
    ? props.arrowDirection
    : "up";
  const rightDirRaw =
    props.arrowSide === "both"
      ? props.rightArrowDirection
      : props.arrowDirection;
  const rightDir: LuArrowDirection = LU_ARROW_DIRECTIONS.includes(rightDirRaw)
    ? rightDirRaw
    : "up";

  const leftBox = hasLeftArrow
    ? getLuArrowBox(leftDir, arrowSize)
    : { width: 0, height: 0 };
  const rightBox = hasRightArrow
    ? getLuArrowBox(rightDir, arrowSize)
    : { width: 0, height: 0 };

  const textW = measureText(label, fontEn("medium", fontSize));
  const innerPadX = Math.max(8, patchH * 0.24);
  const gap = Math.max(6, patchH * 0.2);
  const contentW =
    textW +
    (hasLeftArrow ? leftBox.width + gap : 0) +
    (hasRightArrow ? rightBox.width + gap : 0);
  const minFitW = contentW + innerPadX * 2;
  const standardW = patchH * WAYOUT_ASPECT_RATIO;
  const patchW =
    props.widthMode === "standard" ? Math.max(standardW, minFitW) : minFitW;

  const totalW = Math.ceil(patchW + padX * 2);
  const patchX = padX;
  const patchY = (ROW_H - patchH) / 2 - offsetY;

  // 垂直居中按 Cap height 推算基线
  const baselineY = patchY + patchH / 2 + capH * 0.37;
  const leftArrowY = patchY + (patchH - leftBox.height) / 2;
  const rightArrowY = patchY + (patchH - rightBox.height) / 2;

  // 水平排布：整体内容在黑块内对称居中（手册 §1.7 p28：Equal | ↖ Way out ↑ | Equal）
  const startX = patchX + (patchW - contentW) / 2;
  const leftArrowX = startX;
  const textX = startX + (hasLeftArrow ? leftBox.width + gap : 0);
  const rightArrowX = textX + textW + gap;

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
        <rect
          x={patchX}
          y={patchY}
          width={patchW}
          height={patchH}
          fill={props.patchColor || colors.wayOutBlack}
        />
        {hasLeftArrow && (
          <LuArrowGlyph
            direction={leftDir}
            color={props.textColor || colors.wayOutYellow}
            size={arrowSize}
            x={leftArrowX}
            y={leftArrowY}
          />
        )}
        {hasRightArrow && (
          <LuArrowGlyph
            direction={rightDir}
            color={props.textColor || colors.wayOutYellow}
            size={arrowSize}
            x={rightArrowX}
            y={rightArrowY}
          />
        )}
        <text
          x={textX}
          y={baselineY}
          fill={props.textColor || colors.wayOutYellow}
          fontFamily={fontFamilyEn}
          fontSize={fontSize}
          fontWeight={500}
          xmlSpace="preserve"
        >
          {label}
        </text>
      </svg>
    </BackgroundBox>
  );
};

WayOut.getEditorConfig = wayOutEditorConfig;

export default WayOut;
