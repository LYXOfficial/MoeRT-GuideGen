import "./fonts/sourcehansans.css";
import "./fonts/arial.css";
import "./fonts/ledfonts.css";

import Digit, { digitDefaultProps } from "./Digit.tsx";
import Clock, { clockDefaultProps } from "./Clock.tsx";
import LedScreen, { ledScreenDefaultProps } from "./LedScreen.tsx";
import Arrow, { arrowDefaultProps } from "./Arrow.tsx";
import Text, { textDefaultProps } from "./Text.tsx";
import Icon, { iconDefaultProps } from "./Icon.tsx";
import SpecLine, { specLineDefaultProps } from "./SpecLine.tsx";
import Spacing, { spacingDefaultProps } from "./Spacing.tsx";
import Blank, { blankDefaultProps } from "./Blank.tsx";
import TwoRowContainer, {
  twoRowContainerDefaultProps,
} from "./TwoRowContainer.tsx";

import colors, { fontFamilyZh } from "./define/colors.ts";
import type Theme from "../../../interfaces/theme.ts";

/**
 * 中国铁路主题（国铁集团 / China Railway）。
 *
 * **范围**：悬挂吊牌（导向牌）+ 站名牌两类实体牌面。用户 2026-12-07 拍板：
 *  - 站名牌**不单独做组件** —— 用 `Text`（居中）+ 画板底色实现
 *  - 站名大字（站房楼顶立体发光字）**不做** —— 属建筑立面构件，不是吊牌/站名牌
 *  - LED 动态屏内容**不做**
 *
 * **识别点**（与所有地铁主题都不同）：
 *  - 底色是**按「流线」编码的语义色**：进站蓝 / 出站绿 / 服务灰 / 站台金 / 车厢位置四色
 *    （标准 §4.1.1 / §4.1.2），不是「一块牌一种底色」
 *  - **没有线路色**（标准全文无此概念）；车厢位置四色（黄/蓝/绿/紫）是「运行方向 × 编组长度」
 *    编码，键名带 `coach` 前缀，**不要新增 `line1..lineN`**
 *  - 箭头是「实心三角头 + 内凹燕尾肩 + 独立矩形杆」（标准 §4.3，IoU 0.984 实测拟合），
 *    不是深圳/重庆的人字臂
 *  - 字体：标准 §4.2 指定「汉仪中黑简体 + Arial」，前者是商业字体，用思源黑体 500 替代
 *
 * **transparent 体系**：板色由画板背景决定，永不进组件（AGENTS.md 底板配色铁律 ②）。
 *
 * 几何与配色全部来自 `docs/cr/notes/00_任务边界与实现方案.md`
 * （唯一权威：国铁集团《铁路客运车站标识系统暂行技术条件》铁总运〔2017〕7 号 / TJ/KH 023—2017）。
 */
const theme: Theme = {
  colors: {
    // 画板默认底色：进站流线蓝（最常见）。用户可改成出站绿 / 服务灰 / 白。
    defaultBackground: colors.inboundBlue,
    defaultForeground: colors.foreground,
    defaultBorder: colors.foreground,
    colors: { ...colors },
  },
  fontFamily: fontFamilyZh,
  // 中国铁路：全宽 2px 白色横线，无额外行距（顺带修复此前 colors.border 缺失导致隐形的问题）
  dividerDefaults: {
    thickness: 2,
    insetX: 0,
    gapWithDivider: 0,
    gapWithoutDivider: 0,
    color: colors.foreground,
  },
  components: [
    {
      displayName: "themes.cr.components.Digit",
      component: Digit,
      defaultProps: digitDefaultProps,
    },
    {
      displayName: "themes.cr.components.Clock",
      component: Clock,
      defaultProps: clockDefaultProps,
    },
    {
      displayName: "themes.cr.components.LedScreen",
      component: LedScreen,
      defaultProps: ledScreenDefaultProps,
    },
    {
      displayName: "themes.cr.components.Arrow",
      component: Arrow,
      defaultProps: arrowDefaultProps,
    },
    {
      displayName: "themes.cr.components.Icon",
      component: Icon,
      defaultProps: iconDefaultProps,
    },
    {
      displayName: "themes.cr.components.Text",
      component: Text,
      defaultProps: textDefaultProps,
    },
    {
      displayName: "themes.cr.components.SpecLine",
      component: SpecLine,
      defaultProps: specLineDefaultProps,
    },
    {
      displayName: "themes.cr.components.Spacing",
      component: Spacing,
      defaultProps: spacingDefaultProps,
    },
    {
      displayName: "themes.cr.components.Blank",
      component: Blank,
      defaultProps: blankDefaultProps,
    },
    {
      displayName: "themes.cr.components.TwoRowContainer",
      component: TwoRowContainer,
      defaultProps: twoRowContainerDefaultProps,
    },
  ],
};

export default theme;
