import { useMemo } from "react";
import { Input, InputNumber, Switch } from "@douyinfe/semi-ui";
import colors, { fontFamilyEn } from "./define/colors";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  numberFormItem,
  textFormItem,
} from "./Background";
import { ExitPictogram } from "./icons/exit-pictogram";
import {
  fontEn,
  measureInk,
  normalizeSvgLine,
  useFontsReady,
} from "./define/text";
import { EDGE_PAD, ROW_H } from "./define/layout";

/**
 * 出口牌（方案 §3.5）：GB 绿方块「出 EXIT」+ 可选出口字母。
 *
 * 几何（S = size）〔实测·照片：荔湾门 A 口，绿块 82×82〕：
 *  - 绿块是正方形；白色内描边 0.024 S；
 *  - 「出」图形 ink 高 0.49 S；「EXIT」cap 高 0.16 S；图形–文字间距 0.06 S；
 *  - 出口字母 cap 高 1.0 S，间距 0.25 S（字段 letterGap）。
 *
 * 「出」图形用的是 GB/T 10001.1-2012「出口」官方矢量（icons/exit-pictogram.tsx），
 * **不是文字「出」**（方案 §8-12：禁止用文字冒充图形符号）。
 *
 * ⚠️ 绿块底色字段叫 `fill`，**绝不叫 background**（那个键会被落板配色覆盖成板色）。
 */

/** 白色内描边 = 0.024 S（实测 2px / 82） */
const INNER_STROKE_RATIO = 0.024;
/** 「出」图形 ink 高 = 0.49 S（实测 40 / 82） */
const PICTOGRAM_INK_RATIO = 0.49;
/** 「EXIT」cap 高 = 0.16 S（实测 13 / 82） */
const EN_CAP_RATIO = 0.16;
const EN_CAP_EM = 0.716;
/** 图形–文字间距 = 0.06 S（实测 5 / 82） */
const PICTOGRAM_TEXT_GAP_RATIO = 0.06;
/** 出口字母 cap 高 = 1.0 S（实测 84 / 82） */
const LETTER_CAP_RATIO = 1.0;
/** GB「出口」图形 viewBox 宽高比（34.8 35.0 314.7 303.4） */
const PICTOGRAM_ASPECT = 314.7 / 303.4;
/** 出口牌字重：与导向牌一致用 700〔推定〕 */
const BADGE_WEIGHT = 700;

const SCOPE = "themes.shenzhen.components.ExitBadge.props";

export interface ExitBadgeProps {
  /** 绿块边长（= 64 × 0.75）〔推定：实拍 82px 但缺同框牌面高，附录 C11〕 */
  size?: number;
  /** 「出」图形（GB/T 10001 官方矢量） */
  showPictogram?: boolean;
  /** 「EXIT」 */
  showText?: boolean;
  textEn?: string;
  /** 出口字母（空 = 不画；多出口 "A.B"） */
  letters?: string;
  /** 字母与绿块间距 = letterGap × size */
  letterGap?: number;
  /** 绿块底色。**刻意不叫 background** */
  fill?: string;
  textColor?: string;
  background?: string;
}

export const exitBadgeDefaultProps: ExitBadgeProps = {
  size: 48,
  showPictogram: true,
  showText: true,
  textEn: "EXIT",
  letters: "",
  letterGap: 0.25,
  fill: colors.exitGreen,
  textColor: colors.foreground,
  background: colors.transparent,
};

export const exitBadgeEditorConfig = (
  _t: (key: string) => string
): EditorConfig => ({
  forms: [
    numberFormItem(SCOPE, "size", 16, 64, 1),
    {
      key: "showPictogram",
      label: `${SCOPE}.showPictogram`,
      element: <Switch size="small" />,
    },
    {
      key: "showText",
      label: `${SCOPE}.showText`,
      element: <Switch size="small" />,
    },
    textFormItem(SCOPE, "textEn"),
    {
      key: "letters",
      label: `${SCOPE}.letters`,
      element: <Input />,
    },
    {
      key: "letterGap",
      label: `${SCOPE}.letterGap`,
      element: <InputNumber min={0} max={1} step={0.05} />,
    },
    colorFormItem(SCOPE, "fill"),
    colorFormItem(SCOPE, "textColor"),
    ...backgroundFormItems(SCOPE),
  ],
});

const clamp = (v: unknown, min: number, max: number, fb: number) => {
  const n = Number(v);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : fb));
};

