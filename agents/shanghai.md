# 上海地铁主题 —— 细节归档

> 从 AGENTS.md 拆出（原 §11）。内容原样保留，未做删改。
> AGENTS.md 只保留指针与必读结论；需要动某个主题时**先读本文件**。

## 上海地铁主题（上海地铁风格 / DB31/T 1104）

- key `themes.shanghai`，**THEME_INDEX = 6**，代码 `src/components/themes/shanghai/`；
  建主题时同步过：`themereg.ts`、`Background.tsx` 的 `THEME_INDEX`、
  `GuideBoard.tsx` 的 `bakeDropColors`（**2026-11-04 起已移出该分支**，见 §11.5）、
  `DraggableItem.tsx` 的
  `ShanghaiSpacing / ShanghaiSpecLine` 注册、11 份语言包。
- **规范来源**：上海市地方标准 **DB31/T 1104《城市轨道交通导向标识系统设计规范》**
  （2018 首发，2025-11 修订征求意见稿）。
  和北京不同，**上海没有公开的 VI 包 / vitool 等价物**：标准正文 + 附录 A（线路色）+
  附录 B（图形符号）+ 附录 C 就是全部素材，且附图是 **150 ppi 位图**（每格 ≈48×48 原生像素），
  **图标只能描摹，不能像 visys.pdf 那样抠矢量路径**。
- **资料目录**（`docs/` 整体 gitignore，不入库）：
  `docs/shanghai/raw/01_standard/`（PDF、`pages/` 整页 PNG、`figures/` 附图裁切）、
  `raw/02_line-colors/`（线路色、`line-colors.json`）、`raw/03_logo/`（申通标志）、
  `raw/05_scripts/icons/`（`final_trace.py` 裁图+描摹、`generate.py` 生成 TSX）、
  `notes/`（`规范要点.md` / `颜色与字体.md` / `组件规格.md` / `图标提取.md`）。

### 11.1 组件与尺寸（12 个）

LineNum / TextLineNum / Text / BigZh / BigEn / NumAlphabet / DualText / Arrow / Icon /
SpecLine / Spacing / Blank。行高 64px = 牌面高，**所有尺寸都按 64px 行高换算**。

| 组件 | 要点（🖐 = 用户亲手调过，只能最小 diff） |
|---|---|
| `LineNum` 🖐 | 数字线路标，**边长锁死 40**；左右各留 `gapX`（默认 5、可调）；编号允许手输逗号（`2,5`），逗号按 **0.62 倍字号**渲染；**无 offsetY**；文字色字段叫 **`textColor`**（不叫 `foreground`，否则会被全局「默认前景色」覆盖） |
| `TextLineNum` 🖐 | 文字线路标，版式**全部写死**：牌高 **40.5**、中文 **20**、英文 **9**、左右内边距 **8**、中英间距 **4**、圆角 **3**、左右透明边 **6**；编辑器只剩 文字 / 线路色上下段 / `textColor` / 边框 / 背景。字段 `chinese/english/color1/color2/textColor/border/background` |
| `Text` 🖐 | 多行中英，**28 / 13px**，墨迹对齐 + 墨迹居中 |
| `BigZh` 🖐 | 中文大字，**单行**（`Input`，换行当空格），**28px**，左右写死 **5px**，**没有 `lineHeight`**（用户：本来就是单行） |
| `BigEn` 🖐 | 英文大字 **15px**、多行、左右写死 **5px** |
| `NumAlphabet` 🖐 | 大号数字/字母，**56px**，默认前景取 `exitForeground`，500 字重用 `size*0.02` 描边模拟中黑，逗号同样 0.62 倍 |
| `DualText` 🖐 | **两组**「中文 + 英文」（图 54：老沪闵路 / Laohumin Rd. ＋ 龙华寺 / Long Hua Temple），默认 **11 / 7**、`align: left`、组内行距 1.5、组间距 4、前景 `exitForeground`；**哪组两个字段都空就整组跳过**（第一版只做了一组，是错的） |
| `Arrow` | 边长锁死 **44**；直行 8 方向 + **拐弯 8 组合**（尾巴朝向-箭头朝向：上-右 / 右-下 / 下-左 / 左-上 / 上-左 / 右-上 / 下-右 / 左-下） |
| `Icon` | 边长锁死 **50**、左右留白 **2**；编辑器只有 图标 / 旋转 / 前景色 / 背景色 |
| `SpecLine` 🖐 | 宽 **2**，线体 y = 8→56（上下各留 8，用户嫌 3px 太贴边） |
| `Spacing` / `Blank` | 全透明（含落板后），displayName 与其它主题统一为「间距 / 空格」 |

其余通用铁律：**`offsetY` 正数向上**（用户指出正负反了，所有文字组件的 `dy` 都已取负）；
徽章类白描边 1.3、数字字号 40 等实测值见 `docs/shanghai/notes/组件规格.md`。

### 11.2 颜色

- 底色 `background #2D2B2E`（标准 6.4.1「深灰 C0 M0 Y0 K92-95」）；`foreground #FFFFFF`；
  **出站信息黄 `exitYellow #FFCF00`（C0 M18 Y94 K0）**；申通标志红 `#E3001B`。
- 线路色 **24 组**：附录 A 的 CMYK 经 **ISO Coated (FOGRA27)** 转 sRGB；含 `line1`–`line23` +
  `pujiang`（浦江线）/ `suburban`（市域线）/ 磁浮双色 `maglev1 #215E57` + `maglev2 #C54D1F`。
  换算表与官方网络图对照见 `docs/shanghai/notes/颜色与字体.md`。

