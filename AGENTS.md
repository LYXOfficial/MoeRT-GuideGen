# AGENTS.md — 交接文档

> 最后更新：2026-12-07（**大瘦身**：各主题细节拆到 `agents/<主题>.md`，本文件从 80KB 降到 ~30KB）。
>
> **本文件只留跨主题必读的结论与指针**。要动某个主题，**先读对应的 `agents/<主题>.md`**：
> `beijing`（新版 + 旧版 + 矢量提取管线 + 参考资料）/ `shanghai` / `tokyo` / `guangzhou` /
> `singapore` / `shenzhen`。中国铁路（cr）细节就在本文件 **§16**。
>
> ⚠️ **章节编号是稳定的，不要重排** —— `agents/*.md` 与代码注释里有几十处「见 §7 铁律 ②」式的引用。
> 留空号的节（§5 / §6 / §9）内容已并入 `agents/beijing.md`。

---

## 1. 项目与命令

轨道交通导视牌 Web 编辑器（React 18 + TS + Vite 7 + Tailwind v4 + Semi UI + @dnd-kit + modern-screenshot + i18next，pnpm）。

```bash
pnpm exec tsc -b                          # 类型检查（每步必跑）
pnpm exec biome check <files>             # lint（项目没有 eslint，pnpm lint 不可用）
pnpm build                                # 产物构建（每步必跑）
pnpm dev                                  # 开发服务器（5173 端口，常有常驻实例，改完刷新即可看）
```

- 背景色等视觉验收依赖 5173 的热更新，改完组件让用户刷新查看即可。
- 每完成一个改动都要 `tsc -b` + `biome check` + `build` 三绿。
- **`pnpm-workspace.yaml` 里的 `verifyDepsBeforeRun: false` 不可删除**：pnpm v12 默认会在 `pnpm exec`/`pnpm build` 前校验 `storeDir`，沙盒内看不到外部 `/media/Coding/.pnpm-store` 会误判 `Unexpected store location` 并清空 `node_modules` 触发断网死等。
- 除非用户在这一轮明确要求，否则不要擅自 `push`，依情况可以 `commit`。

## 2. 当前进度

- ✅ **伦敦地铁**（2026-12-08）：`themes/london/`，**THEME_INDEX = 11**，10 组件（含双行容器）。
  编辑器同轮追加**整板内边距**（`boardPaddingX` / `boardPaddingY`）。要点见 **§17**。
- ✅ **中国铁路**（2026-12-07）：`themes/cr/`，**THEME_INDEX = 10**，10 组件 + 双行容器。
  范围只做悬挂吊牌 + 站名牌。要点与坑见 **§16**。
- ✅ **深圳地铁**（2026-12-06，次日按实拍返工一轮 + `OperatorLogo`）：`themes/shenzhen/`，**THEME_INDEX = 9**。见 `agents/shenzhen.md`。
- ✅ **新加坡 MRT**（2026-11-13/14）：`themes/singapore/`，**THEME_INDEX = 8**，13 组件 + 双行容器。见 `agents/singapore.md`。
- ✅ 北京新版（3）/ 北京旧版（4）/ 东京（5）/ 上海（6）/ 广州（7）均已完成并三绿。见 `agents/*.md`。
- ✅ 重庆 / 成都「文字」支持中英字号分设、中英行距（基线距）、上下偏移（**正数向上**）、`alignV`；
  老档由 `MIGRATIONS[2]` 补字段（编辑弹窗读 props，不补就是空输入框）。
- ✅ 成都线路标新增「2026」风格（`variant: block`），老档 `MIGRATIONS[5]` 补 `classic`；
  成都图标「显示文本」开关（图形缩到 38、下方中 9 / 英 6 小字）。
- ✅ 北京新旧主题都拆出「文字线路标」（薄包装 `lineId=""`，type 字符串不变，老存档照旧）。
- ✅ 编辑器交互（拖拽/点按判定、触屏长按、小元件热区、删除区可见矩形、菜单稳定性、整页缩放禁用）。
- ✅ 全应用深浅色模式、多存档管理（`utils/archiveStore.ts` + `ArchiveDialog.tsx`）。

## 3. 主题架构契约（新主题必须遵守）

1. `src/components/themes/themereg.ts` 的数组**顺序即 THEME_INDEX**（当前 12 项）：
   `chongqing 0 / chengdu 1 / hongkong 2 / beijing 3 / beijingOld 4 / tokyo-metro 5 / shanghai 6 / guangzhou 7 / singapore 8 / shenzhen 9 / cr 10 / london 11`。
   新增主题要同步：`themereg.ts`、`Background.tsx` 里的 `THEME_INDEX` 常量（取色器用它读色板）、
   `GuideBoard.tsx` 的 `bakeDropColors` 分支（哪些主题落板固化板色）、`DraggableItem.tsx`
   的 Spacing/SpecLine 注册、11 个语言包（`public/locales/<lang>/translation.json`，唯一真源）。
2. 每个组件文件导出形状：`XxxProps`、`xxxDefaultProps`、`xxxEditorConfig(t): EditorConfig`、
   组件上挂静态 `Xxx.getEditorConfig = t => xxxEditorConfig(t)`。
3. **`Spacing` 和 `SpecLine` 必须在 `src/components/DraggableItem.tsx` 里注册**
   （每个主题各 import 一次，用于 `isSpacing`/`isSpecLine` 判定：flex:1 拉伸、z-index 10、
   透明热区）。新主题不加这两行，间距组件和分隔线就会交互异常。