function ExitBadge({
  size = exitBadgeDefaultProps.size,
  showPictogram = exitBadgeDefaultProps.showPictogram,
  showText = exitBadgeDefaultProps.showText,
  textEn = exitBadgeDefaultProps.textEn,
  letters = exitBadgeDefaultProps.letters,
  letterGap = exitBadgeDefaultProps.letterGap,
  fill = exitBadgeDefaultProps.fill,
  textColor = exitBadgeDefaultProps.textColor,
  background = exitBadgeDefaultProps.background,
}: ExitBadgeProps) {
  const fontsReady = useFontsReady();
  const S = clamp(size, 16, 64, 48);
  const gapRatio = clamp(letterGap, 0, 1, 0.25);
  const block = fill || colors.exitGreen;
  const ink = textColor || colors.foreground;
  const enText = normalizeSvgLine(textEn);
  const hasEn = showText && enText.trim() !== "";
  const letterText = normalizeSvgLine(letters);
  const hasLetters = letterText.trim() !== "";

  const layout = useMemo(() => {
    const enSize = (EN_CAP_RATIO * S) / EN_CAP_EM;
    const enInk = measureInk(enText, fontEn(BADGE_WEIGHT, enSize));
    const picH = showPictogram ? PICTOGRAM_INK_RATIO * S : 0;
    const picW = picH * PICTOGRAM_ASPECT;
    const gap = showPictogram && hasEn ? PICTOGRAM_TEXT_GAP_RATIO * S : 0;
    const capH = hasEn ? enInk.inkAscent : 0;
    const blockH = picH + gap + capH;
    const top = (S - blockH) / 2;
    const enBaseline = top + picH + gap + capH;

    const letterSize = (LETTER_CAP_RATIO * S) / EN_CAP_EM;
    const letterInk = measureInk(letterText, fontEn(BADGE_WEIGHT, letterSize));
    return {
      enSize,
      enBaseline,
      picH,
      picW,
      picTop: top,
      letterSize,
      letterW: letterInk.inkWidth,
      letterX: letterInk.inkLeft,
      letterBaseline: ROW_H / 2 + letterInk.inkAscent / 2,
    };
  }, [S, enText, letterText, showPictogram, hasEn, fontsReady]);

  const stroke = INNER_STROKE_RATIO * S;

  return (
    <BackgroundBox
      background={background}
      style={{
        height: ROW_H,
        display: "flex",
        alignItems: "center",
        paddingLeft: EDGE_PAD,
        paddingRight: EDGE_PAD,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: gapRatio * S,
        }}
      >
        <div
          style={{
            position: "relative",
            width: S,
            height: S,
            backgroundColor: block,
          }}
        >
          {/* 白色内描边 + EXIT 文字走 SVG：基线按墨迹算，不用 fontSize 居中 */}
          <svg
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: S,
              height: S,
              display: "block",
            }}
            viewBox={`0 0 ${S} ${S}`}
          >
            <rect
              x={stroke / 2}
              y={stroke / 2}
              width={S - stroke}
              height={S - stroke}
              fill="none"
              stroke={ink}
              strokeWidth={stroke}
            />
            {hasEn && (
              <text
                x={S / 2}
                y={layout.enBaseline}
                textAnchor="middle"
                fontSize={layout.enSize}
                fontWeight={BADGE_WEIGHT}
                fontFamily={fontFamilyEn}
                fill={ink}
                xmlSpace="preserve"
              >
                {enText}
              </text>
            )}
          </svg>
          {showPictogram && (
            <div
              style={{
                position: "absolute",
                left: (S - layout.picW) / 2,
                top: layout.picTop,
                width: layout.picW,
                height: layout.picH,
                color: ink,
              }}
            >
              <ExitPictogram color={ink} />
            </div>
          )}
        </div>
        {hasLetters && (
          <svg
            style={{
              width: layout.letterW,
              height: ROW_H,
              display: "block",
            }}
            viewBox={`0 0 ${layout.letterW} ${ROW_H}`}
          >
            <text
              x={layout.letterX}
              y={layout.letterBaseline}
              fontSize={layout.letterSize}
              fontWeight={BADGE_WEIGHT}
              fontFamily={fontFamilyEn}
              fill={ink}
              xmlSpace="preserve"
            >
              {letterText}
            </text>
          </svg>
        )}
      </div>
    </BackgroundBox>
  );
}

ExitBadge.getEditorConfig = (t: (key: string) => string) =>
  exitBadgeEditorConfig(t);

export default ExitBadge;
