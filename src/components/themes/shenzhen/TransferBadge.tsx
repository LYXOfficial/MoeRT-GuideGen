import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Button, Input, Typography } from "@douyinfe/semi-ui";
import colors, { fontFamilyEn, fontFamilyZh } from "./define/colors";
import type { EditorConfig } from "../../../interfaces/editor";
import CustomColorPicker from "../../CustomColorPicker";
import {
  BackgroundBox,
  THEME_INDEX,
  backgroundFormItems,
  colorFormItem,
  numberFormItem,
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
 * 换乘小色块（方案 §3.4）。
 *
 * 线路色小圆角块，两行「N号线 / Line N」。几何〔实测·照片：岗头站线路图 4 号线徽章 71×36〕：
 *  - 宽高比 ≈ 2.0 → 宽 = 文字宽 + 2 × paddingX，且最小宽 = 2.0 × height；
 *  - 文字块高 = 0.72 × height（26 / 36）；
 *  - 两行字号〔推定〕：中文 ink ≈ 0.33 × height、英文 cap ≈ 0.25 × height（由 0.72H 两行均分推得，附录 C6 待验证）。
 *
 * ⚠️ 线路色字段叫 `codes[].color`，**绝不叫 background**（那个键会被落板配色覆盖成板色）。
 */

/** 最多 4 枚（方案 §3.4） */
const MAX_CODES = 4;
/** 最小宽 = 2.0 × height（实测 71/36 = 1.97、71/35 = 2.03） */
const MIN_WIDTH_RATIO = 2.0;
/** 文字块高 = 0.72 × height */
const TEXT_BLOCK_RATIO = 0.72;
/** 中文 ink ≈ 0.33 × height；中文 ink ≈ 0.88em */
const ZH_INK_RATIO = 0.33;
const ZH_INK_EM = 0.88;
/** 英文 cap ≈ 0.25 × height；拉丁 cap ≈ 0.716em */
const EN_CAP_RATIO = 0.25;
const EN_CAP_EM = 0.716;
/** 徽章之间的间隔：方案没给，用主题通用边距 EDGE_PAD〔推定〕 */
const BADGE_GAP = EDGE_PAD;
/** 导向牌字重 700（方案 §5.1） */
const BADGE_WEIGHT = 700;
/** 新增一枚时轮换用的线路色 */
const FALLBACK_LINE_COLORS = [
  colors.line1,
  colors.line2,
  colors.line3,
  colors.line4,
];

const SCOPE = "themes.shenzhen.components.TransferBadge.props";

export interface TransferCode {
  code: string;
  /** 线路色。**刻意不叫 background** */
  color: string;
}

export interface TransferBadgeProps {
  /** 卡片式增减，≤ 4 枚 */
  codes?: TransferCode[];
  /** 徽章高（= 64 × 0.375） */
  height?: number;
  /** 文字左右内边距 */
  paddingX?: number;
  /** 圆角 = radius × height（实测目视小圆角） */
  radius?: number;
  textColor?: string;
  background?: string;
}

export const transferBadgeDefaultProps: TransferBadgeProps = {
  codes: [{ code: "4", color: colors.line4 }],
  height: 24,
  paddingX: 4,
  radius: 0.12,
  textColor: colors.foreground,
  background: colors.transparent,
};

/** 卡片式编辑器：每张卡 = 线路号 + 线路色（照新加坡 LineCaplet / 成都 StationNumber 的做法） */
function CodesEditor({
  value = transferBadgeDefaultProps.codes,
  onChange,
}: {
  value?: TransferCode[];
  onChange?: (value: TransferCode[]) => void;
}) {
  const { t } = useTranslation();
  const codes = Array.isArray(value) ? value : [];

  const update = (index: number, patch: Partial<TransferCode>) => {
    onChange?.(codes.map((c, i) => (i === index ? { ...c, ...patch } : c)));
  };
  const add = () => {
    if (codes.length >= MAX_CODES) return;
    const next = codes.length;
    onChange?.([
      ...codes,
      {
        code: String(next + 1),
        color: FALLBACK_LINE_COLORS[next % FALLBACK_LINE_COLORS.length],
      },
    ]);
  };
  const remove = () => {
    onChange?.(codes.slice(0, -1));
  };

  return (
    <div className="space-y-3">
      {codes.map((c, index) => (
        <div
          // key 用索引：内容一变就换 key 会让输入框重挂载 → 打一个字就失焦
          key={index}
          className="border border-solid border-gray-300 p-3 rounded-sm space-y-2"
        >
          <div className="space-y-1">
            <Typography.Text size="small">
              {t("themes.shenzhen.common.transferBadge.code")}
            </Typography.Text>
            <Input
              size="small"
              value={c.code}
              onChange={v => update(index, { code: v })}
              placeholder="4"
            />
          </div>
          <div className="space-y-1">
            <Typography.Text size="small">
              {t("themes.shenzhen.common.transferBadge.color")}
            </Typography.Text>
            <CustomColorPicker
              currentTheme={THEME_INDEX}
              value={c.color || colors.line4}
              onChange={color => update(index, { color })}
            />
          </div>
        </div>
      ))}
      <div className="flex gap-2 items-center justify-center">
        <Button
          type="primary"
          size="small"
          onClick={add}
          disabled={codes.length >= MAX_CODES}
        >
          +
        </Button>
        {codes.length > 1 && (
          <Button type="danger" size="small" onClick={remove}>
            −
          </Button>
        )}
      </div>
    </div>
  );
}

export const transferBadgeEditorConfig = (
  _t: (key: string) => string
): EditorConfig => ({
  forms: [
    { key: "codes", label: `${SCOPE}.codes`, element: <CodesEditor /> },
    numberFormItem(SCOPE, "height", 12, 48, 1),
    numberFormItem(SCOPE, "paddingX", 0, 20, 0.5),
    numberFormItem(SCOPE, "radius", 0, 0.5, 0.01),
    colorFormItem(SCOPE, "textColor"),
    ...backgroundFormItems(SCOPE),
  ],
});

const clamp = (v: unknown, min: number, max: number, fb: number) => {
  const n = Number(v);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : fb));
};

