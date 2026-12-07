import { useMemo } from "react";
import colors, { fontFamilyEn, fontFamilyZh } from "./define/colors";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  commonSelectFormItem,
  digitFormItem,
  numberFormItem,
  textFormItem,
} from "./Background";
import {
  fontEn,
  fontZh,
  inkShift,
  measureInk,
  normalizeSvgLine,
  useFontsReady,
  weightCss,
} from "./define/text";
import { EDGE_PAD, ROW_H } from "./define/layout";

/**
 * 数字（原「站台编号牌」）。
 *
 * ## 2026-12-07 用户要求：去掉底牌、改名「数字」
 *
 * 早前版本是一块**进站蓝正方形底牌**（标准 §8.6.5(4)「高宽比 1:1」）+ 白色大号数字。
 * 用户要求**去掉底牌** —— 只留数字，底色交给画板。所以本组件不再有「牌面」，不再有
 * `color`（牌面底色）/ `radius` / 描边这一组字段。
 *
 * 保留的语义：站台号（标准 §5.4「站台编号从基本站台起始，基本站台编为 1 站台」，
 * 英文名 Platform；常见 1–2 位数字，郑州东那种大站是 28 / 29 两位）。
 *
 * ## 为什么「居中」要在构造上保证（而不是调一个魔法数）
 *
 * 旧版用「§6.5 数字高 = 0.9a」推 `fontSize = 0.731 × 边长 / 0.716`，再用 `inkShift` 居中。
 * 实测发现两个问题：
 *  1. **推导值与实际渲染不符** —— 44px 牌面下渲染墨迹高 34px，而公式预期 32.2px（差 5.6%），
 *     因为 `LATIN_CAP_EM = 0.716` 是经验常数，不是 Arial 实际 ink。
 *  2. 一旦字号不准，`inkShift` 的居中就有残差（它的输入是 measureInk 的度量，
 *     输出却要跟渲染后的字形对齐）。
 *
 * 现在改成**闭环**：先给一个初值字号，用 `measureInk` 量出真实墨迹高，按 `size / 墨迹高`
 * 反解字号，迭代到收敛。这样「墨迹高 == size」是按 measureInk 的定义精确成立的，
 * 居中也就精确成立（见下）。
 *
 * 居中的两条式子（`<text>` 以 x/y 为**排字原点**，墨迹范围 = [x − inkLeft, x + inkRight]）：
 *  - 水平：`x = inkShift(metrics, boxW, "center")` → 墨迹正中落在 `boxW / 2`
 *  - 垂直：`y = ROW_H / 2 + (inkAscent − inkDescent) / 2` → 墨迹正中落在 `ROW_H / 2`
 */
export type DigitWidthMode = "fit" | "block";
export type DigitSubStyle = "none" | "text" | "letter" | "custom";

export interface DigitProps {
  /** 数字（1–2 位，如 "1" / "28"） */
  number?: string;
  /** 宽度模式：最窄（紧凑贴合文字） / 块（至少正方形宽，适合站台/检票口独立数字块） */
  widthMode?: DigitWidthMode;
  /** 数字**墨迹高**（px），默认 44 */
  size?: number;
  /** 右下角模式：无 / 附小字（如「（南）」） / 检票口字母（如「A」「B」） / 自定义 */
  subStyle?: DigitSubStyle;
  /** 右下角附小字或字母（如 "（南）" / "A" / "B"） */
  subText?: string;
  /** 自定义模式下的附字字号（px，默认 22） */
  subSize?: number;
  /** 自定义模式下的数字与附字间距（px，默认 4） */
  subGap?: number;
  /** 自定义模式下的附字上下微调（px，正数向上，默认 0） */
  subOffsetY?: number;
  /** 数字颜色 */
  fill?: string;
  /** 组件底板（transparent 体系：板色永不进组件） */
  background?: string;
}

const SCOPE = "themes.cr.components.Digit.props";

/** 默认数字墨迹高 */
const DEFAULT_SIZE = 44;
const SIZE_MIN = 8;
const SIZE_MAX = 64;

/** 块模式下左右最小留白；块宽同时保底为 ROW_H（64px 正方形块） */
const BLOCK_PAD = 14;

const DEFAULT_CUSTOM_SUB_SIZE = 22;
const SUB_SIZE_MIN = 6;
const SUB_SIZE_MAX = 56;
const DEFAULT_SUB_GAP = 4;
const SUB_WEIGHT_TEXT = 500;
/** 两位及以上大号粗体数字字距比例（Arial 合成粗体偏挤，留出清晰空隙） */
const DIGIT_LETTER_SPACING_EM = 0.04;
/** 检票口字母（24B / 20A）实测墨迹高 = 0.75 × 数字墨迹高 */
const SUB_LETTER_RATIO = 0.75;
/** 出站口附小字（3（南））默认字号 = 0.50 × 数字墨迹高（原 0.38 偏小） */
const SUB_TEXT_RATIO = 0.5;