4. 背景统一用 `Background.tsx`（beijing 目录）导出的 `MultiRowBackground`（background /
   background2 用 hard-stop 线性渐变上下分色，避免 1–2px 接缝），以及
   `backgroundFormItems / foregroundFormItem / numberFormItem / textFormItem / weightFormItem /
   digitFormItem` 表单项工厂。
5. 文字工具在 `beijing/define/text.ts`：`weightCss(TextWeight|number)`（`fontZh(500,…)` 传
   数字也行）、`fontZh/fontEn(weight,size)`、`measureText`、`normalizeSvgLine`（SVG 空白预处理，见 §7）、
   `useFontsReady`（云端字体就绪后再量宽）。
6. 图标字形统一走 `beijing/icons/glyph-types.ts` 的 `GlyphProps { color, secondary?, ground? }`
   + `GlyphBox`；所有 `*-real.tsx` 是脚本生成的**真实 PDF 矢量**，不要手改坐标。
7. i18n：`public/locales/{zh-CN,zh-HK,yue-HK,en-US,ja-JP,ko-KR,ru-RU,de-DE,fr-FR,es-ES,pt-PT}/
   translation.json` **11 语言必须同步**（新增键 11 份都要加），
   键布局 `themes.<主题>.components.<Comp>.props.*` 与 `themes.<主题>.common.*`。
   写入方式：Python `json.load(object_pairs_hook=OrderedDict)` 改完 `indent=2 + 末尾换行`（保持既有格式）。
   校验：递归比对 11 份的键路径集合是否一致。
8. **组件背景要铺满整行 64px**（高刚好 64，与相邻组件对齐），内容才能按比例缩放居中 ——
   ExitNum 曾因背景盒跟着缩到 57.6px，与出口图标相邻时上下露出 3.2px 台阶。

## 4. 北京地铁（新版 / 旧版）—— 细节见 `agents/beijing.md`

原 §4 文件与关键常量、§5 矢量提取管线、§6 参考资料链接、§9 旧版主题**全部移入 `agents/beijing.md`**。

**唯一必须记住的两条**：
- **禁止凭空造型**。所有图形必须从原始 PDF 矢量提取（`pdftocairo -svg` → 抽单元格 → `gen_batch.py`
  生成 `icons/*-real.tsx`）。整条管线、preset、页码对照表都在 `agents/beijing.md`。
- ⚠️ **这些文件是用户亲手调过的，只能用 `edit` 做最小 diff，禁止整文件重写**：
  北京新版 `LineNum.tsx` / `Text.tsx` / `DualText.tsx` / `LoopNextStation.tsx` / `ExitNum.tsx`；
  广州 `LineBadge.tsx` / `Direction.tsx` / `ExitNum.tsx` / `Text.tsx`；新加坡 `PlatformNum.tsx` /
  `Text.tsx` / `LineCaplet.tsx` / `StationName.tsx` / `ExitBadge.tsx` / `ModeLogo.tsx` / `LineBand.tsx`；
  上海 `LineNum.tsx` / `TextLineNum.tsx` / `Text.tsx` / `BigZh.tsx` / `BigEn.tsx` / `NumAlphabet.tsx` /
  `DualText.tsx` / `SpecLine.tsx`；`chongqing/NumAlphabet.tsx`（Frutiger，**不许 revert**）。
  具体常量值见各主题的 `agents/*.md`。

## 5. 矢量提取管线

→ 已并入 `agents/beijing.md`（原则见 §4）。

## 6. 北京地铁参考资料（链接全录）

→ 已并入 `agents/beijing.md`。

## 7. 踩过的坑（改前必读）

**测量与渲染**
- SVG `letterSpacing` 无单位 = px；宽度 = `measureText + spacing × (字符数-1)`。
- `fontZh(500,…)` 曾因 `WEIGHT_VALUE[500]` undefined 得到 `"undefined 11px…"` → 回退字体 → 量宽偏小、
  文字被裁。`weightCss` 现已接受数字；**字号数字要同时喂测量和 fontWeight**。
- `<text>` 默认 `xml:space="default"` 会折叠空格但 `getBBox()` 按原串计宽 → 「空格不算宽/盒子变长」。
  统一走 `src/utils/svgText.ts` 的 `normalizeSvgLine`（只把制表/换行换空格，**首尾空格保留**）+
  `xmlSpace="preserve"`；判空仍用 `.trim()`。
- 中文 ink ≈ 0.88em、拉丁 cap ≈ 0.716em，基线按 ink 推，别用 fontSize 居中。

**图标 / 视图箱**
- 宽扁图形塞进方形 viewBox 会被 letterbox 缩小 → 生成脚本带 `tight_viewbox`。
- PDF 里格子的白色底盘要从字形里剔除，否则整块白底；`ROLE_OVERRIDE` 可按图标换角色槽。
- **描摹位图时要把标准图例的「框角引线小勾 / 圆角外框」一并剥掉**（中国铁路 18 个图记里有 16 个
  中招），否则 viewBox 被框撑大、图形在符号框里偏小 ~19%。

**布局 / CSS**
- 组件盒高必须 64px 铺满整行（ExitNum 曾缩到 57.6px 露台阶）。
- 画板左右**不能留 1px 内边距**；行首/行尾组件要 `flushLeft/flushRight`（不给 −1px 负边距），
  否则被 `overflow:hidden` 裁 1px、露底板色。行容器 `overflow` 要两轴 `hidden`。
