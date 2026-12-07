import colors from "./define/colors";
import MetroLogoGlyph, { METRO_LOGO_ASPECT } from "./icons/logo-real";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  numberFormItem,
} from "./Background";
import { EDGE_PAD, ROW_H } from "./define/layout";

/**
 * 深圳地铁标志（无底版 —— 出入口牌上「出口字母 A」左边那个白色标志）。
 *
 * 图形是**官方矢量**（icons/logo-real.tsx，由官方 VI 原图描出，勿手改坐标）。
 * 实体出入口牌上是「白色标志 + 出口字母」并排，标志高度与字母 cap 高相当，
 * 所以默认 size 40（同 ExitLetter 的默认 cap 高）。
 *
 * 颜色走 `foreground`（不是 `fill`）：全局「默认前景色」在落板那一刻会写进这个字段，
 * 之后改板色不回头覆盖已上板组件（AGENTS.md 底板配色铁律 ④）。
 * transparent 体系：板色永不进组件。
 */
const SCOPE = "themes.shenzhen.components.OperatorLogo.props";

const SIZE_MIN = 16;
const SIZE_MAX = 64;
/** 默认图形高 40（= 出口字母默认 cap 高） */
const DEFAULT_SIZE = 40;

export interface OperatorLogoProps {
  /** 图形高度（px）；宽度按官方宽高比自动算 */
  size?: number;
  /** 图形颜色（落板时取全局前景色） */
  foreground?: string;
  /** 组件底板（transparent 体系） */
  background?: string;
}

export const operatorLogoDefaultProps: OperatorLogoProps = {
  size: DEFAULT_SIZE,
  foreground: colors.foreground,
  background: colors.transparent,
};

export const operatorLogoEditorConfig = (
  _t: (key: string) => string
): EditorConfig => ({
  forms: [
    numberFormItem(SCOPE, "size", SIZE_MIN, SIZE_MAX, 1),
    colorFormItem(SCOPE, "foreground"),
    ...backgroundFormItems(SCOPE),
  ],
});

function OperatorLogo({
  size = operatorLogoDefaultProps.size,
  foreground = operatorLogoDefaultProps.foreground,
  background = operatorLogoDefaultProps.background,
}: OperatorLogoProps) {
  const h = Math.max(
    SIZE_MIN,
    Math.min(SIZE_MAX, Number(size) || DEFAULT_SIZE)
  );
  const w = h * METRO_LOGO_ASPECT;
  const ink = foreground || colors.foreground;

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
      <div style={{ width: w, height: h, color: ink }}>
        <MetroLogoGlyph color="currentColor" />
      </div>
    </BackgroundBox>
  );
}

OperatorLogo.getEditorConfig = (t: (key: string) => string) =>
  operatorLogoEditorConfig(t);

export default OperatorLogo;
