// 中国铁路主题：通用双行容器（theme-kit 工厂），这里只绑定色板（THEME_INDEX = 10）与 i18n 前缀。
// 行为、测量与拖放契约全部在 src/components/theme-kit/TwoRowContainer.tsx（AGENTS §7「双行容器」）。
import {
  createTwoRowContainer,
  type TwoRowContainerProps,
} from "../../theme-kit/TwoRowContainer";

export type { TwoRowContainerProps };
export type TwoRowChildren = import("../../theme-kit/TwoRowContainer").TwoRowChildren;

const { component, defaultProps } = createTwoRowContainer(10, "themes.cr");

export const twoRowContainerDefaultProps = defaultProps;
export default component;
