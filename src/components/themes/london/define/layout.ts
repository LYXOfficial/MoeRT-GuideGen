/**
 * 伦敦地铁（London Underground）主题的版面模数与尺寸基准。
 *
 * 依据《London Underground Signs Manual (Issue 4)》§1.3–§1.7：
 *  - 编辑器标准行高为 64px（配合编辑器自定义行高 24–192px 可自由缩放）
 *  - Cap height (CH) : x-height ≈ 1.375 : 1（Size D: 55/40, Size E: 41/30）
 *  - Way out 黑块高宽比恒定 1 : 4.083（980 / 240），高度为 3x
 *  - 箭头高度匹配文字 Cap height，正向宽高比 5 : 4，45° 斜向宽高比 1 : 1
 */
export const ROW_H = 64;

/** 标准单行组件左右安全留白（px） */
export const EDGE_PAD = 4;

/** 箭头组件左右留白（px） */
export const ARROW_EDGE_PAD = 6;

/** Way out 块标准宽高比（手册 §1.7：980 / 240 = 4.083） */
export const WAYOUT_ASPECT_RATIO = 980 / 240;

/** 墨迹边缘防裁切额外留白（px，AGENTS.md §16） */
export const INK_PAD = 1.5;
