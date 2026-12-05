import { useMemo } from "react";
import { Select } from "@douyinfe/semi-ui";
import colors, { fontFamilyEn, fontFamilyZh } from "./define/colors";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  digitFormItem,
  numberFormItem,
  textFormItem,
} from "./Background";
import {
  fontEn,
  fontZh,
  measureInk,
  normalizeSvgLine,
  useFontsReady,
} from "./define/text";
import { EDGE_PAD, ROW_H } from "./define/layout";

/**
 * 线路标（方案 §3.1）。
 *
 * `badge` = 官方三段式「大数字 + 号线 + Line N」，牌面**定尺寸**（253.3×133，五个官方 SVG 一致）；
 * `band` = 单行色带「N号线 Line N」（车厢屏 / 票价板）。
 *
 * ⚠️ 线路色字段叫 `color`，**绝不叫 `background`**（那个键会被落板配色覆盖成板色）。
 * ⚠️ 白描边画在牌面**外侧**（实拍是白边包住橙底），所以组件占位 = 牌面 + 2 × borderWidth。
 */

/** 牌面宽高比（官方 SVG viewBox 253.3 × 133） */
const PLATE_ASPECT = 1.9045;
/** 圆角 r = 0.0902 S（12 / 133） */
const RADIUS_RATIO = 0.0902;

/** 数字 ink 高 = 0.712 S；拉丁 cap ≈ 0.716em → 字号 = 0.994 S */
const NUM_INK_RATIO = 0.712;
const NUM_CAP_EM = 0.716;
/** 数字基线 y = 0.856 S（113.8 / 133） */
const NUM_BASELINE_RATIO = 0.856;
/** 数字槽位 x = 0.049 W – 0.462 W（12.5 – 117 / 253.3） */
const NUM_SLOT_LEFT = 0.049;
const NUM_SLOT_RIGHT = 0.462;

/** 「号线」ink box：x 0.486–0.901 W、y 0.161–0.543 S；ink 高 0.382 S */
const ZH_BOX_LEFT = 0.486;
const ZH_BOX_TOP = 0.161;
const ZH_INK_RATIO = 0.382;
/** 中文 ink ≈ 0.88em */
const ZH_INK_EM = 0.88;

/** 「Line N」cap 高 0.222 S、基线 0.856 S、水平中心 0.705 W */
const EN_CAP_RATIO = 0.222;
const EN_CAP_EM = 0.716;
const EN_BASELINE_RATIO = 0.856;
const EN_CENTER_RATIO = 0.705;

/** `band` 变体：宽 = 文字宽 + 2 × paddingX；中文 0.5 S、英文 0.36 S */
const BAND_PADDING_X = 8;
const BAND_ZH_RATIO = 0.5;
const BAND_EN_RATIO = 0.36;

/** 导向牌字重 700（方案 §5.1） */
const BADGE_WEIGHT = 700;

const SCOPE = "themes.shenzhen.components.LineBadge.props";

export interface LineBadgeProps {
  /** badge = 官方三段式；band = 单行色带 */
  variant?: "badge" | "band";
  /** 线路号（1–2 位；band 变体忽略） */
  number?: string;
  /** badge：固定「号线」；band：整串「16号线」 */
  textZh?: string;
  /** badge：「Line N」；band：「Line16」（现场无空格） */
  textEn?: string;
  /** 牌面高（= 64 × 0.5625） */
  size?: number;
  /** 白描边（= S × 0.034），0 = 关（官方 SVG 无描边） */
  borderWidth?: number;
  /** 描边色 */
  borderColor?: string;
  /** 线路色。**刻意不叫 background** */
  color?: string;
  /** 文字颜色：手选，不自动反色（14/20 官方矢量 = 白字） */
  textColor?: string;
  /** 组件底板（transparent 体系） */
  background?: string;
}

