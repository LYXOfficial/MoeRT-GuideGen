export interface ThemeDividerDefaults {
  /** 行分隔线默认粗细（px） */
  thickness: number;
  /** 行分隔线默认左右缩进（px，0 = 全宽） */
  insetX: number;
  /** 有行分隔线时的默认行距（上下合计 px，线两侧各一半；0 = 无行距） */
  gapWithDivider: number;
  /** 无行分隔线时的默认行距（px） */
  gapWithoutDivider: number;
  /** 默认分隔线颜色（缺省时回退到 colors.defaultBorder） */
  color?: string;
}

export default interface Theme {
  colors: {
    defaultBackground: string;
    defaultForeground: string;
    defaultBorder: string;
    colors: {
      [key: string]: string;
    };
  };
  fontFamily: string;
  /** 各主题行分隔线与行距的真实规范默认值 */
  dividerDefaults?: ThemeDividerDefaults;
  components: Component[];
}
export interface Component {
  displayName: string;
  component: React.FC<any>;
  defaultProps: any;
}