- 行间背景接缝用 `MultiRowBackground` 的 hard-stop 渐变，别用两个 div。
- 组件虚线框 `outlineOffset: -2px` 画在盒内（否则压住行边界，看着像「关不掉的白缝」）。
- `body` 高度用 `100dvh`，否则移动端地址栏收放整页跳。
- **移动端画布适配**：外层 `translate` 是**屏幕像素**，算可见带位移**不要再除以 zoom**
  （旧代码除了，窄屏/宽画板一开抽屉画布就被推出顶部看不见）；画板中心要减 `(容器高 − 画板高)/2 × zoom`。
  自动适配只在**进入移动端布局**时做一次（用户已动过视图则跳过延迟那次）；**开关抽屉不再重新适配**——
  打开只做最小平移把画板露到抽屉上方、收起滑回原位，缩放全程不变。抽屉高度按设备算
  （`computePaletteMaxHeight`：约 56% 视口、180–560px，给画布留 ≥22%/140px），别写死 `50vh`。
- **底板配色铁律（用户逐条拍板：拖上去就定死）**：新拖入组件在落板那刻把当前生效色写进 props
  （`bakeDropColors`），之后改板色**绝不回头覆盖已上板组件**；渲染层只原样渲染，禁止按板色回写。
  只有侧栏新拖入才固化（`fresh` 参数），板内搬家原样搬运。细则：
  ① 间距/空格/分隔线全主题背景永远透明且不固化板色；
  ② **transparent 体系**：成都 / 香港 / 北京旧 / 上海 / 广州 / **中国铁路(10)** —— 组件 background 默认
  transparent，落板也一律写 transparent（`bakeDropColors` 的 `else` 分支），板色永远不进组件。
  `followsBoardColor` **只有 0 / 3 / 5**，别往里加；
  ③ **固化板色体系**：重庆 / 北京新 / 东京 —— 保留局部默认，全局板色有设定才覆盖；
  ④ 前景色全局覆盖局部、**默认色不能为空**；⑤ 其它默认值不介入；
  ⑥ 透明一律用各主题 `colors.transparent` 常量，禁写字面量。
  **成都图标（`themes.chengdu.components.Icon`）的颜色拆成三个**（v4 起）：
  `foreground` = 底板（那个圆角方块）、`iconFill` = **图形本身的颜色**、`background` = 图标外圈那层底衬。
  以前 `background` 一个字段同时当「底衬」和「图形色」用，被固化成 `transparent` 后挖空处露出下面的底板
  → 整个图标变成一块纯色方块（d83bf6c 就是这么坏的，用户报过「所有图标都变成方块」）。
  拆分后 `background` 恢复成真正的底衬（成都那档：透明/跟板色），`iconFill` 不参与底板配色固化。
  同理：**任何主题都别把「线路色 / 徽章底色 / 牌面底色」命名成 `background`** —— 那个键会被落板配色覆盖。
- `background` / `background2` 必须成对处理（北京两行分色，只改一个 = 只有第一行变）。自查：
  `grep -rn '"transparent"' src/components/themes/ | grep -v define/colors.ts`（应无输出）。

**dnd-kit / 编辑器交互**
- `{...listeners}` 之后写同名 `onPointerDown` 会**覆盖** dnd-kit 监听 → 拖不动；要用 capture 变体。
- 但 `onPointerUpCapture` **绝不能 stopPropagation**（PointerSensor 在 document 等 pointerup，
  掐断会「点一下就开始拖」）。
- 触屏拖完浏览器补发兼容性鼠标事件会误触「点按」→ 用 pointer 事件 + `hasMovedRef(>10px)` 判定；
  菜单外部关闭用 mousedown + 400ms 宽限期 + Semi 浮层白名单。**不能用 pointerdown 做外部关闭**
  （绕过 Semi 只拦 mousedown 的保护，选个下拉整个菜单就没了）。
- TouchSensor 长按**只给组件列表卡片**，画板组件要摘掉 `onTouchStart`。sensors：
  `PointerSensor distance:8` + `TouchSensor delay:250 tolerance:8`。
- `margin: 0 -1px` 压接缝 + hover z-40 会盖住分割线 → 透明热区 `hitPad`（补到 14px/zoom）
  + `.guide-item-hit-expand z-50`。
- 删除区 droppable 用**可见矩形**（`visibleRect.ts` + `data-trash-root`），否则「拖出画布」误判成删除。
- 拖到双行容器边缘时 collision 可能清空 `pool` → `pool[0].id` 白屏（已加空兜底；**改 collision 前先读双行容器那节**）。
- DragOverlay 位移要除以真实屏幕缩放；`DraggableItem` 用 `useLayoutEffect`+ResizeObserver 绘制前量。
- **幽灵的配色注入只给「从侧栏拖入」的**（`renderDragPreview(item, fromBoard)`）：板色只在新组件
  落板那一刻 `bakeDropColors` 写进 props，板内搬家是原样搬运，所以画板上的组件拖起来必须原样显示
  自己的 props。否则改过底板前景色之后，板上明明是黄色的号码，幽灵却变成白色（用户报过）。
- 拖拽期间忽略画布手势；document 上非被动 `touchmove` preventDefault；viewport 已禁整页缩放。

**画板行序拖动（`GuideBoard.tsx` 的 `.row-drag-handle`）**
- 每行左侧一个把手（`position:absolute; right:100%`，挂在画板外、**不占行内布局**），只在 rows 数 > 1 时出现；
  类名 `row-drag-handle guide-item-hint`，导出流程按 `guide-item-hint` 过滤，**不会烘进导出图**。
- 换序是「让位」动画（**没走 dnd-kit**，怕和行 droppable 的 `row1..rowN` id 打架抢 collision）：
  被拖行 `translateY` 跟手，其它行按目标位整体平移一格（160ms 过渡），松手才 `arrayMove`。