export const lineBadgeDefaultProps: LineBadgeProps = {
  variant: "badge",
  number: "8",
  textZh: "号线",
  textEn: "Line 8",
  size: 36,
  borderWidth: 1.2,
  borderColor: colors.foreground,
  color: colors.line8,
  textColor: colors.foreground,
  background: colors.transparent,
};

const clamp = (v: unknown, min: number, max: number, fb: number) => {
  const n = Number(v);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : fb));
};

export const lineBadgeEditorConfig = (
  t: (key: string) => string
): EditorConfig => ({
  forms: [
    {
      key: "variant",
      label: `${SCOPE}.variant.displayName`,
      element: (
        <Select>
          <Select.Option value="badge">
            {t(`${SCOPE}.variant.badge`)}
          </Select.Option>
          <Select.Option value="band">
            {t(`${SCOPE}.variant.band`)}
          </Select.Option>
        </Select>
      ),
    },
    digitFormItem(SCOPE, "number", 2),
    textFormItem(SCOPE, "textZh"),
    textFormItem(SCOPE, "textEn"),
    numberFormItem(SCOPE, "size", 16, 64, 1),
    numberFormItem(SCOPE, "borderWidth", 0, 6, 0.1),
    colorFormItem(SCOPE, "borderColor"),
    colorFormItem(SCOPE, "color"),
    colorFormItem(SCOPE, "textColor"),
    ...backgroundFormItems(SCOPE),
  ],
});

interface BadgeText {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  family: string;
}

