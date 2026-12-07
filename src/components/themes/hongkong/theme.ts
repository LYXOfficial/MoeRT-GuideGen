import "./fonts/mtrsung.css";
import "./fonts/notoserif.css";

// 模块加载即发起字体请求：组件首次渲染前字体已在下载，
// 把「字体未就绪」窗口压缩到最小（估宽仅剩网络极慢时的兜底）。
if (typeof document !== "undefined") {
  document.fonts?.load('16px "MTR Sung"').catch(() => {});
  document.fonts?.load('16px "Noto Serif"').catch(() => {});
}

import Line, { lineDefaultProps } from "./Line.tsx";
import Arrow, { arrowDefaultProps } from "./Arrow.tsx";
import Icon, { iconDefaultProps } from "./Icon.tsx";
import Spacing, { spacingDefaultProps } from "./Spacing.tsx";
import Text, { textDefaultProps } from "./Text.tsx";
import SpecLine, { specLineDefaultProps } from "./SpecLine.tsx";
import Blank, { blankDefaultProps } from "./Blank.tsx";
import Exit, { exitDefaultProps } from "./Exit.tsx";
import Platform, { platformDefaultProps } from "./Platform.tsx";
import StationName, { stationNameDefaultProps } from "./StationName.tsx";

import colors from "./define/colors.ts";
import type Theme from "../../../interfaces/theme.ts";

const theme: Theme = {
  colors: {
    defaultBackground: colors.background,
    defaultForeground: colors.foreground,
    defaultBorder: colors.border,
    colors,
  },
  fontFamily: "'MTR Sung', 'Noto Serif TC', 'Noto Serif SC', serif, sans-serif",
  // 香港港铁：全宽 1px 细分隔线，无额外行距
  dividerDefaults: {
    thickness: 1,
    insetX: 0,
    gapWithDivider: 0,
    gapWithoutDivider: 0,
    color: colors.border,
  },
  components: [
    {
      displayName: "themes.hongkong.components.Line",
      component: Line,
      defaultProps: lineDefaultProps,
    },
    {
      displayName: "themes.hongkong.components.Arrow",
      component: Arrow,
      defaultProps: arrowDefaultProps,
    },
    {
      displayName: "themes.hongkong.components.Icon",
      component: Icon,
      defaultProps: iconDefaultProps,
    },
    {
      displayName: "themes.hongkong.components.Text",
      component: Text,
      defaultProps: textDefaultProps,
    },
    {
      displayName: "themes.hongkong.components.Platform",
      component: Platform,
      defaultProps: platformDefaultProps,
    },
    {
      displayName: "themes.hongkong.components.StationName",
      component: StationName,
      defaultProps: stationNameDefaultProps,
    },
    {
      displayName: "themes.hongkong.components.Exit",
      component: Exit,
      defaultProps: exitDefaultProps,
    },
    {
      displayName: "themes.hongkong.components.SpecLine",
      component: SpecLine,
      defaultProps: specLineDefaultProps,
    },
    {
      displayName: "themes.hongkong.components.Spacing",
      component: Spacing,
      defaultProps: spacingDefaultProps,
    },
    {
      displayName: "themes.hongkong.components.Blank",
      component: Blank,
      defaultProps: blankDefaultProps,
    },
  ],
};

export default theme;