- **位置判定必须用 `offsetTop/offsetHeight`（局部坐标、不含 transform）**：用 `getBoundingClientRect`
  会把正在过渡的行当成真实位置，目标位会抖。
- 行块 = 行 + 它下面的分隔线（`data-row-wrap` 是 `flex-direction: column` 的外层），这样让位时分隔线
  跟着行一起走；行块高度不同（末行没有分隔线），落位偏移要按 `arrayMove` 之后的新顺序重新累加，否则会差 5px。
- 存档：行序就是 `rows` 数组顺序，换序只改 state，**松手才 `onConfigChange(true)`**
  （经过 500ms 防抖 → 落盘 + 记一次撤销），拖动中间态不进历史；撤销/重做、导出、多存档都自动跟随
  （已实测：拖完 Ctrl+Z 回原序、Ctrl+Shift+Z 再换回来）。
- 拖拽路径实测 60fps（4 行 × 3 组件，最长帧 16.8ms）：**不要**在 pointermove 里做
  `getBoundingClientRect` 之类的强制布局读，也别每次 move 都改 DOM 结构。
- **行把手拖起来的悬浮行要铺「当前底板色」**（`boardBackground ?? 主题默认背景色`）：
  行里组件背景多半是 `transparent`，不铺底衬拖出画板边缘 / 压到别的行上会透出页面灰底。
  **组件拖拽的 DragOverlay 幽灵不要铺底板色**（用户明确要求：只有行把手拖动才铺，
  组件幽灵保持主题默认背景色 + 默认前景色），别「顺手统一」成底板色。
- 悬浮行 / 落位中的行 `z-index` 要用 **200**：行里的组件自己带层级（`.guide-item-frame:hover`
  是 40、小元件热区 `.guide-item-hit-expand` 是 50），中间没有别的层叠上下文，
  所以 30 会被下面的行反盖住（用户反馈「下面的却盖住了悬浮行」）。

**双行容器（成都 `TwoRowContainer`，Frame 复用同一套契约）**
- 宽度 `W = max(30, minWidth, 最宽行跨度 × 0.5 + 1)`；两行等宽；内层 `.two-row-inner` 宽写死
  `W / SCALE` —— **间距能撑开的前提就是内层有确定宽度**（fit-content 时间距必收成 0）。
- 量宽用**子元素实际占据区间**（`max(offsetLeft+offsetWidth) − min(offsetLeft)`），不能累加 offsetWidth：
  `-1px` 压接缝会被逐条算成宽度，条目越多右边空得越多。
- 文本组件宽度来自 `getBBox()`；**只 await 一次 `fonts.ready` 会留残影**（远程中文字体后到），
  现改为 首量 + `fonts.ready` + `loadingdone` + 60/240/800ms 重试。
- 间距（`flex:1`）不算进自然宽；`data-guide-spacing` 跳过它，且**要把该行所有间距的 offsetWidth
  从跨度里扣掉**（否则容器每周期 +1px 无限变宽）。
- `.two-row-inner` 必须 `alignItems: stretch`（间距是 height:100%，父级 center 就塌成 0）。
- 落点：**行尾一律算「追加到这一行」**；只有左端 `min(20px, 宽×0.15)` 判「插到容器前」；
  行级命中（带 containerId/rowIndex）要排在裸容器前，否则拿不到 rowIndex 会静默退回主行。

**浮层贴边**
- 编辑弹窗带 `anchor`：右侧放不下**翻到左侧**；下方溢出上移贴边。
- 颜色面板要连跟 ~90 帧纠偏，写 CSS 独立属性 `translate`（`transform` 被 Semi 入场动画占用），
  **每帧先清自己的 translate 再量**，否则来回振荡。
- `utils/portalClamp.ts` 两个必踩坑：① 写 `translate` 会触发自己的 MutationObserver → 死循环
  （用重入锁 + `takeRecords()` + 差 <0.5px 不写）；② Semi 未显示浮层停在 `(-9999,-9999)`，
  见到 <−5000 的哨兵只清自己的 translate 就跳过。
- 间距/空格命中热区按**屏幕宽**判（`offsetWidth × zoom < 14`）。

**导出图片**
- 宽高都能改、按画板原始宽高比联动；打开时**从 DOM 现量**（`guide.offsetWidth/clientHeight`），
  不用 App 上报的 `guideHeight`（ResizeObserver 只在挂载时认一次节点，会失联给旧值）。
- 默认 **2×**、不乘 DPR；倍率 `0.5…16`、step 0.5。高度基准取 `clientHeight`（行数×64），导出时去掉边框。
- **不能改真实节点的 transform**：modern-screenshot 克隆会丢 `transform-origin` → 内容整体偏移/空白。
  正确做法：`transform: scale(宽/画板宽)` + `transformOrigin: "top left"` 放进 `domToPng` 的 `style`。
  `width` 选项只改克隆根盒子，子元素宽度不重排；别再叠加 `scale` 选项。
- 画板边框**不能删**（`border:none` 会让内容偏 (−2,−2)）→ 用 `borderColor: transparent` 保留占位。
- 实测 1× 导出与画板**逐像素一致**；modern-screenshot 会内嵌全部 @font-face 子集
  （Noto Sans SC ≈1010 条、SVG ~69MB、首次 10s+），导出超时优先从这里下手。

