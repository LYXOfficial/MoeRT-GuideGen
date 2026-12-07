import { useMemo } from "react";
import { Input } from "@douyinfe/semi-ui";
import colors, { fontFamilyEn } from "./define/colors";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  numberFormItem,
} from "./Background";
import { fontEn, measureInk, normalizeSvgLine, useFontsReady } from "./define/text";
import { LETTER_EDGE_PAD, ROW_H } from "./define/layout";

/**
 * 出口字母（从 ExitBadge 拆出的独立组件）。
 *
 * 实体牌上的出口字母 A/B/C 画在出口牌右侧，几何与拆出前完全一致：
 *  - 字母 cap 高 = size（默认 40）；
 *  - 拉丁 cap ≈ 0.716em → 字号 = size / 0.716；
 *  - 字重 700（Arial 只有 400，700 是浏览器合成粗体，与实体牌近似）；
 *  - 墨迹垂直居中（基线 = 行中 + 墨迹 ascent / 2），左右各 LETTER_EDGE_PAD（5px）。
 *
 * 多出口用「A.B」这类写法，字段 letters 原样保留空格（normalizeSvgLine + xmlSpace）。
 */
const SCOPE = "themes.shenzhen.components.ExitLetter.props";

/** 拉丁 cap ≈ 0.716em */
const LATIN_CAP_EM = 0.716;
/** 出口字母字重〔推定〕 */
const LETTER_WEIGHT = 700;
/** 默认 cap 高 40（用户 2026-12-06 指定） */
const DEFAULT_SIZE = 40;

export interface ExitLetterProps {
  /** 出口字母（空 = 不画；多出口 "A.B"） */
  letters?: string;
  /** 字母 cap 高（px） */
  size?: number;
  /** 字母颜色 */
  fill?: string;
  /** 组件底板（transparent 体系） */
  background?: string;
}

export const exitLetterDefaultProps: ExitLetterProps = {
  letters: "A",
  size: DEFAULT_SIZE,
  fill: colors.foreground,
  background: colors.transparent,
};

const clamp = (v: unknown, min: number, max: number, fb: number) => {
  const n = Number(v);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : fb));
};

export const exitLetterEditorConfig = (
  _t: (key: string) => string
): EditorConfig => ({
  forms: [
    {
      key: "letters",
      label: `${SCOPE}.letters`,
      element: <Input />,
    },
    numberFormItem(SCOPE, "size", 16, 64, 1),
    colorFormItem(SCOPE, "fill"),
    ...backgroundFormItems(SCOPE),
  ],
});

function ExitLetter({
  letters = exitLetterDefaultProps.letters,
  size = exitLetterDefaultProps.size,
  fill = exitLetterDefaultProps.fill,
  background = exitLetterDefaultProps.background,
}: ExitLetterProps) {
  const fontsReady = useFontsReady();
  const cap = clamp(size, 16, 64, DEFAULT_SIZE);
  const ink = fill || colors.foreground;
  const letterText = normalizeSvgLine(letters);
  const hasLetters = letterText.trim() !== "";

  const letterSize = cap / LATIN_CAP_EM;
  // fontsReady 参与依赖：云端字体后到时重算墨迹（缓存会在 loadingdone 清空）
  const metrics = useMemo(
    () => measureInk(letterText, fontEn(LETTER_WEIGHT, letterSize)),
    [letterText, letterSize, fontsReady]
  );
  const baseline = ROW_H / 2 + metrics.inkAscent / 2;

  return (
    <BackgroundBox
      background={background}
      style={{
        height: ROW_H,
        display: "flex",
        alignItems: "center",
        paddingLeft: LETTER_EDGE_PAD,
        paddingRight: LETTER_EDGE_PAD,
      }}
    >
      {hasLetters && (
        <svg
          style={{
            width: metrics.inkWidth,
            height: ROW_H,
            display: "block",
          }}
          viewBox={`0 0 ${metrics.inkWidth} ${ROW_H}`}
        >
          <text
            x={metrics.inkLeft}
            y={baseline}
            fontSize={letterSize}
            fontWeight={LETTER_WEIGHT}
            fontFamily={fontFamilyEn}
            fill={ink}
            xmlSpace="preserve"
          >
            {letterText}
          </text>
        </svg>
      )}
    </BackgroundBox>
  );
}

ExitLetter.getEditorConfig = (t: (key: string) => string) =>
  exitLetterEditorConfig(t);

export default ExitLetter;
