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
 * 中国铁路主题：双语文字。
 *
 * 用 SVG `<text>` 绘制，横向位置由 canvas 的 actualBoundingBox 求出**墨迹**边界，
 * 再按 align 把墨迹贴到左/右/中线 —— 中英 side bearing 不同也不会互相探出去。
 * 不按宽度自动折行，换行用 TextArea 回车；空格用 xmlSpace="preserve" 原样保留（不 trim）。
 *
 * 依据：中国国家铁路集团《铁路客运车站标识系统暂行技术条件》（TJ/KH 023—2017）。
 *
 * 字号 / 间隙（标准 §6.2.1 + §6.6）：
 *  - §6.2.1「文字单行或双行横向排列时的高度（含行间距）是 0.8a」；本主题 a = 40（见 define/layout），
 *    所以文字块高 = 0.8 × 40 = 32px。中文墨迹 0.88em、英文 cap 0.716em、中间 gap，
 *    取 fontSizeZh 22（墨迹 19.4）+ gap 4.7 + fontSizeEn 11（cap 7.9）= 32.0 ✅
 *  - 图文间距 ≥ 0.15a = 6、牌面左右内边距 ≥ 0.25a = 10 由牌面组件负责，不在本组件里。
 *
 * 字体 / 字重（标准 §4.2）：
 *  - §4.2「标识信息中文字体采用汉仪中黑简体」→ 用思源黑体 500（Medium）替代：
 *    汉仪中黑是商业字体、无开源授权，思源黑体 500 是同「中黑」字重的 OFL 等效。
 *  - §4.2「英文和数字字体采用 Arial 体」→ 项目自带 Arial（`/fonts/Arial.ttf`，
 *    只有 400，700 是浏览器合成粗体）。
 *  - 标准**没有**要求英文加粗 → 本主题**中英同重**（中文 500 + 英文 400），
 *    与深圳（中文 400 + 英文 700）相反。
 */
