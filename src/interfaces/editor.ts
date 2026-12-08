export interface PropForm {
  key: string;
  label: string;
  element: React.ReactElement;
  /**
   * 条件显示：返回 false 时编辑弹窗里隐藏这一项。
   * 例：站名关掉「显示徽章」后，徽章那一组参数就不该出现。
   */
  visible?: (props: Record<string, any>) => boolean;
  /**
   * 批量写入模式：为 true 时，控件的 onChange(patch) 会把返回的键值对象整体
   * 合并进组件 props（用于「一键套用预设模板」这类同时改多个字段的控件）。
   */
  batch?: boolean;
}

export interface EditorConfig {
  forms: PropForm[];
}

export interface RowStyle {
  /** 单行高度（px，默认 64；行内组件按 height/64 等比缩放） */
  height?: number;
  /** 单行左右内边距（px，默认 0） */
  paddingX?: number;
  /** 单行上下内边距（px，默认 0） */
  paddingY?: number;
  /** 单行背景色覆盖（undefined = 跟随全局底板背景色） */
  background?: string;
  /** 单行默认前景色覆盖（undefined = 跟随全局默认前景色） */
  foreground?: string;
}

export interface BoardConfig {
  width: number;
  showSpecLine: boolean;
  /** 底板背景色覆盖（可选，老存档没有此字段） */
  boardBackground?: string;
  /** 默认前景色覆盖（可选，老存档没有此字段） */
  boardForeground?: string;
  /** 每行独立样式（高度 / 内边距，下标对应 rows[idx]） */
  rowStyles?: RowStyle[];
  /** 每对相邻行之间是否显示分隔线（下标 i 对应第 i 行与第 i+1 行之间） */
  rowDividers?: boolean[];
  /** 有分隔线时的行距（上下合计 px；undefined = 跟随主题默认） */
  rowGapWithDivider?: number;
  /** 无分隔线时的行距（px；undefined = 跟随主题默认） */
  rowGapWithoutDivider?: number;
  /** 行分隔线粗细（px；undefined = 跟随主题默认） */
  dividerThickness?: number;
  /** 行分隔线左右缩进（px，0 = 全宽；undefined = 跟随主题默认） */
  dividerInsetX?: number;
  /** 行分隔线颜色覆盖（undefined = 跟随主题默认） */
  dividerColor?: string;
  /** 全牌圆角（px，默认 0） */
  boardRadius?: number;
  /** 全牌边框宽度（px，默认 0） */
  boardBorderWidth?: number;
  /** 全牌边框颜色（undefined = 跟随主题 defaultBorder） */
  boardBorderColor?: string;
  /** 全牌左右内边距（px，默认 0） */
  boardPaddingX?: number;
  /** 全牌上下内边距（px，默认 0） */
  boardPaddingY?: number;
}

export interface SaveData {
  version: number;
  config: BoardConfig & {
    theme: string;
  };
  rows: Array<
    Array<{
      id: string;
      type: string;
      props: Record<string, any>;
    }>
  >;
}