**工程 / i18n**
- `pnpm lint` 不可用；用 `pnpm exec biome check`。
- `docs/` 整体 gitignore，原始素材不入库；locales 保持 2 空格缩进 + 末尾换行，别整文件重排。
- **繁体是 zh-HK**（旗标 🇭🇰）：港式用「綫」不写「線」、「裏」不写「裡」、「分頁」；
  **zh-TW / zh-Hant / zh-MO 全部路由到 zh-HK**（`routeLanguage()` 是唯一入口，别名码要在
  `supportedLngs` 里，否则 i18next 过滤阶段就回落成 zh-CN）。**别建 zh-TW 目录。**
- **11 语言**：zh-CN / zh-HK / yue-HK / en-US / ja-JP / ko-KR / ru-RU / de-DE / fr-FR / es-ES / pt-PT。
  `Header.tsx` 的 `languages` 顺序 = 菜单顺序，`i18n.ts` 的 `supportedLngs` 必须同步；
  俄语要 `_one/_few/_many/_other`，其余 `_one/_other`，中文只有 `_other`。
- **Blueaka 是 GBK 字体**：「é/è」和西里尔字母都是全角 → `global.css` 已按 `html[lang]` 给
  ru/de/fr/es/pt 换系统字体；**新增拉丁/西里尔语言必须加进那条选择器**。
- **11 语言（含简中）全部走 `public/locales/<lang>/translation.json` 后端加载**，唯一真源就是那里，
  改语言只改这一处。简中**不再**内联进 bundle（原来的 `src/locales/zh-CN.json` 副本 + `resources` +
  `partialBundledLanguages` 已删，2026-11-07 由用户决定）：`public/` 不能被 JS import，内联就得复制一份
  再手工同步，漏同步界面就显示裸 key —— 别为了省一次 locale 请求把它加回来。
- 「组件虚线框」开关在**侧栏主题下方**（别挪回顶栏，法德俄标签会把顶栏顶爆）。
- 版本号徽标：`v26.10.30.127` = `v`+日期+总提交数（`vite.config.ts` 的 `__APP_VERSION__`）；
  dev 固定 `v.dev`。生产按序取：**写死的仓库** `LYXOfficial/MoeRT-GuideGen` 的 GitHub API
  → 本地 `git rev-list`（浅克隆先 unshallow）→ `v.dev`。**仓库名必须写死**，从 `git remote`
  解析在镜像/浅克隆下会静默失败。私有仓库构建配 `GITHUB_TOKEN`。

**深色模式 / 多存档 / 存档版本号**
- 深色：`html.dark`（Tailwind）+ `body[theme-mode=dark]`（Semi），`useDarkMode.ts` 管状态，
  `index.html` 首帧内联脚本防闪白；覆盖内联色**不能用 `!important`**（会盖掉导出用的
  `borderColor: transparent`，画板边框改走 `--guide-board-border-override`）；Semi Slider 把手要单独压暗；
  深色 hover 覆盖写在 `@media (hover: hover)` 里。
- 多存档：`guide-archives`（索引）+ `guide-archive:<id>`（每档一份 SaveData）；自动保存只写活动存档，
  切换/导入期间 `suspendSaveRef` 冻结；导入支持多选 + 全页拖放（`dragover` 必须 preventDefault）、
  逐文件校验并给出定位（`findBadSaveItem`）；导出全部存档打 zip（`utils/zip.ts`，无第三方依赖）；
  崩溃页导出是纯 HTML 弹窗，不依赖 Semi / React。
- 撤销/重做：历史放 `useRef` 同步读写，`normalizeHistoryState`（剥 element）+ `stableSerialize` 比内容，
  还原期间 `pause/resume` 挡过渡态，还原后关掉属性弹窗。**根因**：还原用 `{key, ...props}` 重建
  element，`JSON.stringify` 不相等 → 被当新操作 push 并 `splice` 掉 redo。
- 存档版本号：唯一取值点 `saveMigrations.ts` 的 `LATEST_SAVE_VERSION`；`isSaveData` 校验用**区间**；
  **追加式改动不升版本号**，破坏性改动才升 + 在 `MIGRATIONS` 里补迁移（迁移结果不写回 localStorage）。
  当前 **8**：
  `MIGRATIONS[1]` 把北京旧版 `Text` 的旧 `letterSpacing` 拆成 `letterSpacingZh/En`（老值双份回填、旧键删除）；
  `MIGRATIONS[2]` 给重庆 / 成都 `Text` 补 `fontSizeZh/fontSizeEn/lineGap/offsetY`（渲染层本来有兜底，
  但**编辑弹窗读的是 props**，不补就显示空输入框），并按**当时的**默认值补 `digitMode: "prominent"`
  （这个键是后来才加的，以前只有「突出」一种行为；现在的默认是「持平」，不能拿它去填老档）；
  `MIGRATIONS[3]` 把成都 `Icon` 的 `background` 拆成 `background`（底衬：透明/板色）+
  `iconFill`（图形色：老 background 是真颜色就搬过来，否则成都 `exitbackground`）；
  `MIGRATIONS[4]` 给重庆 / 成都 `Text` 补 `alignV: "center"`（同一套 `fillTextLayoutDefaults`，v2→v3 也用它）；
  `MIGRATIONS[5]` 给成都 `LineNum` / `LineText` 补 `variant: "classic"`（新老档都按经典渲染，
  2026 风格要手动切；载入时也幂等补一次，覆盖「文字线路标后加」造成的空字段）；
  `MIGRATIONS[6]` 把北京新 / 旧四种线路标（`LineNum` / `TextLineNum` / `Line`）的 `colorKey`（色板键）
  改成 `color`（hex）：线路色不再是「只能选色板常量」的下拉，而是跟其它颜色字段一样的自由色
  （编辑器走 `CustomColorPicker`，常量也换算成 hex）；老档按键查各自色板还原成 hex，颜色不变；
  `MIGRATIONS[7]` 把国铁 `Digit`（旧 `widthMode: "fit" | "block"`）与重庆 CRT / 成都 `NumAlphabet`
  （旧 `type: "fit" | "block"`）迁为自定义左右边距 `padLeft` / `padRight`（重庆/成都 `block → 24, fit → 5`；
  国铁 `block → 24, fit → 3`），旧键删除，v8 载入时亦幂等兜底。
  三条都走同一个 `mapRowItems`，递归进容器 `props.children`；空串也当「没设」；rows 形状不对时原样
  留下给 `isSaveData` 拒收。**另外这个拆分在 `migrateSaveData` 里每次载入还会跑一次**
  （`splitChengduIconColors`，幂等：`iconFill` 已有有效颜色就跳过）——早期 v4 存档只跑过
  「补颜色」那版迁移，缺 `iconFill`，靠这一步补。
  索引 `INDEX_VERSION` 是另一套，版本不匹配会 `return null` → 「存档全部消失」，改它必须补迁移。
