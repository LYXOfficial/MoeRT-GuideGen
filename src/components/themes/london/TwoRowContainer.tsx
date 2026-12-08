// 伦敦地铁主题：通用双行容器（theme-kit 工厂），绑定色板（THEME_INDEX = 11）与 i18n 前缀。
// 配合编辑器自定义行高（24–192px）可还原伦敦地铁复杂的多栏不对称嵌套版面。
import {
  createTwoRowContainer,
  type TwoRowContainerProps,
} from "../../theme-kit/TwoRowContainer";

export type { TwoRowContainerProps };
export type TwoRowChildren =
  import("../../theme-kit/TwoRowContainer").TwoRowChildren;

const { component, defaultProps } = createTwoRowContainer(11, "themes.london");

export const twoRowContainerDefaultProps = defaultProps;
export default component;
