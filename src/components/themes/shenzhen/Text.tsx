import { useMemo } from "react";
import { InputNumber, TextArea } from "@douyinfe/semi-ui";
import colors, { fontFamilyEn, fontFamilyZh } from "./define/colors";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  commonSelectFormItem,
  weightFormItem,
} from "./Background";
import { normalizeSvgLines } from "../../../utils/svgText";
import {
  inkShift,
  measureInk,
  useFontsReady,
  weightCss,
  type TextWeight,
} from "./define/text";
import { EDGE_PAD, ROW_H } from "./define/layout";

/**
 * 双语文字（方案 §3.2）。
 *
 * 用 SVG `<text>` 绘制，横向位置由 canvas 的 actualBoundingBox 求出**墨迹**边界，
 * 再按 align 把墨迹贴到左/右/中线 —— 中英 side bearing 不同也不会互相探出去。
 * 不按宽度自动折行，换行用 TextArea 回车；空格用 xmlSpace="preserve" 原样保留（不 trim）。
 *
 * 字号默认值来自实测（黄贝岭吊顶牌）：中文 ink 0.366 牌面高 → 64 × 0.366 / 0.88 = 26.5；
 * 英文 cap 0.156 → 64 × 0.156 / 0.716 = 14；中英 ink 间距 0.052 → 3.5。
 */
export interface TextProps {
  zh?: string;
  en?: string;
  align?: "left" | "center" | "right";
  weight?: TextWeight;
  /** 字距（em） */
  letterSpacing?: number;
  fontSizeZh?: number;
  fontSizeEn?: number;
  /** 中英之间空隙（px） */
  gap?: number;
  /** 整体上下偏移（px）：**正数向上**（渲染取负） */
  offsetY?: number;
  fill?: string;
  background?: string;
}

export const textDefaultProps: TextProps = {
  zh: "往 小梅沙",
  en: "To Xiaomeisha",
  align: "left",
  weight: "bold",
  letterSpacing: 0,
  fontSizeZh: 26.5,
  fontSizeEn: 14,
  gap: 3.5,
  offsetY: 0,
  fill: colors.foreground,
  background: colors.transparent,
};

const ZH_MIN = 8;
const ZH_MAX = 64;
const EN_MIN = 6;
const EN_MAX = 48;
const OFFSET_MIN = -32;
const OFFSET_MAX = 32;
const SCOPE = "themes.shenzhen.components.Text.props";

const clamp = (v: unknown, min: number, max: number, fb: number) => {
  const n = Number(v);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : fb));
};

export const textEditorConfig = (t: (key: string) => string): EditorConfig => ({
  forms: [
    {
      key: "zh",
      label: `${SCOPE}.zh`,
      element: <TextArea autosize={{ minRows: 1, maxRows: 4 }} />,
    },
    {
      key: "en",
      label: `${SCOPE}.en`,
      element: <TextArea autosize={{ minRows: 1, maxRows: 4 }} />,
    },
    weightFormItem(t, SCOPE, "weight"),
    commonSelectFormItem(t, SCOPE, "align", "align", [
      "left",
      "center",
      "right",
    ]),
    {
      key: "letterSpacing",
      label: `${SCOPE}.letterSpacing`,
      element: <InputNumber step={0.01} min={-0.1} max={0.5} />,
    },
    {
      key: "fontSizeZh",
      label: `${SCOPE}.fontSizeZh`,
      element: <InputNumber step={0.5} min={ZH_MIN} max={ZH_MAX} />,
    },
    {
      key: "fontSizeEn",
      label: `${SCOPE}.fontSizeEn`,
      element: <InputNumber step={0.5} min={EN_MIN} max={EN_MAX} />,
    },
    {
      key: "gap",
      label: `${SCOPE}.gap`,
      element: <InputNumber step={0.5} min={0} max={40} />,
    },
    {
      key: "offsetY",
      label: `${SCOPE}.offsetY`,
      element: <InputNumber step={1} min={OFFSET_MIN} max={OFFSET_MAX} />,
    },
    colorFormItem(SCOPE, "fill"),
    ...backgroundFormItems(SCOPE),
  ],
});