- **多标签互斥 / 强制接管**（`src/hooks/useTabConflict.ts`）：有 Web Locks 走它；无锁环境走
  `localStorage` 心跳兜底（`moert-guidegen-editor-lock`，1s 一跳 / 2.5s 过期，抢锁先写、120ms 回读校验）。
  拿不到锁弹全屏层并冻结保存；「强制接管」靠 BroadcastChannel 让原标签 `yieldLock()` 转入封锁
  （**被封锁后不再抢锁**，否则接管方永远抢不到）。**写冻结看 `locked` 而不是 `conflict`**；
  封锁闩用模块级 `lastBlocked` 扛 HMR；接管 6s 失败要重弹冲突层。两标签页必须**同源**才互斥。

## 8. 用户反馈（历史 36 条已全部落实，细节见 git log）

保留仍有指导意义的结论（其余要么已并入 §7，要么是一次性问题）：
- **一次只做他说的那件事**：他要的是「抄参考」，不是我的再创作（第 1 条整轮返工的教训）。
- 尺寸/比例一律**先量像素再动手**，回复里给测量表；「大概差不多」会被打回。
- **版式一律照标准/官方的图例逐像素量，不要拿通用规则去推**（中国铁路主题在这上面翻过两次车，见 §16）。
- 出口长B = 出口长A **换色**（白底绿字），不是另画一套大字。
- 出入口编号：字母数字**一对一**，卡片式编辑器（同成都 StationNumber），不要括号说明。
- 不要 `South-West`，要 `Southwest`（只首字母大写）。
- 删除非空行要二次确认；总行数 >1 时第一行也要有减号。
- 「填充→间距」「空白→空格」是用户亲自改的名，别改回去。
- 导出「字体有细微差别」不是字体问题，是导出流程（origin 丢失 / border 盒 / 倍率），见 §7。

## 9. 北京旧版（2015 / 经典样式）主题

→ 已并入 `agents/beijing.md`（`themes/beijing-old/`，THEME_INDEX 4，key `themes.beijingOld`）。

## 10. 协作方式（重要）

- **用户会并发手改文件**：改前必读、用 `edit` 最小 diff、绝不整文件重写（手调文件清单见 §4）。
- 用户习惯「发截图 + 一句话」，先用 PIL 量像素再动手，数值要有出处（PDF pt、a 模数、
  截图实测），修完在回复里给出测量表。
- 视觉验收靠 5173 热更新；每次改动结束跑三件套（tsc / biome / build）。
- **小改动不要反复开浏览器验证**（用户明确提过）：改个文案、翻译键、按钮顺序、加一个 key 这类，
  跑完三件套直接回报改了什么就够，验收交给用户刷新看。只有「像素几何 / 布局塌陷 / 拖拽落点」
  这类光看图就能看出问题的改动，才做**一次**针对性实测（量一对数字或截一张图），
  不要为了验证去重建场景、连点几十次、反复 reload —— 有那时间早该去改下一处了。
  另一个 agent 并发改文件时尤其别硬耗：dev server 被它改崩了，验证必然超时，直接收手。
- 图标几何永远走提取管线，别手绘。
- **本文件有 64KB 指令预算**（DSH 只加载前 65536 字节，超出部分模型看不到）。
  细节一律放 `agents/<主题>.md` 或 `docs/<主题>/notes/`，**本文件只留跨主题必读的结论与指针**。
  新增主题章节前先看本文件还剩多少余量。
- 不要在根目录新建任何测试文件/临时文件/截图文件/占位文件（`.playwright-mcp/` 下的文件除外，
  它们是被 gitignore 了的），应该放到系统的 temp 目录，如 `/tmp/`、`C:\Users\xxx\Appdata\Local\temp`。

## 11. 上海地铁主题 —— 细节见 `agents/shanghai.md`

key `themes.shanghai`，**THEME_INDEX = 6**。规范来源：上海市地方标准 **DB31/T 1104**
《城市轨道交通导向标识系统设计规范》（2018 首发，2025-11 修订征求意见稿）。
**没有公开的 VI 包**：标准正文 + 附录 A（线路色）+ 附录 B（图形符号）+ 附录 C 就是全部素材，
附图是 **150 ppi 位图**，**图标只能描摹**。12 个组件、24 组线路色、28 个图形符号、全部坑
（文字按墨迹对齐 / `BackgroundBox` 必须 `position: relative` / 拐弯箭头镜像顺序 / 箭头是 V 形人字臂）
都在 `agents/shanghai.md`。