/** 拉丁（Arial）数字 cap 高经验值，只用作**反解字号的初值**，最终以 measureInk 为准 */
const LATIN_CAP_EM = 0.716;

/**
 * 数字字重：实体牌是大号粗体数字。
 * ⚠️ 项目自带的 `Arial.ttf` **只有 400 一个字重**，700 是浏览器**合成粗体**。
 */
const DIGIT_WEIGHT = 700;

export const digitDefaultProps: DigitProps = {
  number: "1",
  widthMode: "fit",
  size: DEFAULT_SIZE,
  subStyle: "none",
  subText: "",
  subSize: DEFAULT_CUSTOM_SUB_SIZE,
  subGap: DEFAULT_SUB_GAP,
  subOffsetY: 0,
  fill: colors.foreground,
  background: colors.transparent,
};

const clamp = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : fallback));
};

export const digitEditorConfig = (
  t: (key: string) => string
): EditorConfig => {
  const hasSubMode = (p: Record<string, unknown>) =>
    (p.subStyle ?? "none") !== "none";
  const isCustomSub = (p: Record<string, unknown>) => p.subStyle === "custom";
  return {
    forms: [
      digitFormItem(SCOPE, "number", 2),
      commonSelectFormItem(t, SCOPE, "widthMode", "digitWidthMode", [
        "fit",
        "block",
      ]),
      numberFormItem(SCOPE, "size", SIZE_MIN, SIZE_MAX, 1),
      commonSelectFormItem(t, SCOPE, "subStyle", "digitSubStyle", [
        "none",
        "text",
        "letter",
        "custom",
      ]),
      { ...textFormItem(SCOPE, "subText"), visible: hasSubMode },
      {
        ...numberFormItem(SCOPE, "subSize", SUB_SIZE_MIN, SUB_SIZE_MAX, 1),
        visible: isCustomSub,
      },
      { ...numberFormItem(SCOPE, "subGap", 0, 20, 1), visible: isCustomSub },
      {
        ...numberFormItem(SCOPE, "subOffsetY", -20, 20, 1),
        visible: isCustomSub,
      },
      colorFormItem(SCOPE, "fill"),
      ...backgroundFormItems(SCOPE),
    ],
  };
};

