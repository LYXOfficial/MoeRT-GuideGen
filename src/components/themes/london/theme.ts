import "./fonts/railway.css";

import WayOut, { wayOutDefaultProps } from "./WayOut.tsx";
import LineDirection, { lineDirectionDefaultProps } from "./LineDirection.tsx";
import LineStrip, { lineStripDefaultProps } from "./LineStrip.tsx";
import Arrow, { arrowDefaultProps } from "./Arrow.tsx";
import Icon, { iconDefaultProps } from "./Icon.tsx";
import Text, { textDefaultProps } from "./Text.tsx";
import SpecLine, { specLineDefaultProps } from "./SpecLine.tsx";
import Spacing, { spacingDefaultProps } from "./Spacing.tsx";
import Blank, { blankDefaultProps } from "./Blank.tsx";
import TwoRowContainer, {
  twoRowContainerDefaultProps,
} from "./TwoRowContainer.tsx";

import colors, { fontFamilyEn } from "./define/colors.ts";
import type Theme from "../../../interfaces/theme.ts";

/**
 * 伦敦地铁主题（London Underground / TfL）。
 *
 * 依据：
 *  - 《London Underground Signs Manual (Issue 4)》（201 页官方矢量手册）
 *  - 《TfL Colour Standard (Issue 11, August 2026)》（全量 RGB / PMS / NCS 色表）
 *  - 字体：Railway Sans（SIL OFL 开源复刻 Edward Johnston 1916 字体）
 *
 * 范围（用户拍板）：
 *  - 聚焦横向导向牌与站台饰带（Frieze），不做墙面大型圆形站名 Roundel
 *  - TfL 各模式小 Roundel（Underground / Overground / Elizabeth / DLR / Trams / Buses / River）
 *    与 National Rail 英国国铁标志统一收进 `Icon` 供导向牌行内使用
 *  - transparent 体系（THEME_INDEX = 11，不在 followsBoardColor 列表中）
 */
const theme: Theme = {
  colors: {
    defaultBackground: colors.background,
    defaultForeground: colors.foreground,
    defaultBorder: colors.border,
    colors: { ...colors },
  },
  fontFamily: fontFamilyEn,
  // 手册 §1.2：3mm 浅灰分隔细线
  dividerDefaults: {
    thickness: 2,
    insetX: 0,
    gapWithDivider: 0,
    gapWithoutDivider: 0,
    color: colors.border,
  },
  components: [
    {
      displayName: "themes.london.components.WayOut",
      component: WayOut,
      defaultProps: wayOutDefaultProps,
    },
    {
      displayName: "themes.london.components.LineDirection",
      component: LineDirection,
      defaultProps: lineDirectionDefaultProps,
    },
    {
      displayName: "themes.london.components.LineStrip",
      component: LineStrip,
      defaultProps: lineStripDefaultProps,
    },
    {
      displayName: "themes.london.components.Arrow",
      component: Arrow,
      defaultProps: arrowDefaultProps,
    },
    {
      displayName: "themes.london.components.Icon",
      component: Icon,
      defaultProps: iconDefaultProps,
    },
    {
      displayName: "themes.london.components.Text",
      component: Text,
      defaultProps: textDefaultProps,
    },
    {
      displayName: "themes.london.components.SpecLine",
      component: SpecLine,
      defaultProps: specLineDefaultProps,
    },
    {
      displayName: "themes.london.components.Spacing",
      component: Spacing,
      defaultProps: spacingDefaultProps,
    },
    {
      displayName: "themes.london.components.Blank",
      component: Blank,
      defaultProps: blankDefaultProps,
    },
    {
      displayName: "themes.london.components.TwoRowContainer",
      component: TwoRowContainer,
      defaultProps: twoRowContainerDefaultProps,
    },
  ],
};

export default theme;
