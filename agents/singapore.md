# 新加坡 MRT 主题 —— 细节归档

> 从 AGENTS.md 拆出（原 §14）。内容原样保留，未做删改。
> AGENTS.md 只保留指针与必读结论；需要动某个主题时**先读本文件**。

## 新加坡 MRT 主题（新加坡 MRT 风格 / LTA 导视）

- key `themes.singapore`，**THEME_INDEX = 8**，代码 `src/components/themes/singapore/`；
  同步过 `themereg.ts`、`Background.tsx` 的 `THEME_INDEX`、`DraggableItem.tsx` 的
  `SingaporeSpacing / SingaporeSpecLine`、11 份语言包；`bakeDropColors` 走 `else`（transparent 体系）。
- 资料 / 官方矢量 / 实测在 `docs/singapore/`（gitignore，不入库）：
  `notes/00–08`（资料清单、线路色、导视体系、版式实测、字体与语言、方案草案、组件总表、配色规则、
  MRT 标志几何）、`raw/assets/`（arrows / caplets / icons / exit-door / pt-symbol）、
  `raw/fonts/LTA-Identity-Regular.ttf`、`raw/mockups/`（A–G 对照图）。
- **一手资料**：LTA《Transit Signage Manual》Vol 1（2025-08，186 页，InDesign 矢量，规范级）：
  §1.2 MRT Logo、§3 箭头、§4 Caplet/出口码/图记、§5 站名牌、§9.1 出口标识、§7.5 DP 模数；
  另有《RE:think》2018、官方线网图 PDF、CCL Wayfinding App 的官方 caplet SVG、2024-11-30 媒体答复。
  手册 PDF 直链见 `docs/singapore/notes/00_资料清单与结论.md`。
- **线路色**（官方 PDF 专色 → sRGB）：NSL `#E2261B` / EWL `#009645` / NEL `#9E28B6` / CCL `#FF9F19` /
  DTL `#0056B8` / TEL `#9D5A18` / LRT `#718473`；**JRL/CRL 未公开**，暂用 `#008996` / `#94D600`。

### 14.1 字体

- **LTA Identity**（URW++ 1999，v1.05）：从上面那份官方 PDF `extract_font` 直接抽出（`sub no` 整字体），
  放 `public/fonts/LTA-Identity.ttf`；**CSS 只在主题里**（`singapore/fonts/lta-identity.css`，
  `theme.ts` 首行 import，`public/` 不放 CSS），同文件还注册 **Segoe UI**（`/fonts/SegoeUI.ttf`）。
- 字体栈：`identity = "LTA Identity","Segoe UI","Helvetica Neue",Arial`；中文落 Noto Sans SC；泰米尔 Noto Sans Tamil。
- cmap 缺 J/X/Y/Z 等（`WAY OUT` 的 Y 会掉字），所以 `wayout` 变体直接用 **Segoe UI Semibold**
  （官方样张本来是 Stroudley Bold）。版权归 LTA/URW++，仅本地研究用。

### 14.2 组件（13 个 + 通用双行容器）

`LineBand / PlatformNum / Arrow / Text / TransferBlock / LineCaplet / StationName / ExitBadge /
ModeLogo / Icon / SpecLine / Spacing / Blank`（+ `TwoRowContainer`，见 14.3）。