## 12. 东京地铁主题 —— 细节见 `agents/tokyo.md`

key `themes.tokyo-metro`，**THEME_INDEX = 5**。**只研究长条横幅**（竖排方向牌、带地图的出入口総合案内、
现场临时贴纸一律不作参考）。16 组件、157 项官方图记、73 条线路色。
**最大的坑**：`GuideBoard` 曾有两处写死 `includes('TwoRowContainer')`，Frame 不含该子串 →
「拖进去没反应 / 框内排序空转」都表现为**静默无操作**；现统一用 `isContainerItemType()`，
**新增容器件必须检查该谓词覆盖的每一处**。其余见 `agents/tokyo.md`。

## 13. 广州地铁主题 —— 细节见 `agents/guangzhou.md`

key `themes.guangzhou`，**THEME_INDEX = 7**。**范围（用户反复强调）：只做悬挂吊顶导向牌** ——
站名墙、PSD 抬头带、导向柱、柱身字、站台电视、屏蔽门附近的「外环/内环」那一套**一律不做**。
13 组件、25 条线路色、39 个 GB 图记。**transparent 体系**。
坑：线路标**只有中英两行**（没有数字档）；箭头 SVG 尺寸必须走内联样式；组件左右要留 3px。
其余见 `agents/guangzhou.md`。

## 14. 新加坡 MRT 主题 —— 细节见 `agents/singapore.md`

key `themes.singapore`，**THEME_INDEX = 8**。一手资料：LTA《Transit Signage Manual》Vol 1
（2025-08，186 页，InDesign 矢量，规范级）。13 组件 + 通用双行容器、25 个官方图记、14 种官方箭头、
**LTA Identity 字体**（自官方 PDF 提取，版权归 LTA / URW++，仅本地研究用）。
**官方矢量优先**（Caplet / Logo / 箭头 / 门框 / 图记全部来自手册或官方 App），**别按照片手绘**。
其余见 `agents/singapore.md`。

## 15. 深圳地铁主题 —— 细节见 `agents/shenzhen.md`

key `themes.shenzhen`，**THEME_INDEX = 9**。官方没有公开的 VI / 导视手册，版式比例、圆角、描边与字重
**逐像素实测自现场实拍**（黄贝岭、岗头、荔湾门等站）。**实体牌没有白底**（白底站名牌 / `band` 变体已删）。
7 个牌面组件 + 间距/空格/分隔线 + 双行容器 + **深圳地铁标志 `OperatorLogo`**（无底版，官方 VI 原图矢量化）。
全部关键常量（逐像素实测值）、坑、遗留项都在 `agents/shenzhen.md` —— **改深圳前必读**。

## 16. 中国铁路主题（国铁集团 / China Railway，2026-12-07）

- key `themes.cr`，**THEME_INDEX = 10**，代码 `src/components/themes/cr/`；同步过 `themereg.ts`、
  `Background.tsx` 的 `THEME_INDEX`、`DraggableItem.tsx` 的 `CrSpacing / CrSpecLine`、11 份语言包；
  `bakeDropColors` 走 `else`（transparent 体系，**别把 10 加进 `followsBoardColor`**）。
- **唯一权威**：国铁集团《铁路客运车站标识系统暂行技术条件》铁总运〔2017〕7 号 / TJ/KH 023—2017（125 页）。
  资料 / 实测 / 方案在 `docs/cr/`（`notes/00_任务边界与实现方案.md` 是总纲）。
- **范围**：只做悬挂吊牌 + 站名牌。站名大字（建筑立面立体字）、LED 动态屏内容、竖排方向牌**都不做**。
  站名牌**不单独做组件** —— `Text`（`align: center`）+ 画板底色。
- **组件（2026-12-07 大幅精简后）**：`Digit / Clock / LedScreen / Arrow / Icon / Text /
  SpecLine / Spacing / Blank` + 通用双行容器。
  当日按用户要求**删掉**：`CoachPos`（车厢位置牌，连同 4 个 `coach*` 颜色）、
  `OperatorLogo`（路徽并入 `Icon` 的图形符号）、`PlatformNum`（→ 改名 `Digit`「数字」，去掉底牌）、
  `LocationSign`（定位标识 —— 结论是「用 Icon + Text 拼就行」，无独占价值）。
  `Clock` / `LedScreen` 是同期另一轮加的。
- **识别点**：① 底色是**按流线编码的语义色**（进站蓝 / 出站绿 / 服务灰 / 站台金），不是「一块牌一种底色」；
  ② **没有线路色**（标准全文无此概念），**别新增 `line1..lineN`**；
  ③ 箭头是「实心三角头 + 内凹燕尾肩 + 独立矩形杆」，不是人字臂。
- **⚠️ 最大的坑：版式一律照标准图例逐像素量，不要拿 §6.5 / §6.6 的通用规则去推。**
  在这上面翻过两次车：`PlatformNum` 曾按「数字高 0.9a + 上下留 0.2a」推成 0.643×边长并做成
  「数字 + 站台 + Platform」三行 —— **标准图例里根本没有文字行**，只有「LED 屏 + 蓝方块白色大数字」
  （实测数字墨迹高 = **0.731×边长**、上下留白 0.134，自洽 0.731+0.268=0.999）。
  `CoachPos` 曾做成「数字 + 车厢 / Coach」—— 图例是「大数字 + 车 / 下方 `N车 ← → M车`」。
