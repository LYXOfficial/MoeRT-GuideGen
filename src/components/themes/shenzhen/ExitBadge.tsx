import { Switch } from "@douyinfe/semi-ui";
import colors from "./define/colors";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  numberFormItem,
} from "./Background";
import {
  EXIT_CHAR_INK,
  ExitPictogram,
  type ExitCharPart,
} from "./icons/exit-pictogram";
import { EDGE_PAD, ROW_H } from "./define/layout";

/**
 * 出口牌（方案 §3.5）：GB 绿方块「出 EXIT」。
 *
 * 几何（S = size，默认 44 = 与 `Icon` 默认边长一致）〔实测·照片：荔湾门 A 口，绿块 82×82〕：
 *  - 绿块是正方形、边长恒为 size；**描边开关开**（默认）时圆角 0.09 S（LCD 实测圆角 ≈ 7.8 / 81 = 0.096），
 *    白色描边 0.024 S 画在**绿块外侧**（组件占位 = S + 2×stroke，不裁边、绿块与图标同大）；
 *    **关掉描边则同时变直角**（用户 2026-12-06 要求）。
 *  - 「出 + EXIT」整体墨迹高 0.80 S（原 0.71，按用户要求放大一档，内部几何不变、整体等比放大）。
 *  - 出口字母已拆成独立组件 `ExitLetter`（不再画在牌面右侧）。
 *
 * 「出 + EXIT」是**官方矢量整体**（icons/exit-char-real.tsx，从北京 visys.pdf 第 3 页
 * 提取的真实图符），不是 GB/T 10001 的奔跑小人，也不是 SVG 文字。
 * showPictogram / showText 只决定画整体还是画其中一半（同一缩放，按墨迹裁切并垂直居中）。
 *
 * ⚠️ 绿块底色字段叫 `fill`，**绝不叫 background**（那个键会被落板配色覆盖成板色）。
 */

/** 白色外描边 = 0.024 S（实测 2px / 82） */
const INNER_STROKE_RATIO = 0.024;
/** 绿块圆角 = 0.09 S（LCD 实测 ≈ 7.8 / 81 = 0.096；取整到官方线路标的 12/133） */
const PLATE_RADIUS_RATIO = 0.09;
/** 「出 + EXIT」整体墨迹高 = 0.80 S（用户要求比 0.71 大一档） */
const GLYPH_BLOCK_RATIO = 0.8;

const SCOPE = "themes.shenzhen.components.ExitBadge.props";

export interface ExitBadgeProps {
  /** 绿块边长（默认 44 = `Icon` 默认边长；与图标并排同大） */
  size?: number;
  /** 「出」图形（官方矢量的第 1 条 path） */
  showPictogram?: boolean;
  /** 「EXIT」（官方矢量的后 4 条 path） */
  showText?: boolean;
  /** 已固定为官方矢量「EXIT」，不再绘制；字段保留只为兼容老存档 */
  textEn?: string;
  /** 白色外描边 + 圆角（关闭 = 无描边且直角） */
  showBorder?: boolean;
  /** 绿块底色。**刻意不叫 background** */
  fill?: string;
  textColor?: string;
  background?: string;
}

export const exitBadgeDefaultProps: ExitBadgeProps = {
  size: 44,
  showPictogram: true,
  showText: true,
  textEn: "EXIT",
  showBorder: true,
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
    {
      key: "showBorder",
      label: `${SCOPE}.showBorder`,
      element: <Switch size="small" />,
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
  showBorder = exitBadgeDefaultProps.showBorder,
  fill = exitBadgeDefaultProps.fill,
  textColor = exitBadgeDefaultProps.textColor,
  background = exitBadgeDefaultProps.background,
}: ExitBadgeProps) {
  const S = clamp(size, 16, 64, 44);
  const block = fill || colors.exitGreen;
  const ink = textColor || colors.foreground;

  // 官方矢量：整体 / 只「出」/ 只 EXIT；都关就只剩内描边
  const part: ExitCharPart | null =
    showPictogram && showText
      ? "all"
      : showPictogram
        ? "char"
        : showText
          ? "text"
          : null;
  // 三段共用同一缩放：整体高 0.71 S ↔ 墨迹 15.95，宽按 viewBox 宽高比
  const glyphW = GLYPH_BLOCK_RATIO * S * (EXIT_CHAR_INK.all.w / EXIT_CHAR_INK.all.h);
  const glyphH = part
    ? glyphW * (EXIT_CHAR_INK[part].h / EXIT_CHAR_INK[part].w)
    : 0;
  const glyphX = (S - glyphW) / 2;
  const glyphY = (S - glyphH) / 2;

  // 关掉描边 → 同时去掉圆角（用户要求）
  const stroke = showBorder ? INNER_STROKE_RATIO * S : 0;
  const radius = showBorder ? PLATE_RADIUS_RATIO * S : 0;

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
      {/* 绿块 44×44，与 Icon 的外框同大；描边用 inset boxShadow（和 Icon 同一套画法，
          不会像 SVG stroke 那样在边缘被半像素裁掉）。关闭描边 → 无描边 + 直角。 */}
      <div
        style={{
          position: "relative",
          width: S,
          height: S,
          backgroundColor: block,
          borderRadius: radius,
          boxShadow: stroke > 0 ? `inset 0 0 0 ${stroke}px ${ink}` : undefined,
        }}
      >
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
          {part && (
            <ExitPictogram
              part={part}
              color={ink}
              x={glyphX}
              y={glyphY}
              width={glyphW}
              height={glyphH}
            />
          )}
        </svg>
      </div>
    </BackgroundBox>
  );
}

ExitBadge.getEditorConfig = (t: (key: string) => string) =>
  exitBadgeEditorConfig(t);

export default ExitBadge;