### 11.3 字体

中文思源黑体（继承北京那套 Noto Sans SC / `sourcehansans.css`）+ **Helvetica**
（项目已有 `public/fonts/Helvetica.ttf`，`shanghai/fonts/helvetica.css` 注册）。
注意该 ttf **只有 400 一个字重**，需要「中黑」的地方一律用**描边**模拟，别写 `font-weight: 500`
指望浏览器给字形。

### 11.4 图形符号（28 个）

`icons/pictograms-real.tsx`（28 glyph，单色 `fill={color}` + `fillRule="evenodd"`）+
`icons/logo-real.tsx`（申通标志）+ `icons/arrow-real.tsx`（直行 / 拐弯 / 右箭头）+ `icon-registry.ts`。

- 管线（详见 `docs/shanghai/notes/图标提取.md`）：150 dpi 原生页裁图 → 上采样 → 二值化 →
  清理 → `potrace` → 等比归一到 `viewBox 0 0 24 24`（铺满 23.2、四周留 0.4）；
  **不做「填白洞」后处理**（那会把女厕两条腿粘成一块）。
- 通用阈值 **130**（150 会把腿缝、票券白缝糊死）。
  **四个卫生间图标例外**（`restroom` / `_men` / `_women` / `_third`，2026-11-01 重描）：
  ×8 上采样 + `UnsharpMask(radius=2, percent=250)` + 阈值 **118**。源图里手缝 146–165、
  腿缝 118–134 灰阶，130 会把整条缝判成实心 → 「手粘在身上、两条腿并成一块」。
  改这几个参数后**必须反渲染到 400px 目视检查手缝、腿缝**（50px 下 0.3 个 viewBox 单位的缝看不出来）。
- 全部按附录 B 原图（「禁止通行」是**圆环 + 横杠**；「服务中心」用 p45_08 柜台版，
  p46 那版画的是男+女，等于厕所）。

### 11.5 背景与落板配色

- **背景彻底单色**（用户拍板 2026-11-01）：`shanghai/Background.tsx` **已删掉 `MultiRowBackground`**，
  只留 `BackgroundBox`（一个 div 直接铺 `backgroundColor`，`position: relative` 给绝对定位的牌面用）；
  所有组件 props 里**没有 `background2`**，编辑器只给一项「背景色」。
- **背景色 = transparent 体系**（用户 2026-11-04 改判，推翻了 2026-11-01 那版）：
  上海从「落板固化板色」那一档移出，和成都 / 香港 / 北京旧 / 广州同档 ——
  `GuideBoard.tsx` 的 `bakeDropColors` 里 `followsBoardColor` 现在只有 `0 / 3 / 5`，
  上海(6)、广州(7) 都走 `else` 分支：落板把 `background` 写成 `colors.transparent`，
  组件默认值也是 `colors.transparent`。间距 / 空格 / 分隔线照旧永远透明、不固化。
- 面板文案**不带单位注释**（「字距」不写「（em）」，「尺寸」不写「（px）」）；
  「线路色（下段）」不写「可空」（填成和上段一样就是单色）。

### 11.6 i18n

键布局 `themes.shanghai.*`（`displayName` / `components.<Comp>.props.*` / `colors.*`），
11 语言全量。语言包唯一真源是 `public/locales/<lang>/translation.json`（11 份都要同步加键）；
简中不再有打包兜底副本，改完刷新即可，没有第二处要同步。

### 11.7 上海主题的坑

- **文字按墨迹对齐**：中文与拉丁的 side bearing 不同，按排字原点对齐会让英文探出 1–2px
  （左对齐探左、右对齐探右）。`define/text.ts` 用 canvas `actualBoundingBoxLeft/Right`
  取墨迹范围，`inkShift()` 按墨迹边缘对齐；`BigZh`/`BigEn` 的上下居中同样用
  `actualBoundingBoxAscent/Descent`（`offsetY = 0` 时墨迹正中，不再是 est 0.88em）。
- **`BackgroundBox` 必须 `position: relative`**：删掉 `MultiRowBackground` 后 `TextLineNum`
  的牌面靠绝对定位摆位，父层没有定位上下文就会跑到画板外面。
- **Semi 的 `Select.Option` 只认 `label`**：传给 `children` 会被忽略 —— 图标下拉的 18px 预览
  必须塞进 `label`（ReactNode）。下拉**不要搜索框**（用户要求）。
- **拐弯箭头镜像顺序**：CSS 变换从右往左生效，正确写法是 `rotate(...) scaleX(-1)`
  （先镜像再旋转）；写反会得到错的方向。拐弯方向表单项按 `shape` 互斥显示。
- **箭头不是「实心三角 + 台阶肩」**，是 **V 形人字臂 + 矩形杆**（臂外端竖直平切、下沿斜收回杆侧）。
  **标准里没有 90° 弯折箭头**：图 54 那条是直行右箭头；`TurnRightGlyph` 是按同一套比例
  构造的（折角取 180° 调头箭头的内外半径）。要「严格照抄图 54」就用 `RightArrowGlyph`。
- **图标源位图只有 ~48px**：票据类细线（`ticket_service` / `ticket_office`）描摹后比源图略粗，
  是分辨率上限，不是参数问题。
