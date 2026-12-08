import "./fonts/sourcehansans.css";
import "./fonts/frutiger.css";
import "./fonts/helvetica.css";

import LineNum, { lineNumDefaultProps } from "./LineNum.tsx";
import LineText, { lineTextDefaultProps } from "./LineText.tsx";
import Arrow, { arrowDefaultProps } from "./Arrow.tsx";
import Icon, { iconDefaultProps } from "./Icon.tsx";
import NumAlphabet, { numAlphabetDefaultProps } from "./NumAlphabet.tsx";
import Spacing, { spacingDefaultProps } from "./Spacing.tsx";
import Text, { textDefaultProps } from "./Text.tsx";
import StationName, { stationNameDefaultProps } from "./StationName.tsx";
import SpecLine, { specLineDefaultProps } from "./SpecLine.tsx";
import Blank, { blankDefaultProps } from "./Blank.tsx";

import colors, { fontFamilyEn } from "./define/colors.ts";
import type Theme from "../../../interfaces/theme.ts";
import DirectionLoop, { directionLoopDefaultProps } from "./DirectionLoop.tsx";
import ExitName, { exitNameDefaultProps } from "./ExitName.tsx";

const theme: Theme = {
  colors: {
    defaultBackground: colors.background,
    defaultForeground: colors.foreground,
    defaultBorder: colors.foreground,
    colors,
  },
  fontFamily: fontFamilyEn,
  // 重庆：1px 细灰线，两侧缩进 10px，上下合计 4px 行距（沿用原版风格）
  dividerDefaults: {
    thickness: 1,
    insetX: 10,
    gapWithDivider: 4,
    gapWithoutDivider: 0,
    color: colors.border,
  },
  components: [
    {
      displayName: "themes.chongqing.components.LineNum",
      component: LineNum,
      defaultProps: lineNumDefaultProps,
    },
    {
      displayName: "themes.chongqing.components.LineText",
      component: LineText,
      defaultProps: lineTextDefaultProps,
    },
    {
      displayName: "themes.chongqing.components.Arrow",
      component: Arrow,
      defaultProps: arrowDefaultProps,
    },
    {
      displayName: "themes.chongqing.components.Icon",
      component: Icon,
      defaultProps: iconDefaultProps,
    },
    {
      displayName: "themes.chongqing.components.Text",
      component: Text,
      defaultProps: textDefaultProps,
    },
    {
      displayName: "themes.chongqing.components.NumAlphabet",
      component: NumAlphabet,
      defaultProps: numAlphabetDefaultProps,
    },
    {
      displayName: "themes.chongqing.components.StationName",
      component: StationName,
      defaultProps: stationNameDefaultProps,
    },
    {
      displayName: "themes.chongqing.components.ExitName",
      component: ExitName,
      defaultProps: exitNameDefaultProps,
    },
    {
      displayName: "themes.chongqing.components.DirectionLoop",
      component: DirectionLoop,
      defaultProps: directionLoopDefaultProps,
    },
    {
      displayName: "themes.chongqing.components.SpecLine",
      component: SpecLine,
      defaultProps: specLineDefaultProps,
    },
    {
      displayName: "themes.chongqing.components.Spacing",
      component: Spacing,
      defaultProps: spacingDefaultProps,
    },
    {
      displayName: "themes.chongqing.components.Blank",
      component: Blank,
      defaultProps: blankDefaultProps,
    },
  ],
};

export default theme;