function Digit({
  number = digitDefaultProps.number,
  widthMode = digitDefaultProps.widthMode,
  size = digitDefaultProps.size,
  subStyle = digitDefaultProps.subStyle,
  subText = digitDefaultProps.subText,
  subSize = digitDefaultProps.subSize,
  subGap = digitDefaultProps.subGap,
  subOffsetY = digitDefaultProps.subOffsetY,
  fill = digitDefaultProps.fill,
  background = digitDefaultProps.background,
}: DigitProps) {
  const fontsReady = useFontsReady();
  const isBlock = widthMode === "block";
  const inkH = clamp(size, SIZE_MIN, SIZE_MAX, DEFAULT_SIZE);
  const customSubFs = clamp(
    subSize,
    SUB_SIZE_MIN,
    SUB_SIZE_MAX,
    DEFAULT_CUSTOM_SUB_SIZE
  );
  const effectiveGap =
    subStyle === "custom"
      ? clamp(subGap, 0, 20, DEFAULT_SUB_GAP)
      : DEFAULT_SUB_GAP;
  const effectiveSubDy =
    subStyle === "custom" ? clamp(subOffsetY, -20, 20, 0) : 0;

  // fontsReady 参与依赖：云端字体后到时重新量墨迹
  const layout = useMemo(() => {
    const text = normalizeSvgLine(number ?? "");
    if (text.trim() === "") return null;

    // 闭环反解字号：让 measureInk 量出的墨迹高正好等于 inkH
    // 注意：measureInk 的第 3 参数是「em 比例」（内部会再乘 fontSize），不能传 px；
    // 单字符（如 "1"）不加字距，否则 SVG 与 canvas 都会在字尾附加空白，导致块宽度模式偏右。
    const spacingEm = text.length > 1 ? DIGIT_LETTER_SPACING_EM : 0;
    let fontSize = inkH / LATIN_CAP_EM;
    let metrics = measureInk(
      text,
      fontEn(DIGIT_WEIGHT, fontSize),
      spacingEm,
      fontSize
    );
    for (let i = 0; i < 4; i++) {
      const measured = metrics.inkAscent + metrics.inkDescent;
      if (measured <= 0) break;
      const k = inkH / measured;
      if (Math.abs(k - 1) < 0.002) break;
      fontSize *= k;
      metrics = measureInk(
        text,
        fontEn(DIGIT_WEIGHT, fontSize),
        spacingEm,
        fontSize
      );
    }
    const digitSpacing = spacingEm > 0 ? fontSize * spacingEm : 0;

    const computeBoxW = (contentW: number) =>
      isBlock
        ? Math.max(ROW_H, Math.ceil(contentW) + BLOCK_PAD * 2)
        : Math.max(1, Math.ceil(contentW)) + EDGE_PAD * 2;

    const y = ROW_H / 2 + (metrics.inkAscent - metrics.inkDescent) / 2;
    const sub = normalizeSvgLine(subText ?? "");
    const hasSub = subStyle !== "none" && sub.trim() !== "";

    if (!hasSub) {
      const boxW = computeBoxW(metrics.inkWidth);
      return {
        text,
        fontSize,
        letterSpacing: digitSpacing,
        boxW,
        x: inkShift(metrics, boxW, "center"),
        y,
        sub: null as null | {
          text: string;
          fontSize: number;
          weight: number;
          family: string;
          x: number;
          y: number;
        },
      };
    }

    let subFs: number;
    let subWeight: number;
    let subFamily: string;
    let subMetrics: ReturnType<typeof measureInk>;

    if (subStyle === "letter") {
      // 检票口字母（如 24B / 20A）：Arial 粗体，闭环反解墨迹高（0.75 × 数字墨迹高）
      const targetSubInkH = inkH * SUB_LETTER_RATIO;
      subWeight = DIGIT_WEIGHT;
      subFamily = fontFamilyEn;
      subFs = targetSubInkH / LATIN_CAP_EM;
      subMetrics = measureInk(sub, fontEn(subWeight, subFs), 0, subFs);
      for (let i = 0; i < 4; i++) {
        const measured = subMetrics.inkAscent + subMetrics.inkDescent;
        if (measured <= 0) break;
        const k = targetSubInkH / measured;
        if (Math.abs(k - 1) < 0.002) break;
        subFs *= k;
        subMetrics = measureInk(sub, fontEn(subWeight, subFs), 0, subFs);
      }
    } else if (subStyle === "custom") {
      // 自定义模式：直接使用用户指定的字号、间距与上下偏移
      subFs = customSubFs;
      subWeight = SUB_WEIGHT_TEXT;
      subFamily = fontFamilyZh;
      subMetrics = measureInk(sub, fontZh(subWeight, subFs), 0, subFs);
    } else {
      // 附小字预设（如 3（南））：思源黑体中黑，0.50 × 数字墨迹高
      subFs = Math.round(inkH * SUB_TEXT_RATIO);
      subWeight = SUB_WEIGHT_TEXT;
      subFamily = fontFamilyZh;
      subMetrics = measureInk(sub, fontZh(subWeight, subFs), 0, subFs);
    }

    const totalInkW = metrics.inkWidth + effectiveGap + subMetrics.inkWidth;
    const boxW = computeBoxW(totalInkW);
    const startL = (boxW - totalInkW) / 2;
    const digitBottomY = y + metrics.inkDescent;

    return {
      text,
      fontSize,
      letterSpacing: digitSpacing,
      boxW,
      x: startL + metrics.inkLeft,
      y,
      sub: {
        text: sub,
        fontSize: subFs,
        weight: subWeight,
        family: subFamily,
        x: startL + metrics.inkWidth + effectiveGap + subMetrics.inkLeft,
        y: digitBottomY - subMetrics.inkDescent - effectiveSubDy,
      },
    };
  }, [
    number,
    isBlock,
    inkH,
    subStyle,
    subText,
    customSubFs,
    effectiveGap,
    effectiveSubDy,
    fontsReady,
  ]);

  return (
    <BackgroundBox
      background={background}
      style={{
        height: ROW_H,
        width: layout?.boxW ?? EDGE_PAD * 2,
        display: "flex",
        alignItems: "center",
        color: fill,
      }}
    >
      {layout && (
        <svg
          style={{ width: layout.boxW, height: ROW_H, display: "block" }}
          viewBox={`0 0 ${layout.boxW} ${ROW_H}`}
        >
          <text
            x={layout.x}
            y={layout.y}
            fontSize={layout.fontSize}
            letterSpacing={layout.letterSpacing}
            fontWeight={weightCss(DIGIT_WEIGHT)}
            fontFamily={fontFamilyEn}
            fill={fill}
            xmlSpace="preserve"
          >
            {layout.text}
          </text>
          {layout.sub && (
            <text
              x={layout.sub.x}
              y={layout.sub.y}
              fontSize={layout.sub.fontSize}
              fontWeight={weightCss(layout.sub.weight)}
              fontFamily={layout.sub.family}
              fill={fill}
              xmlSpace="preserve"
            >
              {layout.sub.text}
            </text>
          )}
        </svg>
      )}
    </BackgroundBox>
  );
}

Digit.getEditorConfig = (t: (key: string) => string) => digitEditorConfig(t);

export default Digit;
