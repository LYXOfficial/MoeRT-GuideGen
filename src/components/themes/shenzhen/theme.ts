import "./fonts/sourcehansans.css";
import "./fonts/arial.css";

import LineBadge, { lineBadgeDefaultProps } from "./LineBadge.tsx";
import Text, { textDefaultProps } from "./Text.tsx";
import Arrow, { arrowDefaultProps } from "./Arrow.tsx";
import ExitBadge, { exitBadgeDefaultProps } from "./ExitBadge.tsx";
import ExitLetter, { exitLetterDefaultProps } from "./ExitLetter.tsx";
import Icon, { iconDefaultProps } from "./Icon.tsx";
import OperatorLogo, { operatorLogoDefaultProps } from "./OperatorLogo.tsx";
import SpecLine, { specLineDefaultProps } from "./SpecLine.tsx";
import Spacing, { spacingDefaultProps } from "./Spacing.tsx";
import Blank, { blankDefaultProps } from "./Blank.tsx";
import TwoRowContainer, { twoRowContainerDefaultProps } from "./TwoRowContainer.tsx";

import colors, { fontFamilyZh } from "./define/colors.ts";
import type Theme from "../../../interfaces/theme.ts";

/**
 * 深圳地铁主题（骨架 + 核心组件 / 出口牌 / 出口字母 / 图标 / 运营者标志 / 双行容器）。
 *
 * 单一套实体导向体系（实体导向牌不使用浅色牌面，旧的浅底牌面组件已删除）：
 * 吊顶 / 立式导向牌头（近黑 `#171613` 或灰牌头 `#616569` 底白字）+ 官方三段式线路标 +
 * 人字臂箭头 + GB 绿出口牌「出 EXIT」+ 独立的出口字母 + 实体接驳板图标。
 * transparent 体系：板色由画板背景决定，永不进组件（AGENTS.md 底板配色铁律 ②）。
 *
 * 几何常量全部来自 docs/shenzhen/notes/01_主题方案.md
 * （§3.1 / §3.2 / §3.3 / §3.4 / §3.5 / §3.6 / §3.7 / §3.9 / §3.10 / §4）。
 */
const theme: Theme = {
  colors: {
    defaultBackground: colors.signBlack,
    defaultForeground: colors.foreground,
    defaultBorder: colors.foreground,
    colors: { ...colors },
  },
  fontFamily: fontFamilyZh,
  // 深圳地铁：全宽 1px 白色细线，无额外行距（顺带修复此前 colors.border 缺失导致隐形的问题）
  dividerDefaults: {
    thickness: 1,
    insetX: 0,
    gapWithDivider: 0,
    gapWithoutDivider: 0,
    color: colors.foreground,
  },
  components: [
    {
      displayName: "themes.shenzhen.components.LineBadge",
      component: LineBadge,
      defaultProps: lineBadgeDefaultProps,
    },
    {
      displayName: "themes.shenzhen.components.Text",
      component: Text,
      defaultProps: textDefaultProps,
    },
    {
      displayName: "themes.shenzhen.components.Arrow",
      component: Arrow,
      defaultProps: arrowDefaultProps,
    },
    {
      displayName: "themes.shenzhen.components.ExitBadge",
      component: ExitBadge,
      defaultProps: exitBadgeDefaultProps,
    },
    {
      displayName: "themes.shenzhen.components.ExitLetter",
      component: ExitLetter,
      defaultProps: exitLetterDefaultProps,
    },
    {
      displayName: "themes.shenzhen.components.Icon",
      component: Icon,
      defaultProps: iconDefaultProps,
    },
    {
      displayName: "themes.shenzhen.components.OperatorLogo",
      component: OperatorLogo,
      defaultProps: operatorLogoDefaultProps,
    },
    {
      displayName: "themes.shenzhen.components.SpecLine",
      component: SpecLine,
      defaultProps: specLineDefaultProps,
    },
    {
      displayName: "themes.shenzhen.components.Spacing",
      component: Spacing,
      defaultProps: spacingDefaultProps,
    },
    {
      displayName: "themes.shenzhen.components.Blank",
      component: Blank,
      defaultProps: blankDefaultProps,
    },
    {
      displayName: "themes.shenzhen.components.TwoRowContainer",
      component: TwoRowContainer,
      defaultProps: twoRowContainerDefaultProps,
    },
  ],
};

export default theme;