export default function Text({
  zh = textDefaultProps.zh,
  en = textDefaultProps.en,
  align = textDefaultProps.align,
  weight = textDefaultProps.weight,
  letterSpacing = textDefaultProps.letterSpacing,
  fontSizeZh = textDefaultProps.fontSizeZh,
  fontSizeEn = textDefaultProps.fontSizeEn,
  gap = textDefaultProps.gap,
  offsetY = textDefaultProps.offsetY,
  fill = textDefaultProps.fill,
  background = textDefaultProps.background,
}: TextProps) {
  const fontsReady = useFontsReady();
  const weightValue = weightCss(weight ?? "bold");
  const zhSize = clamp(fontSizeZh, ZH_MIN, ZH_MAX, 26.5);
  const enSize = clamp(fontSizeEn, EN_MIN, EN_MAX, 14);
  const lineGap = Math.max(0, Number(gap) || 0);
  const ls = Number(letterSpacing) || 0;
  const alignMode = align ?? "left";
  // 正数向上：渲染时取负
  const shiftY = -clamp(offsetY, OFFSET_MIN, OFFSET_MAX, 0);

  const layout = useMemo(() => {
    const zhLines = normalizeSvgLines(zh);
    const enLines = normalizeSvgLines(en);
    const zhFont = `${weightValue} ${zhSize}px ${fontFamilyZh}`;
    const enFont = `${weightValue} ${enSize}px ${fontFamilyEn}`;
    const zhMetrics = zhLines.map(line => measureInk(line, zhFont, ls, zhSize));
    const enMetrics = enLines.map(line => measureInk(line, enFont, ls, enSize));
    const width = Math.max(
      1,
      Math.ceil(
        Math.max(
          0,
          ...zhMetrics.map(m => m.inkWidth),
          ...enMetrics.map(m => m.inkWidth)
        )
      )
    );
    const zhStep = zhSize * 1.05;
    const enStep = enSize * 1.2;
    const zhAscent = Math.max(0, ...zhMetrics.map(m => m.inkAscent));
    const zhDescent = Math.max(0, ...zhMetrics.map(m => m.inkDescent));
    const enAscent = Math.max(0, ...enMetrics.map(m => m.inkAscent));
    const enDescent = Math.max(0, ...enMetrics.map(m => m.inkDescent));
    const inkH =
      zhAscent +
      (zhLines.length - 1) * zhStep +
      zhDescent +
      lineGap +
      enAscent +
      (enLines.length - 1) * enStep +
      enDescent;
    const top = (ROW_H - inkH) / 2;
    const zhFirst = top + zhAscent;
    const enFirst =
      zhFirst + (zhLines.length - 1) * zhStep + zhDescent + lineGap + enAscent;
    return {
      width,
      zh: zhLines.map((line, i) => ({
        line,
        x: inkShift(zhMetrics[i], width, alignMode) + EDGE_PAD,
        y: zhFirst + i * zhStep,
      })),
      en: enLines.map((line, i) => ({
        line,
        x: inkShift(enMetrics[i], width, alignMode) + EDGE_PAD,
        y: enFirst + i * enStep,
      })),
    };
  }, [zh, en, zhSize, enSize, lineGap, ls, weightValue, alignMode, fontsReady]);

  const boxW = layout.width + EDGE_PAD * 2;

  return (
    <BackgroundBox
      background={background}
      style={{ height: ROW_H, width: boxW }}
    >
      <svg
        style={{ width: boxW, height: ROW_H, display: "block" }}
        viewBox={`0 0 ${boxW} ${ROW_H}`}
      >
        {layout.zh.map((p, index) => (
          <text
            key={`zh-${index}`}
            x={p.x}
            y={p.y + shiftY}
            fontSize={zhSize}
            fontWeight={weightValue}
            fill={fill}
            fontFamily={fontFamilyZh}
            letterSpacing={`${ls}em`}
            xmlSpace="preserve"
          >
            {p.line}
          </text>
        ))}
        {layout.en.map((p, index) => (
          <text
            key={`en-${index}`}
            x={p.x}
            y={p.y + shiftY}
            fontSize={enSize}
            fontWeight={weightValue}
            fill={fill}
            fontFamily={fontFamilyEn}
            letterSpacing={`${ls}em`}
            xmlSpace="preserve"
          >
            {p.line}
          </text>
        ))}
      </svg>
    </BackgroundBox>
  );
}

Text.getEditorConfig = (t: (key: string) => string) => textEditorConfig(t);
