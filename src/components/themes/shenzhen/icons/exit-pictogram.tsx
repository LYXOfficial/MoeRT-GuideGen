/**
 * 出口牌的「出 + EXIT」图符。
 *
 * **不再用 GB/T 10001 的奔跑小人**：实拍里是几何化的「出」字 + 下方 EXIT，
 * 与北京主题那份官方矢量一模一样（visys.pdf 第 3 页提取）。
 * 本主题自带副本 icons/exit-char-real.tsx（项目惯例：不跨主题 import），这里只做重导出。
 *
 * 保留 `ExitPictogram` 这个名字，ExitBadge 的 import 不用改。
 */
export {
  EXIT_CHAR_INK,
  EXIT_CHAR_VIEWBOX,
  ExitCharGlyph as ExitPictogram,
  type ExitCharGlyphProps as ExitPictogramProps,
  type ExitCharPart as ExitPictogramPart,
  type ExitCharPart,
} from "./exit-char-real";