export interface TextProps {
  zh?: string;
  en?: string;
  align?: "left" | "center" | "right";
  /**
   * 遗留字段：老存档兼容用，**不再参与渲染**。
   * 中英字重已拆成 weightZh / weightEn（标准没要求英文加粗，本主题中英同重）。
   */
  weight?: TextWeight;
  /** 中文字重（默认 medium = 500，替代标准的「汉仪中黑简」） */
  weightZh?: TextWeight;
  /** 英文 / 数字字重（默认 normal = 400，Arial 只有 400） */
  weightEn?: TextWeight;
  /** 中文字距（em）。未设时回退到旧字段 `letterSpacing`（不做存档迁移） */
  letterSpacingZh?: number;
  /** 英文 / 数字字距（em）。未设时回退到旧字段 `letterSpacing` */
  letterSpacingEn?: number;
  /** 中文横向压缩比例（1 = 不压缩，越小越窄） */
  scaleXZh?: number;
  /** 英文 / 数字横向压缩比例（1 = 不压缩） */
  scaleXEn?: number;
  /** 旧字段：中英共用一个字距；新档不再写入，只作兜底 */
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
  zh: "检票口",
  en: "Check in",
  align: "left",
  /** 遗留字段：只为老存档保留，不参与渲染 */
  weight: "medium",
  weightZh: "medium",
  weightEn: "normal",
  letterSpacing: 0,
  letterSpacingZh: 0,
  letterSpacingEn: 0,
  scaleXZh: 1,
  scaleXEn: 1,
  fontSizeZh: 26,
  fontSizeEn: 13,
  gap: 4.7,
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
const SCOPE = "themes.cr.components.Text.props";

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
    weightFormItem(t, SCOPE, "weightZh"),
    weightFormItem(t, SCOPE, "weightEn"),
    commonSelectFormItem(t, SCOPE, "align", "align", [
      "left",
      "center",
      "right",
    ]),
    {
      key: "letterSpacingZh",
      label: `${SCOPE}.letterSpacingZh`,
      element: <InputNumber step={0.01} min={-0.1} max={0.5} />,
    },
    {
      key: "letterSpacingEn",
      label: `${SCOPE}.letterSpacingEn`,
      element: <InputNumber step={0.01} min={-0.1} max={0.5} />,
    },
    {
      key: "scaleXZh",
      label: `${SCOPE}.scaleXZh`,
      element: <InputNumber step={0.01} min={0.5} max={1.5} />,
    },
    {
      key: "scaleXEn",
      label: `${SCOPE}.scaleXEn`,
      element: <InputNumber step={0.01} min={0.5} max={1.5} />,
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
  weightZh = textDefaultProps.weightZh,
  weightEn = textDefaultProps.weightEn,
  letterSpacing = textDefaultProps.letterSpacing,
  letterSpacingZh = textDefaultProps.letterSpacingZh,
  letterSpacingEn = textDefaultProps.letterSpacingEn,
  scaleXZh = textDefaultProps.scaleXZh,
  scaleXEn = textDefaultProps.scaleXEn,
  fontSizeZh = textDefaultProps.fontSizeZh,
  fontSizeEn = textDefaultProps.fontSizeEn,
  gap = textDefaultProps.gap,
  offsetY = textDefaultProps.offsetY,
  fill = textDefaultProps.fill,
  background = textDefaultProps.background,
}: TextProps) {
  const fontsReady = useFontsReady();
  const zhWeightValue = weightCss(weightZh ?? "medium");
  const enWeightValue = weightCss(weightEn ?? "normal");
  const zhSize = clamp(fontSizeZh, ZH_MIN, ZH_MAX, 22);
  const enSize = clamp(fontSizeEn, EN_MIN, EN_MAX, 11);
  const lineGap = Math.max(0, Number(gap) || 0);
  // 新字段优先；老档只有 letterSpacing 时两份都回填（不写迁移）
  const lsZh = clamp(letterSpacingZh ?? letterSpacing, -0.1, 0.5, 0);
  const lsEn = clamp(letterSpacingEn ?? letterSpacing, -0.1, 0.5, 0);
  const sxZh = clamp(scaleXZh, 0.5, 1.5, 1);
  const sxEn = clamp(scaleXEn, 0.5, 1.5, 1);
  const alignMode = align ?? "left";
  // 正数向上：渲染时取负
  const shiftY = -clamp(offsetY, OFFSET_MIN, OFFSET_MAX, 0);

  const layout = useMemo(() => {
    const zhLines = normalizeSvgLines(zh);
    const enLines = normalizeSvgLines(en);
    // 字重数值同时喂测量和 fontWeight（项目铁律：量宽与渲染必须是同一个值）
    const zhFont = `${zhWeightValue} ${zhSize}px ${fontFamilyZh}`;
    const enFont = `${enWeightValue} ${enSize}px ${fontFamilyEn}`;
    const zhMetrics = zhLines.map(line =>
      measureInk(line, zhFont, lsZh, zhSize)
    );
    const enMetrics = enLines.map(line =>
      measureInk(line, enFont, lsEn, enSize)
    );
    // 横向压缩后的墨迹宽度才是真实占宽
    const width = Math.max(
      1,
      Math.ceil(
        Math.max(
          0,
          ...zhMetrics.map(m => m.inkWidth * sxZh),
          ...enMetrics.map(m => m.inkWidth * sxEn)
        )
      )
    );
    // 压缩围绕「对齐边」：左对齐压左边、右对齐压右边、居中压中心（墨迹不跑位）
    const place = (
      lines: string[],
      metrics: typeof zhMetrics,
      sx: number
    ) =>
      lines.map((line, i) => {
        const m = metrics[i];
        const x = inkShift(m, width, alignMode) + EDGE_PAD;
        const anchor =
          alignMode === "right"
            ? x + m.inkRight
            : alignMode === "center"
              ? x + (m.inkRight - m.inkLeft) / 2
              : x - m.inkLeft;
        return {
          line,
          x,
          transform: `translate(${anchor * (1 - sx)} 0) scale(${sx} 1)`,
        };
      });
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
      zh: place(zhLines, zhMetrics, sxZh).map((p, i) => ({
        ...p,
        y: zhFirst + i * zhStep,
      })),
      en: place(enLines, enMetrics, sxEn).map((p, i) => ({
        ...p,
        y: enFirst + i * enStep,
      })),
    };
  }, [
    zh,
    en,
    zhSize,
    enSize,
    lineGap,
    lsZh,
    lsEn,
    sxZh,
    sxEn,
    zhWeightValue,
    enWeightValue,
    alignMode,
    fontsReady,
  ]);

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
            fontWeight={zhWeightValue}
            fill={fill}
            fontFamily={fontFamilyZh}
            letterSpacing={`${lsZh}em`}
            transform={p.transform}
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
            fontWeight={enWeightValue}
            fill={fill}
            fontFamily={fontFamilyEn}
            letterSpacing={`${lsEn}em`}
            transform={p.transform}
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
