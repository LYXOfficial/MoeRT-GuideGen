import type { FC } from "react";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  commonSelectFormItem,
  numberFormItem,
  switchFormItem,
  textFormItem,
} from "./Background";
import colors, { fontFamilyEn } from "./define/colors";
import { INK_PAD, ROW_H } from "./define/layout";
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

export type LineDirectionEmphasis = "line" | "direction";
export type LineDirectionArrowSide = "none" | "left" | "right";
export type LineDirectionAlign = "left" | "center" | "right";

export interface LineDirectionProps {
  lineName: string;
  directionText: string;
  emphasis: LineDirectionEmphasis;
  showStrip: boolean;
  lineCount: number;
  color1: string;
  color2: string;
  color3: string;
  stripHeight: number;
  arrowSide: LineDirectionArrowSide;
  arrowDirection: LuArrowDirection;
  align: LineDirectionAlign;
  textColor: string;
  padX: number;
  minWidth: number;
  background: string;
}

export const lineDirectionDefaultProps: LineDirectionProps = {
  lineName: "Victoria line",
  directionText: "Northbound platform 1",
  emphasis: "line",
  showStrip: true,
  lineCount: 1,
  color1: colors.lineVictoria,
  color2: colors.lineCircle,
  color3: colors.lineMetropolitan,
  stripHeight: 8,
  arrowSide: "left",
  arrowDirection: "left",
  align: "left",
  textColor: colors.foreground,
  padX: 12,
  minWidth: 0,
  background: colors.transparent,
};

