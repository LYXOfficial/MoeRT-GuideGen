import "./fonts/sourcehansans.css";
import "./fonts/arial.css";

import LineBadge, { lineBadgeDefaultProps } from "./LineBadge.tsx";
import Text, { textDefaultProps } from "./Text.tsx";
import Arrow, { arrowDefaultProps } from "./Arrow.tsx";
import TransferBadge, { transferBadgeDefaultProps } from "./TransferBadge.tsx";
import ExitBadge, { exitBadgeDefaultProps } from "./ExitBadge.tsx";
import StationName, { stationNameDefaultProps } from "./StationName.tsx";
import Icon, { iconDefaultProps } from "./Icon.tsx";
import SpecLine, { specLineDefaultProps } from "./SpecLine.tsx";
import Spacing, { spacingDefaultProps } from "./Spacing.tsx";
import Blank, { blankDefaultProps } from "./Blank.tsx";
import TwoRowContainer, { twoRowContainerDefaultProps } from "./TwoRowContainer.tsx";

import colors, { fontFamilyZh } from "./define/colors.ts";
import type Theme from "../../../interfaces/theme.ts";

/**
 * 深圳地铁主题（第一批：骨架 + 核心组件；第二批：换乘色块 / 出口牌 / 站名牌 / 图标 / 双行容器）。
 *
 * 「黑牌导向 + 白牌站名 + GB 绿出口」双体系：
 * 吊顶 / 立式导向牌头（近黑 `#171613` 或灰 `#616569` 底白字）+ 官方三段式线路标 + 人字臂箭头；
 * 站名牌是白底深藏青字（底色由画板背景提供）；出口是 GB 绿方块「出 EXIT」。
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
      displayName: "themes.shenzhen.components.TransferBadge",
      component: TransferBadge,
      defaultProps: transferBadgeDefaultProps,
    },
    {
      displayName: "themes.shenzhen.components.ExitBadge",
      component: ExitBadge,
      defaultProps: exitBadgeDefaultProps,
    },
    {
      displayName: "themes.shenzhen.components.StationName",
      component: StationName,
      defaultProps: stationNameDefaultProps,
    },
    {
      displayName: "themes.shenzhen.components.Icon",
      component: Icon,
      defaultProps: iconDefaultProps,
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