- 箭头方向表 `icons/arrow.tsx` 的 `BASE_ROTATION` 已用标准 p18 的 8 张图例逐一求 IoU 校验
  （0.94–0.95，次佳 0.42）。**基准字形是「向上」**（尖端 `APEX_Y = -1`），改表前先重跑校验脚本。
- 字体：思源黑体 **500**（替代标准指定的商业字体「汉仪中黑简体」）+ Arial（只有 400，700 是合成粗体）。
- **默认值（用户逐个指定，别改回去）**：箭头 `size 44`、图形符号 `size 48`、文字 `26 / 13`、
  分隔线 `width 3`、数字 `size 44`。
- **图形符号 59 项** = 国铁 18 + GB 39 + **品牌 2**（中国铁路路徽 `rail-logo`、和谐号 `crh-logo`）。
  下拉是**扁平列表**（不分组、无小标题）。
- **图形符号 16 / 17 / 18 警示类**（按标准正文 p110/p111/p118 实际牌面图例修正）：
  17 旅客止步 / 18 禁止通行**不再强制黑小人**，主色跟随 `fill`（深灰/蓝底配白、浅底铝板或白底圆盘可自选黑），
  红斜杠/红圆环取 `innerFill`（默认 `colors.signRed`，仅双色符号显示）；16（三角）与 18（圆环）不套外部圆角方框，
  撑满 `edge` 且 `plateColor` 走 `ground` 填充在其三角/圆形内部；17 铺满圆角方框并将描边叠在顶层使红斜杠顶角贴边。
  字形签名 `{ color, secondary, ground }`。
- ⚠️ **颜色字段的默认值不能是空串**：`ComponentsList` 给取色器的空值兜底色是
  `theme.colors.defaultBackground`（进站蓝）—— 空串会让「外框颜色」在编辑器里显示成**蓝色**而不是白色。
  `Icon.frameColor` / `Icon.innerFill` / `LocationSign` 的两个色都踩过，现在一律给真实 hex。
- **文字块左右要留 1px `INK_PAD`**：墨迹按 `inkShift` 对齐后会正好贴住 viewBox 边界，
  最外侧抗锯齿像素被裁（用户报过「英文向左溢出一点点被裁切」）。
- 和谐号用的是**中国铁路高速（CRH）图形标**（Wikimedia Commons CC0，官方发布件单色 `#12395C`）；
  **「和谐号」本身没有独立图形 logo**，车上只有 CRH 字母（排版字体）和手写题字，**不要描摹成 path**。
- 遗留：GB 安全标识（GB 2894 / 13495）已从 Icon 范围删掉（国铁自己的 16/17/18 已覆盖）。
- ⚠️ **删组件会打断已有存档**：删 `CoachPos` / `OperatorLogo` / `LocationSign`、改名 `PlatformNum`
  之后，引用了它们的旧存档载入时会弹「存档载入失败」（`isSaveData` 校验不过）。
  本轮是用户明确要求删的，**未升 `LATEST_SAVE_VERSION`、未写 MIGRATIONS**（主题仍在联调期）。

## 17. 伦敦地铁主题（London Underground / TfL，2026-12-08）

- key `themes.london`，**THEME_INDEX = 11**，代码 `src/components/themes/london/`；已同步 `themereg.ts`、
  `Background.tsx`、`DraggableItem.tsx`（`LondonSpacing`、`LondonSpecLine` 与 `LineStrip` 的 `fillRow` 弹性拉伸）、11 份语言包。
- **transparent 体系**：默认白底 `#FFFFFF` + 企业蓝字 `#0019A8`（`bakeDropColors` 走 `else`，**不要把 11 加进 `followsBoardColor`**）。
- **权威依据**：`docs/london/raw/tfl-colour-standard.pdf`（Issue 11, Aug 2026，含 LU 11 线 + Elizabeth + Overground 2024 新 6 线 + DLR / Trams）
  + `docs/london/raw/lu-signs-manual.pdf`（Issue 4, 201 页官方矢量手册）。
- **字体**：`Railway Sans`（SIL OFL 开源，托管于 R2 `https://img.0v0.my/fonts/Railway.woff2`）。
- **矢量提取**：
  - 箭头 `icons/arrow.tsx`：手册 p23 官方两套独立字形——正向 5:4 网格（8 等分）与 45° 斜向 1:1 网格（11 等分），非单字形旋转。
  - 图记 `icons/lu-pictograms.tsx` + `icons/icon-registry.tsx`：共 28 项（手册 p27 20 项官方图记 + p26 National Rail + 按 p06 实测几何构造的 7 种 TfL 模式小 Roundel）；不做墙面大型圆形站名 Roundel。
- **组件（10 个）**：`WayOut`、`LineDirection`、`LineStrip`（支持 `fillRow` 铺满矮行）、`Arrow`、`Icon`、`Text`、`SpecLine`、`Spacing`、`Blank`、`TwoRowContainer`。
- **同轮编辑器新增**：全牌整板内边距（`boardPaddingX` / `boardPaddingY`，上限 128px，叠加于 `boardBorderWidth` 内留白并同步偏移两侧行把手与操作按钮；可选字段追加，不升存档版本号）；单行行高下限放宽至 `MIN_ROW_HEIGHT = 8`（新增 `16` 快捷档位，适配伦敦通顶细色带）；全局默认前景色/背景色迁入「牌面与行 → 牌面外观」，同时在 `RowStyle` 追加可选 `background` / `foreground` 支持单行覆盖（行级 > 全牌 > 主题默认，落板固化与单行渲染同步生效，不升存档版本号）。
