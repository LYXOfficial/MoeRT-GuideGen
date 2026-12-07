# 东京地铁主题 —— 细节归档

> 从 AGENTS.md 拆出（原 §12）。内容原样保留，未做删改。
> AGENTS.md 只保留指针与必读结论；需要动某个主题时**先读本文件**。

## 东京地铁主题（東京メトロ）

- key `themes.tokyo-metro`，**THEME_INDEX = 5**，代码 `src/components/themes/tokyo/`；
  资料/实测/门匾参考图在 `docs/tokyo/`（不入库）。**只研究长条横幅**：竖排方向牌、
  带地图的出入口総合案内、现场临时贴纸一律不作参考（用户反复强调）。
- 16 组件：LineBadge / Route / OperatorLogo / Arrow / Icon / ExitTip / ExitNum / StationName /
  Direction / TextJa / TextJaEn / TextQuad / SpecLine / Spacing / Blank / Frame。
- **线路标**：CI 指南 P8 几何（内白圆 0.765A、环厚 0.1175A、字母 ink 0.248A、数字 0.267A、
  间隙 0.073A）；无数字时字母 ×1.35、单字母再 ×1.75；数字按**墨迹**居中 + 0.02A 字距；
  圆/圆角方、环厚两档；大 52 / 小 36；Futura。
- **OperatorLogo**：文案由 `operator` 决定、**不可编辑**（防「都営地下鉄 + 東京メトロ」错配）。
  メトロ = [亮蓝 `#00a3d9` 方块 + Heart M 0.94H][深蓝 `#0b1f33` 方块 + 「東京メトロ」0.19H 一行]，
  两块**等大正方形**首尾相贴、各自 `2px solid #fff` 白边、`borderRadius: 2`（四角一致，
  **不许 0px 单角覆盖**）、右块底色写死、**无英文行**；都営 = 一整块绿 `#00a041` 圆角牌
  （宽度随内容、非正方形）+ 白色 T 符号 + 「都営地下鉄 / TOEI SUBWAY」两行（0.28H / 0.16H）。
- **ExitTip**：无圆角、贴顶，默认 `exitnumbackground #3d4757`。**ExitNum**：只有数字/字母
  （没有「出口/Exit」黑块）、Arial、垂直居中、默认黄底 `#ffc72c` 黑字。
- **Icon**：157 项官方图记（`guideline_2025.pdf` p12–p31 矢量提取，**勿手改坐标**）+
  两个彩色运营者 logo；下拉无输入过滤、带 18px 预览、名称走 i18n。
  **画的是「官方基准框 + 图形」而不是裸图形**（2026-11-01，用户指出边框被丢掉）：
  框 = 99.09×99.09pt 圆角方（圆角 6.25%）/ ⌀105.26 圆 / 方角方三种，p13 箭头与 p25–p26 禁止**官方无框**；
  图形在框内**不一定居中**，归一化矩形存在 `icons/pictogram-frames.ts`（`x/y/w/h`，框边长 = 1）。
  `height` = **框边长**（默认 52）、`plateColor` 白牌 / `borderColor` / `borderWidth`（默认 1.5）/
  `showFrame`（**默认关**：没有显式值就不画框，老存档不会被塞进白牌）；
  描边用 `boxShadow: inset 0 0 0 Npx <color>`（不占布局、跟着圆角裁）。
  反白用法（现场蓝底白图）= plateColor 蓝 + foreground 白 + borderWidth 0。
- **Direction**：目的地+「方面」+经由+罗马字+英文线路名+**可增删徽章组**（成都 StationNumber
  那套卡片 UI，新增默认 `A`）；**无行距字段**；三行容器锁 `lineHeight: 1`（否则「日英之间空一截」）。
- **TextQuad**：日/英各一行，中韩同排（`zhkoSameLine` 可关）。文字组件**无折行宽度**，
  换行用 TextArea 回车；`define/wrap.ts` 已删除。
- **Frame**：默认高 48、`marginX` 留白、`plateColor`（白牌）与 `background` 分离；子项按
  `框高/64` 缩放；内容靠左、`transformOrigin: top left`、内层锁 `height: 64`。
  **测宽顺序**：量未缩放宽 `W` → 框宽 `W×scale+padding×2+1` → 内层宽写 `W`（反过来推会把
  内层算窄，末项被裁、间距撑不开）。**框内禁止放间距**（`addItemToTwoRowContainer` 拒收）。
- **颜色**：深蓝 `#0b1f33` / 白底黑字（`background3`+`foreground3`）/ 出口黄 `#ffc72c`+黑；
  线路色 **73 条** = 9 条メトロ（CI P9）+ 53 条都市圈其它运营商（键名 `line`+缩写，
  文案「缩写 + 当地线路名」）。**仍缺**（不硬填）：TT/TX/SR/HS/横浜市営 B·G/新京成 SL/東葉 TR；
  双色徽章 R、NT 只存主色。
- **字体**：和文 Noto Sans JP；站号字母+数字 **Futura Bold**（自托管图床 woff2）；欧文
  **Frutiger**（标牌用语，复用 chongqing 已注册的 `Frutiger` → `/fonts/Frutiger-Normal.ttf`，
  **只有 Roman，700 靠合成粗体**）。注：官方 CI PDF 内嵌欧文是 Helvetica（`pdffonts` 实测）
  ——品牌层 Helvetica、标牌层 Frutiger。

### 12.1 东京主题的坑

- **容器判定**：`GuideBoard` 曾有两处写死 `includes('TwoRowContainer')`，Frame 不含该子串 →
  「拖进去没反应 / 框内排序空转」都表现为**静默无操作**。现统一用 `isContainerItemType()`
  （`GuideBoard.tsx` 导出，`Editor.tsx` 同用）。新增容器件必须检查该谓词覆盖的每一处。
- **Frame 复用双行容器契约**：行 droppable `type: "two-row-container-row"` + `rowIndex: 0`、
  子项 `context: "two-row"`、内层挂 `two-row-inner`。**不要再注册 `two-row-container` 层**：
  两个矩形重合时指针可能命中容器本身、拿不到 rowIndex，会静默退回主行。
- **`public/` 不能被 JS import**（Vite 报错白屏）：语言包别往 `src/` 里搬（早期为内联简中
  复制过一份，已删），统一走 `public/locales/` 的后端加载（同 §7「工程 / i18n」）。
- **缩放后发糊**：平移层/缩放层/卡片曾常驻 `will-change: transform`，合成层缓存 1× 位图，
  放大即拉伸→「糊着，点一下才清楚」。现在只在手势期间开（停手 160ms 关→重光栅化）；
  **完全去掉会让平移变卡**，所以是「手势开、静止关」。
- 图记名走 `themes.tokyo-metro.pictograms.<id>`，缺键回退 `pictogramLabel(p, lang)`。
