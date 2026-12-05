// 通用双行容器（theme-kit 工厂），这里只绑定深圳色板（THEME_INDEX = 9）与 i18n 前缀。
// 行为、测量与拖放契约全部在 src/components/theme-kit/TwoRowContainer.tsx（方案 §3.10）。
import {
  createTwoRowContainer,
  type TwoRowContainerProps,
} from "../../theme-kit/TwoRowContainer";

export type { TwoRowContainerProps };
export type TwoRowChildren = import("../../theme-kit/TwoRowContainer").TwoRowChildren;

const { component, defaultProps } = createTwoRowContainer(9, "themes.shenzhen");

export const twoRowContainerDefaultProps = defaultProps;
export default component;