function TransferBadge({
  codes = transferBadgeDefaultProps.codes,
  height = transferBadgeDefaultProps.height,
  paddingX = transferBadgeDefaultProps.paddingX,
  radius = transferBadgeDefaultProps.radius,
  textColor = transferBadgeDefaultProps.textColor,
  background = transferBadgeDefaultProps.background,
}: TransferBadgeProps) {
  const fontsReady = useFontsReady();
  const H = clamp(height, 12, 48, 24);
  const padX = clamp(paddingX, 0, 20, 4);
  const radiusRatio = clamp(radius, 0, 0.5, 0.12);
  const ink = textColor || colors.foreground;

  const list = useMemo(
    () =>
      (Array.isArray(codes) ? codes : [])
        .map(c => ({ code: String(c?.code ?? "").trim(), color: c?.color }))
        .filter(c => c.code !== ""),
    [codes]
  );

  const layout = useMemo(() => {
    const zhSize = (ZH_INK_RATIO * H) / ZH_INK_EM;
    const enSize = (EN_CAP_RATIO * H) / EN_CAP_EM;
    const lineGap =
      TEXT_BLOCK_RATIO * H - ZH_INK_RATIO * H - EN_CAP_RATIO * H;
    const blockTop = (H - TEXT_BLOCK_RATIO * H) / 2;

    let x = 0;
    const placed = list.map((c, i) => {
      const zhText = normalizeSvgLine(`${c.code}号线`);
      const enText = normalizeSvgLine(`Line ${c.code}`);
      const zhInk = measureInk(zhText, fontZh(BADGE_WEIGHT, zhSize));
      const enInk = measureInk(enText, fontEn(BADGE_WEIGHT, enSize));
      const textW = Math.max(zhInk.inkWidth, enInk.inkWidth);
      const width = Math.max(MIN_WIDTH_RATIO * H, textW + padX * 2);
      const left = x;
      x += width + (i < list.length - 1 ? BADGE_GAP : 0);
      const zhBaseline = blockTop + zhInk.inkAscent;
      const enBaseline =
        zhBaseline + zhInk.inkDescent + lineGap + enInk.inkAscent;
      return {
        key: `${c.code}-${i}`,
        color: c.color || colors.line4,
        left,
        width,
        zhText,
        enText,
        zhX: left + (width - zhInk.inkWidth) / 2 + zhInk.inkLeft,
        enX: left + (width - enInk.inkWidth) / 2 + enInk.inkLeft,
        zhBaseline,
        enBaseline,
      };
    });

    return { placed, totalW: placed.length ? x : 0, zhSize, enSize };
  }, [list, H, padX, fontsReady]);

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
        style={{ width: layout.totalW, height: H, display: "block" }}
        viewBox={`0 0 ${layout.totalW} ${H}`}
      >
        {layout.placed.map(item => (
          <g key={item.key}>
            <rect
              x={item.left}
              y={0}
              width={item.width}
              height={H}
              rx={radiusRatio * H}
              fill={item.color}
            />
            <text
              x={item.zhX}
              y={item.zhBaseline}
              fontSize={layout.zhSize}
              fontWeight={BADGE_WEIGHT}
              fontFamily={fontFamilyZh}
              fill={ink}
              xmlSpace="preserve"
            >
              {item.zhText}
            </text>
            <text
              x={item.enX}
              y={item.enBaseline}
              fontSize={layout.enSize}
              fontWeight={BADGE_WEIGHT}
              fontFamily={fontFamilyEn}
              fill={ink}
              xmlSpace="preserve"
            >
              {item.enText}
            </text>
          </g>
        ))}
      </svg>
    </BackgroundBox>
  );
}

TransferBadge.getEditorConfig = (t: (key: string) => string) =>
  transferBadgeEditorConfig(t);

export default TransferBadge;