| 组件 | 要点（🖐 = 用户亲手定过） |
|---|---|
| `LineBand` 🖐 | 线路色横条 + 线路名；左右内边距拆成 **`padLeft`/`padRight`**（默认 16，旧的 `padX` 已删） |
| `PlatformNum` 🖐 | 「站台编号」。`shape`：`circle`（线路色圆）/ `square`（**竖版牌**：宽 0.70H、白描边 0.031H、圆角 0.045H、字母 cap 0.44H、下方白横杠 0.755W×0.094H、距底 0.11H；`size` 指牌高、左右 8px）；**只允许 1 字符**；`font` identity/sans，**sans 时 ×0.86** |
| `Arrow` | 官方箭头矢量，**14 种**（直行 4 / 斜向 4 / 转弯 4 / 掉头 2；「上(B)/下(B)」已按用户要求删除）。`icons/arrows.ts` 勿手改 |
| `Text` 🖐 | TextArea 多行、**不 trim、保留多空格**；字号/字重/字体(identity·sans)/字距/**行距**/**`offsetY`（正数向上）**/对齐/颜色 |
| `TransferBlock` | `Transfer at` + 小胶囊 + 站名 + `(Platform B)`；小胶囊与 LineCaplet **同几何**，但高 = 1.2×字号、字 0.72×高、宽 = 文字宽 + 0.3×高 |
| `LineCaplet` 🖐 | 「线路胶囊」（原 `Caplet`）。`codes: {code,color}[]` 自由增减（≤4，卡片编辑器 +/−，**key 用索引否则打字失焦**）；`mode` joined / tapOut；官方几何 **椭圆端 rx=0.286h**、白描边 5.5%、段间无白线；**`minWidth`：joined 作用于整条，tapOut 作用于每一枚** |
| `StationName` 🖐 | 三语站名：英 30 / 中泰 12 / 行距 4，中/泰/马来文各自开关 |
| `ExitBadge` 🖐 | `door`（默认：黄板 + ∩ 开底门框 + 出口码，**只有它可自由增减码**，每码一个门框、框宽按各自字符数，可选黄色 `Exit` 贴纸）/ `closed`（闭合框 + 单字母，可关白框）/ `wayout`（单方牌 + 门框 + WAY OUT，不画出口码）。**黄与门框色写死** |
| `ModeLogo` 🖐 | 官方 Logotype **110.27×45.03（2.449:1）**、描边 1.4、绿窗 0.608W、椭圆端 rx=0.313h、PT Symbol 0.533h、MRT cap 0.249h；`showText=false` = Logomark（**1.537:1**） |
| `Icon` | **25 个**官方设施图记（§4.5 按编号标签重抽、viewBox 紧致裁切）；宽度按比例自动放宽；`plate`：none / solid / **outline**（边框色 + 线宽）；底板高 `min(size×1.15, 64)` |
| `SpecLine` / `Spacing` / `Blank` | 分隔线 width 3 / insetY 8（z-10，已注册）；间距、空格透明 |

- **边距**：`EDGE_PAD = 3`（所有组件左右 3px）、`ARROW_EDGE_PAD = 6`（箭头 6px）。
- **出口门框**用 `exitDoorPath(w,h)` 按**高度**换算线宽（竖框 4.04k、顶栏 8.664k、顶角 3.352k），
  横向只延长中段 —— 别用 `scale()` 横向拉伸（会把竖框拉粗，被用户打回过）。
- **DP 模数**：DP1 280 / DP2 400 / DP3 520 / DP4 640（单行均 320），宽 1600mm；行高 260 / 320；
  同行顺序 **Line Caplet → Exit Code → Landmark Icon → Amenities**。

### 14.3 双行容器已通用化（`src/components/theme-kit/TwoRowContainer.tsx`）

- 工厂 `createTwoRowContainer(themeIndex, themeKey)` → `{ component, defaultProps }`；
  成都 / 新加坡 主题文件只剩 13 行 wrapper（`(1,"themes.chengdu")` / `(8,"themes.singapore")`）。
- 新增 **`paddingY`（0–24，默认 0）**：总高恒 64，两行按 `(32−paddingY)/64` 缩放、宽度不变；
  `0` 时与旧实现逐像素一致。以后新主题**不要再复制那 400 行**。

### 14.4 颜色与落板

- `panelNavy #12242E`（导向牌）、`rainforest #0B3B33`（新站名牌，**官方未公开，照片取样**）、
  `legacyNavy #172D3C`（旧站名牌，仅常量）、`platformDark`、`sunYellow #FFD141`、`ink #141414`。
- **transparent 体系**；线路色字段永远不叫 `background`（用 `color` / `lineColor`）。
- 只有四种配色组合：深底白字 / 绿底白字+黄 / 黄底黑字 / 线路色底白字（**不自动反色**）。

### 14.5 坑

- 官方矢量优先（Caplet / Logo / 箭头 / 门框 / 图记全部来自手册或官方 App），**别按照片手绘**；
  照片只用于配色与年代差异（旧站名牌深蓝 vs 新站名牌深绿）。
- i18n 漏键会在取色器/下拉里显示裸 key（`specline` 漏过一次）；新增颜色键 11 份同步。
- 容器契约同成都（`isContainerItemType()` 字符串匹配），**别另注册 `two-row-container` 层**（见 `agents/tokyo.md` §12.1）。

### 14.6 遗留

1. Rainforest Green / 导向牌底色的官方 hex 未公开（现为取样值）。
2. JRL / CRL 官方色未公开。
3. 站名牌精确几何、以及 2026 版入口牌出口块用 `closed` 还是 `door`，待正面照。
4. `Icon` 的 `accessible-icon`/`mobility`/`ambulant-cubicle` 自带底板（官方画法）；`priority-users`
   因把 "Priority" 文字一起切进去已整条删除。手册 §4.6 Transport Modes 尚未做进 `Icon`。
5. `Text` 用 flex + `pre-wrap`，没有「按墨迹对齐」的左右裁切。
---