export const lineDirectionEditorConfig = (
  t: (key: string) => string
): EditorConfig => {
  const scope = "themes.london.components.LineDirection.props";
  return {
    forms: [
      textFormItem(scope, "lineName"),
      textFormItem(scope, "directionText"),
      commonSelectFormItem(t, scope, "emphasis", "emphasis", [
        "line",
        "direction",
      ]),
      switchFormItem(scope, "showStrip"),
      commonSelectFormItem(
        t,
        scope,
        "lineCount",
        "lineCount",
        ["1", "2", "3"],
        p => Boolean(p.showStrip)
      ),
      colorFormItem(scope, "color1", p => Boolean(p.showStrip)),
      colorFormItem(
        scope,
        "color2",
        p => Boolean(p.showStrip) && Number(p.lineCount) >= 2
      ),
      colorFormItem(
        scope,
        "color3",
        p => Boolean(p.showStrip) && Number(p.lineCount) >= 3
      ),
      numberFormItem(scope, "stripHeight", 4, 18, 1, p => Boolean(p.showStrip)),
      commonSelectFormItem(t, scope, "arrowSide", "arrowSide", [
        "left",
        "right",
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
      commonSelectFormItem(t, scope, "align", "align", [
        "left",
        "center",
        "right",
      ]),
      colorFormItem(scope, "textColor"),
      numberFormItem(scope, "padX", 0, 64, 1),
      numberFormItem(scope, "minWidth", 0, 800, 8),
      ...backgroundFormItems(scope),
    ],
  };
};

/**
 * 线路导向复合块（手册 §1.4 / §4.6）：
 * 在单行 64px 高度内同时承载顶部 1–3 条等分线路色带、线路名与方向/站台行，
 * 支持两种正宗伦敦版式：
 *  - `emphasis="line"`：线路名大、方向小（通道/换乘常规牌）
 *  - `emphasis="direction"`：线路名小、方向/站台大（站台入口牌，如 Wood Lane 实拍）
 */
const LineDirection: FC<Partial<LineDirectionProps>> & {
  getEditorConfig: (t: (key: string) => string) => EditorConfig;
} = rawProps => {
  useFontsReady();
  const props = { ...lineDirectionDefaultProps, ...rawProps };
  const line1 = normalizeSvgLine(props.lineName ?? "");
  const line2 = normalizeSvgLine(props.directionText ?? "");
  const hasLine1 = line1.trim().length > 0;
  const hasLine2 = line2.trim().length > 0;
  const bothLines = hasLine1 && hasLine2;

  const stripH = props.showStrip
    ? Math.max(4, Math.min(18, Number(props.stripHeight) || 8))
    : 0;
  const count = Math.min(3, Math.max(1, Number(props.lineCount) || 1));
  const stripColors = [
    props.color1 || colors.lineVictoria,
    props.color2 || colors.lineCircle,
    props.color3 || colors.lineMetropolitan,
  ].slice(0, count);

  const availH = ROW_H - stripH;
  const size1 = !bothLines
    ? 24
    : props.emphasis === "direction"
      ? 14
      : 21;
  const size2 = !bothLines
    ? 24
    : props.emphasis === "direction"
      ? 22
      : 14;

  const w1 = hasLine1 ? measureText(line1, fontEn("medium", size1)) : 0;
  const w2 = hasLine2 ? measureText(line2, fontEn("medium", size2)) : 0;
  const textBlockW = Math.max(w1, w2, 24);

  const hasArrow = props.arrowSide !== "none";
  const dir: LuArrowDirection = LU_ARROW_DIRECTIONS.includes(
    props.arrowDirection
  )
    ? props.arrowDirection
    : "left";
  const primaryFontSize =
    props.emphasis === "direction" && hasLine2 ? size2 : size1;
  const arrowSize = primaryFontSize * 0.72;
  const arrowBox = hasArrow
    ? getLuArrowBox(dir, arrowSize)
    : { width: 0, height: 0 };
  const arrowGap = hasArrow ? 10 : 0;

  const padX = Math.max(0, Number(props.padX) || 0);
  const minW = Math.max(0, Number(props.minWidth) || 0);
  const contentW = textBlockW + (hasArrow ? arrowBox.width + arrowGap : 0);
  const totalW = Math.max(minW, Math.ceil(contentW + padX * 2 + INK_PAD * 2));

  // 水平定位
  let textAreaLeft = padX + INK_PAD;
  let textAreaRight = totalW - padX - INK_PAD;
  let arrowX = 0;
  if (hasArrow) {
    if (props.arrowSide === "left") {
      arrowX = padX + INK_PAD;
      textAreaLeft = arrowX + arrowBox.width + arrowGap;
    } else {
      arrowX = totalW - padX - INK_PAD - arrowBox.width;
      textAreaRight = arrowX - arrowGap;
    }
  }
  const textAnchor =
    props.align === "center"
      ? "middle"
      : props.align === "right"
        ? "end"
        : "start";
  const textX =
    props.align === "center"
      ? (textAreaLeft + textAreaRight) / 2
      : props.align === "right"
        ? textAreaRight
        : textAreaLeft;

  // 垂直定位（按 Cap height 居中）
  const cap1 = size1 * 0.72;
  const cap2 = size2 * 0.72;
  const lineGap = bothLines ? 7 : 0;
  const stackH = (hasLine1 ? cap1 : 0) + (hasLine2 ? cap2 : 0) + lineGap;
  const topY = stripH + (availH - stackH) / 2;

  const y1 = topY + cap1;
  const y2 = hasLine1 ? topY + cap1 + lineGap + cap2 : topY + cap2;

  // 手册 §1.5.1：箭头与主强调行 Cap height 垂直居中
  const arrowCenterY =
    props.emphasis === "direction" && hasLine2
      ? y2 - cap2 / 2
      : hasLine1
        ? y1 - cap1 / 2
        : stripH + availH / 2;
  const arrowY = arrowCenterY - arrowBox.height / 2;
  const inkColor = props.textColor || colors.foreground;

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
        {props.showStrip &&
          stripColors.map((c, idx) => {
            const bandH = stripH / stripColors.length;
            return (
              <rect
                key={idx}
                x={0}
                y={idx * bandH}
                width={totalW}
                height={bandH + 0.2}
                fill={c}
              />
            );
          })}

        {hasArrow && (
          <LuArrowGlyph
            direction={dir}
            color={inkColor}
            size={arrowSize}
            x={arrowX}
            y={arrowY}
          />
        )}

        {hasLine1 && (
          <text
            x={textX}
            y={y1}
            fill={inkColor}
            fontFamily={fontFamilyEn}
            fontSize={size1}
            fontWeight={500}
            textAnchor={textAnchor}
            xmlSpace="preserve"
          >
            {line1}
          </text>
        )}

        {hasLine2 && (
          <text
            x={textX}
            y={y2}
            fill={inkColor}
            fontFamily={fontFamilyEn}
            fontSize={size2}
            fontWeight={500}
            textAnchor={textAnchor}
            xmlSpace="preserve"
          >
            {line2}
          </text>
        )}
      </svg>
    </BackgroundBox>
  );
};

LineDirection.getEditorConfig = lineDirectionEditorConfig;

export default LineDirection;
