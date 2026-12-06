import { useMemo } from "react";
import colors from "./define/colors";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  digitFormItem,
  numberFormItem,
} from "./Background";
import { EDGE_PAD, ROW_H } from "./define/layout";
import {
  BIG_BASE,
  BIG_DIGITS,
  BIG_GAP,
  DIGIT_CENTER_Y,
  LINE_WORD,
  LINE_WORD_RIGHT,
  LINE_WORD_SHIFT_TWO,
  OFFICIAL_LAYOUT,
  PLATE_D,
  PLATE_RADIUS,
  SLOT_LEFT,
  SLOT_RIGHT,
  SMALL_DIGITS,
  SMALL_GAP,
  SMALL_GAP_AFTER_WORD,
  SMALL_GAP_AFTER_WORD_TWO,
  VIEW_H,
  VIEW_W,
  ZH_WORD,
} from "./icons/line-badge-glyphs";

/**
 * 线路标（官方三段式「大数字 + 号线 + Line N」）。
 *
 * **整块牌面都是官方矢量**：牌面圆角矩形、「号线」、"Line" 四个字、0–9 大小两套数字，
 * 全部来自 Wikimedia Commons 上的官方线路标 SVG（见 icons/line-badge-glyphs.ts，
 * 由 docs/shenzhen/raw/scripts/gen_badge_glyphs.py 生成）。**不用任何字体**，
 * 所以不存在「字体度量算错 / 合成粗体 / 字号偏大」这类问题。
 *
 * 版式规则（官方 13 个文件实测，脚本里逐条断言）：
 *  - 牌面 253.3 × 133、圆角 12；「号线」与 "Line" 在所有官方文件里几何一致；
 *  - 大数字按槽位 12.5–117 等比缩放（10/14 → 0.908、20 → 0.765、11 不缩），
 *    并整体垂直居中于 y = 66.5；能对上的号码直接用官方实测的左缘 / 宽度；
 *  - 两位数字时 "Line" 字组整体左移 10.9。
 *
 * 未知号码（官方 1–11 / 14 / 20 之外）没有官方 SVG，走槽位分支：
 *  - 大数字等比缩放填满槽位 12.5–117、垂直居中于 66.5；
 *  - 「Line N」右缘不得越过官方上限（13 个官方文件里最远 243.4）—— 先压间隔（官方最小 8.3 / 2.7），
 *    仍不够再把数字绕基线等比缩小。「Line」字组本身不动（两位数字时左缘 121.4 已贴着槽位右缘 117）。
 *
 * ⚠️ 线路色字段叫 `color`，**绝不叫 `background`**（那个键会被落板配色覆盖成板色）。
 * ⚠️ 白描边画在牌面**外侧**（实拍是白边包住色底），宽度写死 `BORDER_WIDTH = 1.2`，
 *    所以组件占位 = 牌面 + 2 × 1.2。
 */

/** 组件默认牌面高（= 64 × 0.5625；实测吊顶牌徽章内高 0.553 牌面高） */
const DEFAULT_SIZE = 36;
/** 白描边宽度（= S × 0.034，实测 1.2px @ 36）—— 写死，不开放调节 */
const BORDER_WIDTH = 1.2;

const SCOPE = "themes.shenzhen.components.LineBadge.props";

/**
 * 「Line N」小数字右缘的官方上限（13 个官方文件里最远的是 14 号线 243.4）。
 * 未知号码不得越过它 —— 再往右就顶进牌面右下圆角了。
 */
const SMALL_RIGHT_MAX = Object.entries(OFFICIAL_LAYOUT).reduce((max, [num, lay]) => {
  const g = SMALL_DIGITS[num[num.length - 1]];
  const last = lay.smallX[lay.smallX.length - 1];
  if (!g || !Number.isFinite(last)) return max;
  return Math.max(max, last + (g.x1 - g.x0));
}, 0);
/** 官方文件里出现过的最小间隔（20 号线：字组→数字 8.3、数字之间 2.7） */
const SMALL_GAP_WORD_MIN = 8.3;
const SMALL_GAP_MIN = 2.7;

export interface LineBadgeProps {
  /** 线路号（1–2 位纯数字） */
  number?: string;
  /** 牌面高（px） */
  size?: number;
  /** 描边色（宽度写死 1.2） */
  borderColor?: string;
  /** 线路色。**刻意不叫 background** */
  color?: string;
  /** 文字颜色：手选，不自动反色（14/20 官方矢量也是白字） */
  textColor?: string;
  /** 组件底板（transparent 体系） */
  background?: string;
}

