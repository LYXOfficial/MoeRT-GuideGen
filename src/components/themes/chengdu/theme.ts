import "./fonts/sourcehansans.css";
import "./fonts/segoeui.css";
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
import TwoRowContainer, {
  twoRowContainerDefaultProps,
} from "./TwoRowContainer.tsx";

import colors, { fontFamilyEn } from "./define/colors.ts";
import type Theme from "../../../interfaces/theme.ts";
import Direction, { directionDefaultProps } from "./Direction.tsx";
import StationNumber from "./StationNumber.tsx";
import ExitName, { exitNameDefaultProps } from "./ExitName.tsx";

const theme: Theme = {
  colors: {
    defaultBackground: colors.background,
    defaultForeground: colors.foreground,
    defaultBorder: colors.border,
    colors,
  },
  fontFamily: fontFamilyEn,
  // 成都：1px 细灰线，两侧缩进 10px，上下合计 4px 行距（沿用原版风格）
  dividerDefaults: {
    thickness: 1,
    insetX: 10,
    gapWithDivider: 4,
    gapWithoutDivider: 0,
    color: colors.border,
  },
  components: [
    {
      displayName: "themes.chengdu.components.LineNum",
      component: LineNum,
      defaultProps: lineNumDefaultProps,
    },
    {
      displayName: "themes.chengdu.components.LineText",
      component: LineText,
      defaultProps: lineTextDefaultProps,
    },
    {
      displayName: "themes.chengdu.components.Arrow",
      component: Arrow,
      defaultProps: arrowDefaultProps,
    },
    {
      displayName: "themes.chengdu.components.Icon",
      component: Icon,
      defaultProps: iconDefaultProps,
    },
    {
      displayName: "themes.chengdu.components.Text",
      component: Text,
      defaultProps: textDefaultProps,
    },
    {
      displayName: "themes.chengdu.components.NumAlphabet",
      component: NumAlphabet,
      defaultProps: numAlphabetDefaultProps,
    },
    {
      displayName: "themes.chengdu.components.StationName",
      component: StationName,
      defaultProps: stationNameDefaultProps,
    },
    {
      displayName: "themes.chengdu.components.StationNumber",
      component: StationNumber,
      defaultProps: stationNameDefaultProps,
    },
    {
      displayName: "themes.chengdu.components.Direction",
      component: Direction,
      defaultProps: directionDefaultProps,
    },
    {
      displayName: "themes.chengdu.components.ExitName",
      component: ExitName,
      defaultProps: exitNameDefaultProps,
    },
    {
      displayName: "themes.chengdu.components.SpecLine",
      component: SpecLine,
      defaultProps: specLineDefaultProps,
    },
    {
      displayName: "themes.chengdu.components.Spacing",
      component: Spacing,
      defaultProps: spacingDefaultProps,
    },
    {
      displayName: "themes.chengdu.components.Blank",
      component: Blank,
      defaultProps: blankDefaultProps,
    },
    {
      displayName: "themes.chengdu.components.TwoRowContainer",
      component: TwoRowContainer,
      defaultProps: twoRowContainerDefaultProps,
    },
  ],
};

export default theme;

//todo:站编号胶囊,方向，重庆环线方向指示,北上广港样式
//fixs:拖动体验优化，空白组件（spacing blank）提示，导出字体