function LineBadge({
  variant = lineBadgeDefaultProps.variant,
  number = lineBadgeDefaultProps.number,
  textZh = lineBadgeDefaultProps.textZh,
  textEn = lineBadgeDefaultProps.textEn,
  size = lineBadgeDefaultProps.size,
  borderWidth = lineBadgeDefaultProps.borderWidth,
  borderColor = lineBadgeDefaultProps.borderColor,
  color = lineBadgeDefaultProps.color,
  textColor = lineBadgeDefaultProps.textColor,
  background = lineBadgeDefaultProps.background,
}: LineBadgeProps) {
  const fontsReady = useFontsReady();
  const S = clamp(size, 16, 64, 36);
  const border = Math.max(0, Number(borderWidth) || 0);
  const plateColor = color || colors.line8;
  const ink = textColor || colors.foreground;
  const stroke = borderColor || colors.foreground;
  const isBand = variant === "band";
  const numText = normalizeSvgLine(number).trim();
  const zhText = normalizeSvgLine(textZh);
  const enText = normalizeSvgLine(textEn);
  const radius = RADIUS_RATIO * S;

  const layout = useMemo(() => {
    const texts: BadgeText[] = [];

    if (isBand) {
      // ===== 单行色带：N号线 Line N =====
      const zhSize = BAND_ZH_RATIO * S;
      const enSize = BAND_EN_RATIO * S;
      const zhInk = measureInk(zhText, fontZh(BADGE_WEIGHT, zhSize));
      const enInk = measureInk(enText, fontEn(BADGE_WEIGHT, enSize));
      const hasZh = zhText.trim() !== "";
      const hasEn = enText.trim() !== "";
      // 中英之间的间隔用主题通用边距 EDGE_PAD（方案 §3.0），不另造比例
      const gap = hasZh && hasEn ? EDGE_PAD : 0;
      const contentW = zhInk.inkWidth + gap + enInk.inkWidth;
      const plateW = contentW + BAND_PADDING_X * 2;
      // 单行：按较高的那一行（中文）墨迹垂直居中
      const ref = hasZh ? zhInk : enInk;
      const baseline = S / 2 + (ref.inkAscent - ref.inkDescent) / 2;
      if (hasZh)
        texts.push({
          text: zhText,
          x: BAND_PADDING_X + zhInk.inkLeft,
          y: baseline,
          fontSize: zhSize,
          family: fontFamilyZh,
        });
      if (hasEn)
        texts.push({
          text: enText,
          x: BAND_PADDING_X + zhInk.inkWidth + gap + enInk.inkLeft,
          y: baseline,
          fontSize: enSize,
          family: fontFamilyEn,
        });
      return { plateW, texts };
    }

    // ===== 官方三段式 =====
    const W = S * PLATE_ASPECT;

    if (numText !== "") {
      const numSize = (NUM_INK_RATIO * S) / NUM_CAP_EM;
      const numInk0 = measureInk(numText, fontEn(BADGE_WEIGHT, numSize));
      const slotW = (NUM_SLOT_RIGHT - NUM_SLOT_LEFT) * W;
      // 数字组在槽位内水平居中；ink 宽 > 槽位宽则等比缩小（官方 14 号线即缩到 0.908 倍）
      const k =
        numInk0.inkWidth > slotW && numInk0.inkWidth > 0
          ? slotW / numInk0.inkWidth
          : 1;
      const scaledSize = numSize * k;
      const numInk =
        k === 1 ? numInk0 : measureInk(numText, fontEn(BADGE_WEIGHT, scaledSize));
      const slotCenterX = ((NUM_SLOT_LEFT + NUM_SLOT_RIGHT) / 2) * W;
      // 缩放绕 ink 中心（官方 14 号线：ink 24.0–110.0，中心与未缩放一致）
      const base0 = NUM_BASELINE_RATIO * S;
      const inkCenterY = base0 - numInk0.inkAscent / 2;
      texts.push({
        text: numText,
        x: slotCenterX - numInk.inkWidth / 2 + numInk.inkLeft,
        y: inkCenterY + numInk.inkAscent / 2,
        fontSize: scaledSize,
        family: fontFamilyEn,
      });
    }

    if (zhText.trim() !== "") {
      const zhSize = (ZH_INK_RATIO * S) / ZH_INK_EM;
      const zhInk = measureInk(zhText, fontZh(BADGE_WEIGHT, zhSize));
      texts.push({
        text: zhText,
        x: ZH_BOX_LEFT * W + zhInk.inkLeft,
        y: ZH_BOX_TOP * S + zhInk.inkAscent,
        fontSize: zhSize,
        family: fontFamilyZh,
      });
    }

    if (enText.trim() !== "") {
      const enSize = (EN_CAP_RATIO * S) / EN_CAP_EM;
      const enInk = measureInk(enText, fontEn(BADGE_WEIGHT, enSize));
      texts.push({
        text: enText,
        x: EN_CENTER_RATIO * W - (enInk.inkRight - enInk.inkLeft) / 2,
        y: EN_BASELINE_RATIO * S,
        fontSize: enSize,
        family: fontFamilyEn,
      });
    }

    return { plateW: W, texts };
  }, [isBand, numText, zhText, enText, S, fontsReady]);

  const svgW = layout.plateW + border * 2;
  const svgH = S + border * 2;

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
      {/* 尺寸走内联 style：Tailwind preflight 的 height:auto 会盖掉属性 */}
      <svg
        style={{ width: svgW, height: svgH, display: "block" }}
        viewBox={`0 0 ${svgW} ${svgH}`}
      >
        {/* 白描边画在牌面外侧：先铺一圈放大的描边色，再盖牌面 */}
        {border > 0 && (
          <rect
            x={0}
            y={0}
            width={svgW}
            height={svgH}
            rx={radius + border}
            fill={stroke}
          />
        )}
        <rect
          x={border}
          y={border}
          width={layout.plateW}
          height={S}
          rx={radius}
          fill={plateColor}
        />
        {layout.texts.map((item, index) => (
          <text
            key={`${item.family}-${index}`}
            x={border + item.x}
            y={border + item.y}
            fontSize={item.fontSize}
            fontWeight={BADGE_WEIGHT}
            fontFamily={item.family}
            fill={ink}
            xmlSpace="preserve"
          >
            {item.text}
          </text>
        ))}
      </svg>
    </BackgroundBox>
  );
}

LineBadge.getEditorConfig = (t: (key: string) => string) =>
  lineBadgeEditorConfig(t);

export default LineBadge;