export const lineBadgeDefaultProps: LineBadgeProps = {
  number: "8",
  size: DEFAULT_SIZE,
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
  _t: (key: string) => string
): EditorConfig => ({
  forms: [
    digitFormItem(SCOPE, "number", 2),
    numberFormItem(SCOPE, "size", 16, 64, 1),
    colorFormItem(SCOPE, "borderColor"),
    colorFormItem(SCOPE, "color"),
    colorFormItem(SCOPE, "textColor"),
    ...backgroundFormItems(SCOPE),
  ],
});

interface PlacedGlyph {
  d: string;
  /** translate + scale，直接喂给 SVG transform */
  transform: string;
}

const num = (v: number) => Number(v.toFixed(4));

function LineBadge({
  number = lineBadgeDefaultProps.number,
  size = lineBadgeDefaultProps.size,
  borderColor = lineBadgeDefaultProps.borderColor,
  color = lineBadgeDefaultProps.color,
  textColor = lineBadgeDefaultProps.textColor,
  background = lineBadgeDefaultProps.background,
}: LineBadgeProps) {
  const border = BORDER_WIDTH;
  // 白描边画在牌面**外侧**，组件占位 = S + 2×border，超过 64px 行高会被 overflow 裁掉
  // （例：size=64 + border 1.2 → 66.4px）。所以牌面高按行高反推上限，别只顾着 size。
  const maxS = Math.max(16, ROW_H - 2 * border);
  const S = clamp(size, 16, maxS, DEFAULT_SIZE);
  const plateColor = color || colors.line8;
  const ink = textColor || colors.foreground;
  const stroke = borderColor || colors.foreground;
  // 只认数字，最多两位（官方牌面最多两位）
  const digits = String(number ?? "")
    .replace(/\D/g, "")
    .slice(0, 2);

  const layout = useMemo(() => {
    const official = OFFICIAL_LAYOUT[digits];
    const two = digits.length === 2;
    const wordShift = two ? LINE_WORD_SHIFT_TWO : 0;

    // ===== 大数字：先按满尺寸排好（未知号码用），官方号码则逐个映射到官方墨迹框 =====
    let cursor = 0;
    let inkTop = Number.POSITIVE_INFINITY;
    let inkBottom = Number.NEGATIVE_INFINITY;
    const full = Array.from(digits).map(ch => {
      const g = BIG_DIGITS[ch];
      const k = g.k;
      const left = cursor;
      const width = (g.x1 - g.x0) * k;
      const top = BIG_BASE + k * (g.y0 - g.base);
      const bottom = BIG_BASE + k * (g.y1 - g.base);
      cursor += width + BIG_GAP;
      inkTop = Math.min(inkTop, top);
      inkBottom = Math.max(inkBottom, bottom);
      return { g, k, left, width, top };
    });
    const groupW = digits ? cursor - BIG_GAP : 0;
    const slotW = SLOT_RIGHT - SLOT_LEFT;

    let bigItems: PlacedGlyph[];
    if (official) {
      // 官方实测：每个数字的墨迹框都照抄（含官方自己的缩放与手工位置）
      bigItems = full.map((f, i) => {
        const [ox0, ox1, oy0] = official.digits[i];
        const s = (ox1 - ox0) / f.width;
        return {
          d: f.g.d,
          transform: `translate(${num(ox0 - s * f.k * f.g.x0)} ${num(
            oy0 - s * f.k * f.g.y0
          )}) scale(${num(s * f.k)})`,
        } satisfies PlacedGlyph;
      });
    } else {
      // 未知号码：整体按槽位等比缩放，垂直居中（官方两位数字徽章就是这个规律）
      const K = groupW > slotW ? slotW / groupW : 1;
      const X = groupW > slotW ? SLOT_LEFT : SLOT_LEFT + (slotW - groupW) / 2;
      const Y = DIGIT_CENTER_Y - (K * (inkTop + inkBottom)) / 2;
      // ⚠️ 纵向必须减去「缩放后的字形自身 y0」：path 是绝对坐标，scale 之后 y0 会被再加一次，
      //    只写 Y + K*f.top 会让整组数字下沉 K*k*y0（≈17 单位，贴到牌底）。
      bigItems = full.map(f => ({
        d: f.g.d,
        transform: `translate(${num(X + K * (f.left - f.k * f.g.x0))} ${num(
          Y + K * (f.top - f.k * f.g.y0)
        )}) scale(${num(K * f.k)})`,
      }));
    }

    // ===== 小数字（"Line N" 里的 N）=====
    const wordRight = LINE_WORD_RIGHT + wordShift;
    const smallGlyphs = Array.from(digits).map(ch => SMALL_DIGITS[ch]);
    let wordGap = two ? SMALL_GAP_AFTER_WORD_TWO : SMALL_GAP_AFTER_WORD;
    let innerGap = SMALL_GAP;
    let smallScale = 1;
    if (!official && smallGlyphs.length > 0) {
      // 未知号码：宽数字（44 / 99 / 29 …）按默认间隔会越过官方右缘上限。
      // 先在默认间隔与官方最小间隔之间线性压缩；压到最小仍不够，再把数字绕基线等比缩小。
      // 「Line」字组本身不动 —— 两位数字时它的左缘 121.4 已经贴着槽位右缘 117。
      const widths = smallGlyphs.reduce((sum, g) => sum + (g.x1 - g.x0), 0);
      const gaps = smallGlyphs.length - 1;
      const avail = SMALL_RIGHT_MAX - wordRight;
      const need = wordGap + widths + innerGap * gaps;
      const minNeed = SMALL_GAP_WORD_MIN + widths + SMALL_GAP_MIN * gaps;
      if (need > avail) {
        if (minNeed <= avail) {
          const t = (need - avail) / (need - minNeed);
          wordGap += (SMALL_GAP_WORD_MIN - wordGap) * t;
          innerGap += (SMALL_GAP_MIN - innerGap) * t;
        } else {
          wordGap = SMALL_GAP_WORD_MIN;
          innerGap = SMALL_GAP_MIN;
          smallScale = (avail - wordGap - innerGap * gaps) / widths;
        }
      }
    }
    let nextX = wordRight + wordGap;
    const smallItems = smallGlyphs.map((g, i) => {
      const x = official?.smallX[i] ?? nextX;
      nextX = x + (g.x1 - g.x0) * smallScale + innerGap;
      return {
        d: g.d,
        transform:
          smallScale === 1
            ? `translate(${num(x - g.x0)} 0)`
            : `translate(${num(x - smallScale * g.x0)} ${num(
                g.base * (1 - smallScale)
              )}) scale(${num(smallScale)})`,
      } satisfies PlacedGlyph;
    });

    return { bigItems, smallItems, wordShift };
  }, [digits]);

  // 描边宽度换算到 SVG 用户单位（牌面高 = 133 单位）
  const b = (border * VIEW_H) / S;
  const svgW = VIEW_W + b * 2;
  const svgH = VIEW_H + b * 2;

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
        style={{
          width: (svgW * S) / VIEW_H,
          height: (svgH * S) / VIEW_H,
          display: "block",
        }}
        viewBox={`${-b} ${-b} ${svgW} ${svgH}`}
      >
        {/* 白描边画在牌面外侧：先铺一圈放大的描边色，再盖官方牌面 */}
        {b > 0 && (
          <rect
            x={-b}
            y={-b}
            width={svgW}
            height={svgH}
            rx={PLATE_RADIUS + b}
            fill={stroke}
          />
        )}
        <path d={PLATE_D} fill={plateColor} />
        {digits !== "" && (
          <g fill={ink}>
            {ZH_WORD.map((d, i) => (
              <path key={`zh-${i}`} d={d} />
            ))}
            <g transform={`translate(${layout.wordShift} 0)`}>
              {LINE_WORD.map((d, i) => (
                <path key={`line-${i}`} d={d} />
              ))}
            </g>
            {layout.smallItems.map((item, i) => (
              <path key={`small-${i}`} d={item.d} transform={item.transform} />
            ))}
            {layout.bigItems.map((item, i) => (
              <path key={`big-${i}`} d={item.d} transform={item.transform} />
            ))}
          </g>
        )}
      </svg>
    </BackgroundBox>
  );
}

LineBadge.getEditorConfig = (t: (key: string) => string) =>
  lineBadgeEditorConfig(t);

export default LineBadge;
