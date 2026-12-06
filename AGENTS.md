# AGENTS.md — 交接文档

> 最后更新：2026-12-06。新增 **§15 深圳地铁主题**（只有深底体系：近黑/灰牌头 + 官方三段式线路标 + 人字臂箭头 + GB 出口绿；
> **实体牌没有白底**，白底站名牌已按用户要求删除），同日按实拍逐像素返工过一轮（字体/字号/圆角/对齐/描边/图标）。
> 上一版是 2026-11-14 的 §14 新加坡；上海(§11.5)、广州、新加坡、深圳都是 **transparent 体系**（见 §7 铁律 ②）。
> 下一阶段目标：深圳遗留项（官方 logo 矢量、实心蓝底图标族）见 §15.6；北京旧版遗留项见 §9。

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
- 除非用户在这一轮明确要求，否则不要擅自 `push`，依情况可以 `commit`。

## 2. 当前进度

- ✅ **深圳地铁主题**（2026-12-06，同日返工一轮）：`themes/shenzhen/`，**THEME_INDEX = 9**，6 个牌面组件 +
  间距/空格/分隔线 + 双行容器（`theme-kit` 工厂薄包装）。官方三段式线路标（253.3×133，**整块官方矢量**）、
  人字臂箭头、GB 绿出口牌（官方矢量「出 + EXIT」，圆角）+ 独立的出口字母、39 个 GB 图记（从广州复制）
  + 实拍复刻的巴士图标。**白底站名牌 / `band` 变体已删**（实体牌没有白底）。资料与实测在 `docs/shenzhen/`
  （`notes/00` §8 是返工后的权威实测），要点与坑见 **§15**。
- ✅ **新加坡 MRT 主题**（2026-11-13/14）：`themes/singapore/`，**THEME_INDEX = 8**，13 组件 + 通用双行容器、
  25 个官方图记、14 种官方箭头、LTA Identity 字体（自官方 PDF 提取）。资料/矢量/笔记在 `docs/singapore/`，
  要点与坑见 **§14**。
- ✅ 北京新版（3）/ 北京旧版（4）/ 东京（5）/ 上海（6）/ 广州（7）主题均已完成并三绿；
  各自要点见 §4 / §9 / §12 / §11 / §13。
- ✅ 重庆 / 成都「文字」支持中英字号分设、中英行距（基线距）、上下偏移（**正数向上**）、`alignV`；
  老档由 `MIGRATIONS[2]` 补字段（编辑弹窗读 props，不补就是空输入框）。
- ✅ 成都线路标新增「2026」风格（`variant: block`），老档 `MIGRATIONS[5]` 补 `classic`；
  成都图标「显示文本」开关（图形缩到 38、下方中 9 / 英 6 小字）。
- ✅ 北京新旧主题都拆出「文字线路标」（薄包装 `lineId=""`，type 字符串不变，老存档照旧）。
- ✅ 编辑器交互（拖拽/点按判定、触屏长按、小元件热区、删除区可见矩形、菜单稳定性、整页缩放禁用）。
- ✅ 全应用深浅色模式、多存档管理（`utils/archiveStore.ts` + `ArchiveDialog.tsx`）——要点见 §7 末尾。

## 3. 主题架构契约（新主题必须遵守）

1. `src/components/themes/themereg.ts` 的数组**顺序即 THEME_INDEX**（当前 10 项）：
   `chongqing 0 / chengdu 1 / hongkong 2 / beijing 3 / beijingOld 4 / tokyo-metro 5 / shanghai 6 / guangzhou 7 / singapore 8 / shenzhen 9`。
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
   数字也行）、`fontZh/fontEn(weight,size)`、`measureText`（canvas 量宽，无 DOM 时按字号估算）、
   `normalizeSvgLine`（SVG 空白预处理，见 §7）、`useFontsReady`（云端字体就绪后再量宽）。
6. 图标字形统一走 `beijing/icons/glyph-types.ts` 的 `GlyphProps { color, secondary?, ground? }`
   + `GlyphBox`；所有 `*-real.tsx` 是脚本生成的**真实 PDF 矢量**，不要手改坐标。
7. i18n：`public/locales/{zh-CN,zh-HK,yue-HK,en-US,ja-JP,ko-KR,ru-RU,de-DE,fr-FR,es-ES,pt-PT}/
   translation.json` **11 语言必须同步**（新增键 11 份都要加），
   键布局 `themes.beijing.components.<Comp>.props.*` 与 `themes.beijing.common.*`。
   写入方式：Python `json.load(object_pairs_hook=OrderedDict)` 改完 `indent=2 + 末尾换行`（保持既有格式）。
   校验脚本思路：比对键集合（复数后缀 `_one/_few/_many/_other` 视为同一族）+ `{{占位符}}` 一致性。
8. **组件背景要铺满整行 64px**（高刚好 64，与相邻组件对齐），内容才能按比例缩放居中 ——
   ExitNum 曾因背景盒跟着缩到 57.6px，与出口图标相邻时上下露出 3.2px 台阶（§8-15）。

## 4. 北京新版文件与关键常量

> ⚠️ 下面带 🖐 的常量是**用户亲手调过的**，只能用 `edit` 做最小 diff 修改，禁止整文件重写。

| 文件 | 要点 |
|---|---|
| `define/colors.ts` | 新版底色 `background:#142134`；`exit:#25aa41`、`prohibit:#db1c30`、`facility:#00adef`、`facilityfemale:#ed127c`、`aedsubstrate:#eb851d`；32 条线路色（vitool 实测）。**旧版经典深蓝是 `#092f52`**（已注释在文件里） |
| `define/text.ts` | `TextWeight = normal/medium/bold`，`WEIGHT_VALUE = {400,600,800}`，`weightCss` 接受数字；`normalizeSvgLine` |
| `fonts/` | `arial.css`（`/fonts/Arial.ttf`，已提交）+ `sourcehansans.css`（fonts.loli.net 的 Noto Sans SC 400/500/600/700/800） |
| `LineNum.tsx` 🖐 | `SIZE_SPEC.blockH:65 / numInk:0.55 / padTop:0.104 / bandRatio:0.26 / padX:0 / outerMargin:5`；固定字号 42/18/10；`numScale 0.85`、`NUM_SLOT_SCALE`、`numSpacing -5/-3`；`zhBaseline = contentTop + 20`；`numLeftNudge 2 / textLeftNudge 5`；英文右对齐（`textAnchor="end"`，`-1` 微调）；**中文也右对齐到 `textRight = textX + max(zh,en)`**（英文更长时中文跟着走，无数字时两行居中不受影响）；`<text xmlSpace="preserve">`（多空格可见，见 §7）；`SMALL_SCALE 0.62` 整体缩放（注意：该模式背景盒也缩，与满高组件相邻可能露台阶，用户尚未要求改） |
| `Text.tsx` 🖐 | TextArea 多行输入、不设换行宽度；`fontSizeZh 25 / fontSizeEn 15` 钳制 8–48；`lineGap 4 (0–40)`；ink 高度定位（`zhInk 0.88em / enCap 0.716em / enDesc 0.25em`），zh 行距 1.05em、en 1.2em |
| `DualText.tsx` 🖐 | 195×107 参考图 ×0.598：`ZH 11 / EN 6.7`，基线 20.4/28.7/46.1/53.8，`TEXT_WEIGHT = 500`（数字！同时喂给 fontZh/fontEn 和 fontWeight），无 maxWidth、无换行 |
| `LoopNextStation.tsx` 🖐 | `NEXT 12.2/7.5`、`STATION 17.7/10.5`，权重 500（数字），ink 间距 4.2；`PAD_X 5`；`NEXT_EN_SCALE_X 0.9`（绕对齐边缩放）；align 默认 left |
| `Arrow.tsx` | 比例：`.121/.402/.103/.14/.056/.075`，`ARROW_ASPECT 1.163`；`showText` 默认 **false**；align 移动整体；`MODULE_PADDING = 64/6`；文本权重 normal |
| `TrainDirection.tsx` | 英文全 bold；`PAD_X 5` 常驻两侧；`EN_INWARD 1`；zh 25 / en 15，基线 32.5/49.3；textAnchor tspans 对齐 |
| `ExitNum.tsx` 🖐 | 见 §8-12/15：`SCALE 0.9`，`ROW_H 64`（背景铺满整行），`PLATE_H 57.6`，`MODULE = PLATE_H/1.5`（≈38.4，a ≈ 38.4px）；字号 `59.6/44.7/20/13 × SCALE`（字母/数字/中文/英文）；`BASE_Y 1.25a`、`DIGIT_TOP`、`ZH_BASE_Y = DIGIT_TOP + 20×0.72×SCALE`；`NUM_GAP 1`、`NAME_GAP 0.1a`、`PAD_X 4.5`；`exits: {letter, number}[]` 一一对应（卡片式编辑器，同成都 StationNumber 的做法，最多 10 个，空项过滤，多出口用「·」分隔）；方向英文合成一个词 `Southwest/Northeast`（只首字母大写） |
| `ExitIcon.tsx` | 形态 `exitA/exitB/exitC/exitLongA/exitLongB/emergency`，aspect `0.734/0.867/2.0/3.0/3.0/1.833`；内容色与底板固定（不下沉到前景色选项）；**exitLongB = exitLongA 换色**（白底绿字，复用 `ExitLongAGlyph`，不用素材里大 4/3 倍的那版大字）；盒恒 64 高，inset 时 icon 52 居中（INSET 6 / INSET_X 5） |
| `Icon.tsx` | 37 项：`COLORED 15`（fixed 配色）+ `MONO 17`（跟随前景色）+ `OTHER 5`；`BOX 64 / GLYPH_SIZE 44`；`fullBleed` 仅 no_entry_light（scale 1.0345）；MONO 预览黑底白字；aed 用 prohibit 色；无 terminal/city-terminal |
| `SpecLine.tsx` | 宽 `width:3` 默认，黄 `specline`，高 64，`z-10` |
| `Spacing/Blank` | displayName 与其它主题对齐：**间距 / 空格**（用户特意改名，勿改回「填充/空白」） |

## 5. 矢量提取管线（`docs/beijing/raw/`，整个 docs/ 已 gitignore）

**原则：禁止凭空造型。所有图形必须从原始 PDF 矢量提取。**

原始文件（本地在、不入库）：`visys.pdf`（北轨视觉系统 2025，19 页）、`stdrd.pdf`（DB11/T 657.2—2024 改编版，38 页）、`extra.ai`（补充图形）。

工具链：
```bash
pdftocairo -svg -f N -l N visys.pdf pageN.svg          # 矢量页 → SVG
pdftotext -bbox -f N -l N visys.pdf pageN.txt.html     # 词坐标 → 名称映射
python3 extract.py pageN.svg pageN.txt.html out.json   # 单元格网格 + 名称 → JSON
python3 extract_windows.py spec.json out.json          # 按窗口名抽（配合 spec-*.json）
python3 gen_batch.py jobs.json                          # JSON → icons/*-real.tsx
python3 text_probe.py                                   # 解析 <use> 得到真实字型度量
```

- `gen_batch.py` preset：`white`（全白）/ `exit`（绿→ground、白→color）/ `exit2`（深绿+亮绿+白）/
  `city` / `noentry`（红→color、白→secondary、底色→ground）；支持 `tight_viewbox`、
  `only_fill`，以及**按单元格覆盖**的 `cellPresets` / `cellOnlyFill`（同页 A/B 配色角色不同时用）。
- `jobs.json` 记录了全部生成任务（源页 → 目标文件 → 单元格名）。
- visys.pdf 页码 → 内容：p1 城市特殊图形 / p2 线路标志 / p3 箭头暗底+出口AB+禁止通行 /
  p4 箭头亮底+出口特殊样式ABC+紧急出口 / p5–6 设施（暗/亮底） / **p7 经典样式（旧版素材！）** /
  p8 其他图标 / p9–10 站台站名标志牌 / p11–18 各尺寸横向标志牌（含全部 a 模数标注）/ p19 版权。
- 比例换算：图标网格里**底板方格 = 1a，PDF 内 ≈ 84.8pt；本项目 1a ↔ 64px**，即 24 个
  viewBox 单位 ↔ 64px。注意 ExitNum 是另一套语境：**牌面 1.5a = 64px 行**（×0.9 后 57.6px），
  那里的 a ≈ 38.4px —— 两个 a 不要混用。
- 用户给的参考截图都存在 `docs/beijing/raw/ref/`（exitnum-ref.webp 及 5x 放大图、
  exitnum-now2.webp、exitnum-exiticon-overlap.webp、exitlongb-user.webp 等），量像素用 PIL。

## 6. 北京地铁参考资料（链接全录）

来源均为 **NaL – Central Go** 制作的“非官方”北京轨道交通视觉系统（CC BY-NC-SA 4.0，
署名-非商业-相同方式共享；README 已附出处链接，保持即可）：

| 资料 | 链接 | 说明 |
|---|---|---|
| 下载中心（**主入口**，本会话全部 PDF/AI/字体都来自这里） | https://centralgo.site/download/ | visys.pdf、stdrd.pdf、extra.ai、字体 |
| 官网首页（PDF 封面印刷的地址） | https://centralgo.site （亦作 http://centralgo.site） | |
| VI 系统介绍页 | https://centralgo.site/vi/ | vitool 帮助弹窗「更多信息」指向此处 |
| Arial Medium 字体直链 | http://centralgo.site/files/fonts/arialmedium.otf | extra.ai 首页标注的官方字体下载 |
| 导向标志设计器（vitool，在线工具） | 从 https://centralgo.site/download/ 或仪表盘 https://centralgo.site/tool.html 进入 | 可交互查看图标素材库，含「新版/经典」筛选 —— **旧版素材也从这里拿**；本地只抓了 `docs/beijing/raw/vitool.html + vitool.js` 两个文件（它引用的 `./assets/` 没抓下来；vitool.js 里有 `window.colorPalette` / `COLOR_MODE_RULES`，新版配色即取自它） |
| 标准依据 | DB11/T 657.2—2024《公共交通客运标志 第 2 部分：城市轨道交通》（改编版即本地 stdrd.pdf；原版标准可按编号在北京市地方标准库检索） | stdrd.pdf 38 页含：版面设计要素、颜色（CMYK）、各标志尺寸标注、附录 A 线路色 CMYK 表、附录 B 站位置标志示例 |

字体方案（新版）：中文思源黑体（Normal/Medium/Bold，经 fonts.loli.net 引 Noto Sans SC），
西文与数字 Arial / Arial Medium（标准 §1.1.4.3）。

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

**布局 / CSS**
- 组件盒高必须 64px 铺满整行（ExitNum 曾缩到 57.6px 露台阶）。
- 画板左右**不能留 1px 内边距**；行首/行尾组件要 `flushLeft/flushRight`（不给 −1px 负边距），
  否则被 `overflow:hidden` 裁 1px、露底板色。行容器 `overflow` 要两轴 `hidden`。
- 行间背景接缝用 `MultiRowBackground` 的 hard-stop 渐变，别用两个 div。
- 组件虚线框 `outlineOffset: -2px` 画在盒内（否则压住行边界，看着像「关不掉的白缝」）。
- `body` 高度用 `100dvh`，否则移动端地址栏收放整页跳。
- **移动端画布适配（2026-11-07 修）**：外层 `translate` 是**屏幕像素**，算可见带位移**不要再除以 zoom**
  （旧代码除了，窄屏/宽画板一开抽屉画布就被推出顶部看不见）；画板所在容器含下方主题/宽度控件，
  画板中心要减 `(容器高 − 画板高)/2 × zoom`。自动适配只在**进入移动端布局**时做一次（用户已动过
  视图则跳过延迟那次）；**开关抽屉不再重新适配**——打开只做最小平移把画板露到抽屉上方、收起滑回
  原位，缩放全程不变；抽屉高度按设备算（`computePaletteMaxHeight`：约 56% 视口、180–560px，
  给画布留 ≥22%/140px），别写死 `50vh`。
- **底板配色铁律（用户逐条拍板：拖上去就定死）**：新拖入组件在落板那刻把当前生效色写进 props
  （`bakeDropColors`），之后改板色**绝不回头覆盖已上板组件**；渲染层只原样渲染，禁止按板色回写
  （加过一次又删，回归过一次）。只有侧栏新拖入才固化（`fresh` 参数），板内搬家原样搬运。
  细则：① 间距/空格/分隔线全主题背景永远透明且不固化板色；
  ② **transparent 体系**：成都 / 香港 / 北京旧 / **上海 / 广州** —— 组件 background 默认 transparent，
  落板也一律写 transparent（`bakeDropColors` 的 `else` 分支），板色永远不进组件；
  ③ **固化板色体系**：重庆 / 北京新 / 东京 —— 保留局部默认，全局板色有设定才覆盖；
  ④ 前景色全局覆盖局部、**默认色不能为空**；
  ⑤ 其它默认值不介入；⑥ 透明一律用各主题 `colors.transparent` 常量，禁写字面量。
  **成都图标（`themes.chengdu.components.Icon`）的颜色拆成三个**（v4 起）：
  `foreground` = 底板（那个圆角方块）、`iconFill` = **图形本身的颜色**、`background` = 图标外圈那层底衬。
  以前 `background` 一个字段同时当「底衬」和「图形色」用，被固化成 `transparent` 后挖空处
  露出下面的底板 → 整个图标变成一块纯色方块（d83bf6c 就是这么坏的，用户报过「所有图标都
  变成方块」）。拆分后 `background` 恢复成真正的底衬（成都那档：透明/跟板色），
  `iconFill` 不参与底板配色固化。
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
  落板那一刻 `bakeDropColors` 写进 props，板内搬家是原样搬运，所以画板上的组件拖起来必须
  原样显示自己的 props。否则改过底板前景色之后，板上明明是黄色的号码，幽灵却变成白色
  （被全局前景色盖掉，用户报过）。
- 拖拽期间忽略画布手势；document 上非被动 `touchmove` preventDefault；viewport 已禁整页缩放。

**画板行序拖动（`GuideBoard.tsx` 的 `.row-drag-handle`）**
- 每行左侧一个把手（`position:absolute; right:100%`，挂在画板外，**不占行内布局**、
  不会挪动组件），只在 rows 数 > 1 时出现；类名 `row-drag-handle guide-item-hint`，
  导出流程按 `guide-item-hint` 过滤，所以**不会烘进导出图**。
- 换序是「让位」动画（同 dnd-kit 思路，但**没走 dnd-kit**，怕和行 droppable 的
  `row1..rowN` id 打架、抢 collision）：被拖行 `translateY` 跟手，其它行按目标位整体
  平移一格（`transform` + 160ms 过渡），松手才 `arrayMove`；落位再补一次 200ms 过渡。
- **位置判定必须用 `offsetTop/offsetHeight`（局部坐标、不含 transform）**：用
  `getBoundingClientRect` 会把正在过渡的行当成真实位置，目标位会抖。
- 行块 = 行 + 它下面的分隔线（`data-row-wrap` 是 `flex-direction: column` 的外层），
  这样让位时分隔线跟着行一起走；行块高度不同（末行没有分隔线），落位偏移要按
  `arrayMove` 之后的新顺序重新累加，否则会差 5px。
- 存档：行序就是 `rows` 数组顺序，换序只改 state，**松手才 `onConfigChange(true)`**
  （经过 500ms 防抖 → 落盘 + 记一次撤销），拖动中间态不进历史；撤销/重做、导出、
  多存档都自动跟随（已实测：拖完 Ctrl+Z 回原序、Ctrl+Shift+Z 再换回来）。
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
  从跨度里扣掉**（否则间距后面的组件 offsetLeft 含已撑开宽度 → 容器每周期 +1px 无限变宽）。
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
- 实测 1× 导出与画板**逐像素一致**（含灰度抗锯齿）；modern-screenshot 会内嵌全部 @font-face 子集
  （Noto Sans SC ≈1010 条、SVG ~69MB、首次 10s+），导出超时优先从这里下手。

**工程 / i18n**
- `pnpm lint` 不可用；用 `pnpm exec biome check`。
- `chongqing/NumAlphabet.tsx` 是用户手改的（Frutiger）——**不许 revert**。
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
  当前 **7**：
  `MIGRATIONS[1]` 把北京旧版 `Text` 的旧 `letterSpacing` 拆成 `letterSpacingZh/En`（老值双份回填、旧键删除）；
  `MIGRATIONS[2]` 给重庆 / 成都 `Text` 补 `fontSizeZh/fontSizeEn/lineGap/offsetY`（渲染层本来有兜底，
  但**编辑弹窗读的是 props**，不补就显示空输入框），并按**当时的**默认值补 `digitMode: "prominent"`
  （这个键是后来才加的，以前只有「突出」一种行为；现在的默认是「持平」，不能拿它去填老档）；
  `MIGRATIONS[3]` 把成都 `Icon` 的 `background` 拆成 `background`（底衬：透明/板色）+
  `iconFill`（图形色：老 background 是真颜色就搬过来，否则成都 `exitbackground`）；
  `MIGRATIONS[4]` 给重庆 / 成都 `Text` 补 `alignV: "center"`（同一套 `fillTextLayoutDefaults`，
  v2→v3 也用它）；
  `MIGRATIONS[5]` 给成都 `LineNum` / `LineText` 补 `variant: "classic"`（新老档都按经典渲染，
  2026 风格要手动切；载入时也幂等补一次，覆盖「文字线路标后加」造成的空字段）；
  `MIGRATIONS[6]` 把北京新 / 旧四种线路标（`LineNum` / `TextLineNum` / `Line`）的
  `colorKey`（色板键）改成 `color`（hex）：线路色不再是「只能选色板常量」的下拉，
  而是跟其它颜色字段一样的自由色（编辑器走 `CustomColorPicker`，常量也换算成 hex）；
  老档按键查各自色板还原成 hex，颜色不变。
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
- 出口长B = 出口长A **换色**（白底绿字），不是另画一套大字。
- 出入口编号：字母数字**一对一**，卡片式编辑器（同成都 StationNumber），不要括号说明。
- 不要 `South-West`，要 `Southwest`（只首字母大写）。
- 删除非空行要二次确认；总行数 >1 时第一行也要有减号。
- 「填充→间距」「空白→空格」是用户亲自改的名，别改回去。
- 撤销/重做根因：还原时用 `{key, ...props}` 重建 element，`JSON.stringify` 与原状态不等 →
  被当成新操作 push 并 `splice` 掉 redo 分支。修法见 §7「撤销/重做」。
- 导出「字体有细微差别」不是字体问题，是导出流程（origin 丢失 / border 盒 / 倍率），见 §7。

## 9. 北京旧版（2015 / 经典样式）主题

`themes/beijing-old/`，THEME_INDEX 4，key `themes.beijingOld`（已完成，三绿）。
- 底色 `#092f52`；线路色用 vitool 官方 32 色板 hex；出口绿 `#25aa41` 与新版本一致（visys p7 实测）。
- 素材：`docs/beijing/raw/extract_p7.py` + `jobs-p7-old.json`/`jobs-p5-old.json`（走 `gen_batch.py`）→
  `icons/{arrow,exit,train,facilities}-real.tsx`：燕尾箭头 ×8、方形直角出口牌、
  乘车车头标三形态（实心 / 线稿 / 外框环，可拆拼）、方框设施图标 ×17。
- 布局语境（官方标准示例图校准）：**行高 1.5a、方形模块 1a ≈ 42.7px、EXIT 绿块满行、
  元素间距 0.25–0.4a、中文 ink ≈ 0.5a**；visys p7 手册网格是另一套 a，别混用。
- 组件差异：LineNum 是线路色圆角矩形（无色带、无 small 档，有 `size=small` 缩放）；Arrow 8 方向；
  **ToTrain**（图案=前景色，方块/描边色独立可空，`nullableColorFormItem`）；ExitNum 白底圆角块 +
  深蓝字母数字；SpecLine 单色白线；Icon 17 个方框图标跟随前景色（暗/亮底同一套）。
- 旧版**不做双行背景**：只暴露一项背景色，`background2` 保留但不进编辑器。
- Text 支持 `align: justify`（「边缘对齐」，按墨迹摊满块宽，不能按排字原点）；字距分
  `letterSpacingZh/En`；老档 v1→v2 双份回填。色板新增 `black`。
- 遗留：ExitNum 完整版式待参考图；旧版禁止/警告图标缺素材；TrainDirection / LoopNextStation /
  DualText / Text 沿用新版字号体系未复核；数字字体疑似窄体（待用户确认）。
- 备忘：官方示例是位图，布局用「识图量比例 → a 模数换算」；网页验收用 `domToPng(el,{scale})`。

## 10. 协作方式（重要）

- **用户会并发手改文件**：改前必读、用 `edit` 最小 diff、绝不整文件重写
  （LineNum / Text / DualText / LoopNextStation / ExitNum 都被他手调过）。
- 用户习惯「发截图 + 一句话」，先用 PIL 量像素再动手，数值要有出处（PDF pt、a 模数、
  截图实测），修完在回复里给出测量表。
- 视觉验收靠 5173 热更新；每次改动结束跑三件套（tsc / biome / build）。
- **小改动不要反复开浏览器验证**（用户明确提过）：改个文案、翻译键、按钮顺序、加一个 key 这类，
  跑完三件套直接回报改了什么就够，验收交给用户刷新看。只有「像素几何 / 布局塌陷 / 拖拽落点」
  这类光看图就能看出问题的改动，才做**一次**针对性实测（量一对数字或截一张图），
  不要为了验证去重建场景、连点几十次、反复 reload —— 有那时间早该去改下一处了。
  另一个 agent 并发改文件时尤其别硬耗：dev server 被它改崩了，验证必然超时，直接收手。
- 图标几何永远走提取管线，别手绘。
- **本文件有 64KB 指令预算**（DSH 只加载前 65536 字节，超出部分模型看不到）：
  新增章节要克制，优先把细节放各主题的 notes 里，这里只留结论与指针；目前约 64.6KB，余量很小。
- 不要在根目录新建任何测试文件/临时文件/截图文件/占位文件（.playwright-mcp下的文件除外，它们是被gitignore了的），应该放到系统的 temp 目录，如`/tmp/` `C:\Users\xxx\Appdata\Local\temp`

## 11. 上海地铁主题（上海地铁风格 / DB31/T 1104）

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

## 12. 东京地铁主题（東京メトロ）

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

## 13. 广州地铁主题（广州地铁风格）

- key `themes.guangzhou`，**THEME_INDEX = 7**，代码 `src/components/themes/guangzhou/`；
  同步过：`themereg.ts`、`Background.tsx` 的 `THEME_INDEX`、`GuideBoard.tsx` 的 `bakeDropColors`
  （**不在 `followsBoardColor` 里**）、`DraggableItem.tsx` 的 `GuangzhouSpacing / GuangzhouSpecLine`、
  11 份语言包。
- **范围（用户反复强调）**：**只做悬挂吊顶导向牌**。站名墙、PSD 抬头带、导向柱、柱身字、
  站台电视、屏蔽门附近的「外环/内环」那一套**一律不做**（外环已从「方向」里删掉）。
- 资料/实测笔记在 `docs/guangzhou/`（整体 gitignore）：`notes/01_资料清单与结论.md`（三套官方配色
  互斥的结论 + 25 条线路色）、`02_组件清单.md`、`03/04_图标总表.md`、`05_版式实测.md`；
  原始素材 `raw/`（`linestation-official.json`、`gzmtr.css`、`MAP.jpg`、`ref/*` 实拍、`gbicons*/`）。

### 13.1 组件（13 个）

LineBadge / PlatformNum / StationNum / Direction / StationName / Text / OperatorLogo / ExitNum /
Icon / Arrow / SpecLine / Spacing / Blank。

| 组件 | 要点（🖐 = 用户亲手调过） |
|---|---|
| `LineBadge` 🖐 | **只有一个版式：中文 + 英文两行**，没有「主文字档 / 数字档」之分（用户 2026-11-04 明确「只有中英」）。中文里开头的线路号用正则拆出来单独渲染（`^([0-9]+(?:\s*[,、，/·-]\s*[0-9]+)*)\s*([\s\S]*)$`），字号 `0.58 × 盒高`，汉字 `0.5`、英文 `0.24`，**只比汉字大 3px 左右**，同基线（`items-baseline`）；全部 `fontWeight: 700`；字体统一 `fontFamilyEn`（Arial 打头，汉字自动回落思源黑体）。圆角写死 `RADIUS = 4`；`size` 默认 40；`paddingX` 单值；底色字段叫 **`color`**（不叫 background，见 §13.3）；`background` 是组件底板（默认 transparent） |
| `PlatformNum` | 「站台编号」，圆内三行：大号数字 / 中文（默认「站台」）/ 英文（默认 Platform），中英可编辑。⌀ 默认 44（实拍 0.39 牌高）。颜色三分：**`color` = 圆底色（线路色）**、`textColor` = 字色、`background` = 组件底板。左右各留 3px |
| `StationNum` | 「车站编号」白底胶囊：每枚**各自一块贴身白底**（外扩 `PLATE_PAD + 描边`，四向严格等距、圆角 = 高一半），多枚**挤一块不留缝**，正中间补小块白（`centerPatch`）；1/2/3/4 枚分别单行 / 竖排 / 品字（上二下一）/ 2×2；站序一位自动补 0。颜色四分：`background`（组件底板）/ `plateColor`（每枚白底）/ `fillColor`（胶囊内部）/ `textColor`；**描边色在每张卡片里逐枚设**（`item.color`，空则用 `colors.line1`，**不按输入线路名自动改色**）。外留白 = `PLATE_PAD + 描边 + 3` |
| `Direction` 🖐 | 下站/站名两列（各自对齐），**第三、四行只有途经方向**，横跨整行 `gridColumn: 1 / -1`，起点跟「下站」左对齐（**不许缩到站名那一列**）；字号写死 22/11、小字 9/5；有「显示下站」开关 |
| `StationName` | 站名，宋体（`fontFamilySerif`），居中写死 30/12 |
| `Text` 🖐 | SVG `<text>` + 墨迹对齐（沿用上海那套 `measureInk/inkShift`），左右各 3px |
| `OperatorLogo` | 羊角标志，两种形态：`stacked`（上下）/ `inline`（横排，更大更粗、左对齐） |
| `ExitNum` 🖐 | 「出口」只放**英文大字母**（不带「出口/Exit」字样、不跟箭头），`letters` 默认 "A.B"；**`bold` 开关默认开**（700 / 400）；左右各 6px |
| `Icon` | 39 个 GB 图记（脚本从素材 SVG 生成，`icons/gb-pictograms.tsx`）：外框常开、`BORDER_WIDTH 1.5`、`INNER_PADDING 2`；下拉选项**不带数字前缀**，名称走 i18n `themes.guangzhou.pictograms.<id>`（缺键回退 `nameZh`） |
| `Arrow` | 造型语言照抄重庆（人字臂 + 矩形杆、臂端平行切），比例按 11 号线实拍重排：**`viewBox 141×158`**（总长:总宽 1.12）、臂切长 `33.6`、杆宽 `27`；默认 36px；8 个直行方向 |
| `SpecLine` / `Spacing` / `Blank` | 透明，displayName 统一「分隔线 / 间距 / 空格」 |

### 13.2 颜色 / 字体 / 图形符号

- 底色 `background #252225`、`foreground #FFFFFF`；出口配色红底 `#D41627`、18 号线灰底 `#9E9F95`
  （**只做成色板条目**，不做成「配色方案」UI）；羊角红 `#C51935`；37 个颜色键
  （`line1`–`line28` + `lineGF/lineAPM/lineTHZ1/lineTHP1` + `white/black/transparent/…`）。
- 线路色：1 `#EDCF3D`、4 `#01824A`、10 `#6E90B6`、11 `#F5BB17`、12 `#59621D`、18 `#364C9C`…
  见 `notes/01_资料清单与结论.md` 的官方 25 条表。
- 字体：中文思源黑体（`fonts/sourcehansans.css`，云端 Noto Sans SC）；西文/数字 **Arial**
  （`fonts/arial.css` → `/fonts/Arial.ttf`，**只有 400，700 是合成粗体**）；站名宋体
  （`fonts/serif.css`）。注意 `fontFamilyEn` 的写法是 `Arial, "Arial Unicode MS", Helvetica, <中文栈>`
  —— 想「数字用 Arial、汉字回落思源黑体」直接用它，别只写 `fontFamilyZh`。
- 图形符号：`icons/gb-pictograms.tsx` 脚本生成（剥白底、去原框、所有颜色 → `currentColor`、
  tight viewBox），`icon-registry.ts` 里 id + 中英名。

### 13.3 落板配色 & 坑

- **广州是 transparent 体系**（用户 2026-11-04 点名）：`bakeDropColors` 的 `followsBoardColor`
  只有 `0 / 3 / 5`，广州(7) 走 `else`：落板把 `background` 写成 `colors.transparent`；
  组件默认值也是 `colors.transparent`。**别把「线路色 / 徽章底色」命名成 `background`** ——
  那个键会被落板配色覆盖成板色。所以线路标用 `color`、站台编号用 `color`、车站编号用
  `plateColor/fillColor`，三者都不参与板色固化。
- **组件左右要留 3px**：线路标 / 站台编号 / 车站编号的外层容器都写了
  `paddingLeft/Right: 3`（车站编号是 `PLATE_PAD + 描边 + 3`，因为白底本身向外溢出），
  不然色块直接顶着相邻组件。
- **箭头 SVG 的尺寸必须走内联样式**：Tailwind preflight 的 `img,video { height:auto }` 之外，
  `width/height` 属性在非正方形 viewBox（141×158）下会被当作 100% 撑开，
  所以写 `style={{ width: "100%", height: "100%", display: "block" }}`。
- **箭头在人字臂与杆的交界处、小尺寸下会有一道细缝**（两个近切边的抗锯齿），
  用户 2026-11-04 明确「别弄这个小细节了」，不要再改几何。
- **线路标只有中英两行**、**没有「数字突出」字段**；数字是从中文里拆出来渲染的，
  大一点点（3px 级），别再自作主张做成 `0.86 × 盒高`（被用户打回过）。
- 图标下拉：Semi 的 `Select.Option` 只认 `label`（ReactNode），名字走
  `themes.guangzhou.pictograms.<id>`；**选项文案不要数字前缀**。
- **不做存档迁移**：广州主题还在联调期，用户明确「我都没推送」，字段改名（`background` → `color`、
  删 `mode/line`）直接改，不升 `LATEST_SAVE_VERSION`、不写 `MIGRATIONS`；
  老档多出来的键渲染层忽略即可。

### 13.4 遗留

- 箭头臂端是「平行切」（重庆那套），实拍里是**垂直于臂的斜切**（臂端收成尖），尚未改。
- 只做了「悬挂牌」一种载体；`Distance`（距离牌）、方框版站台编号（0.58 牌高那档）未做。
- 图标名称的 11 语言翻译是通用义译（`themes.guangzhou.pictograms.*`），没有官方对照表。

## 14. 新加坡 MRT 主题（新加坡 MRT 风格 / LTA 导视）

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
- 容器契约同成都（`isContainerItemType()` 字符串匹配），**别另注册 `two-row-container` 层**（见 §12.1）。

### 14.6 遗留

1. Rainforest Green / 导向牌底色的官方 hex 未公开（现为取样值）。
2. JRL / CRL 官方色未公开。
3. 站名牌精确几何、以及 2026 版入口牌出口块用 `closed` 还是 `door`，待正面照。
4. `Icon` 的 `accessible-icon`/`mobility`/`ambulant-cubicle` 自带底板（官方画法）；`priority-users`
   因把 "Priority" 文字一起切进去已整条删除。手册 §4.6 Transport Modes 尚未做进 `Icon`。
5. `Text` 用 flex + `pre-wrap`，没有「按墨迹对齐」的左右裁切。
---

## 15. 深圳地铁主题（深圳地铁风格，2026-12-06；同日按实测返工过一轮）

`themes/shenzhen/`，**THEME_INDEX = 9**：6 个牌面组件（`LineBadge` / `Text` / `Arrow` / `ExitBadge` /
`ExitLetter` / `Icon`）+ `SpecLine` / `Spacing` / `Blank` + 双行容器（`theme-kit` 工厂薄包装，共 10 条）。
`TransferBadge`（换乘色块）已按用户要求整体删除（组件 / 编辑器 / 11 语言包的 `common.transferBadge` 全清）。
资料与实测：`docs/shenzhen/notes/00_资料与实测.md`（**§8 是返工后的权威实测**）、`01_主题方案.md`（v3 已逐节标作废）；
实拍与官方 SVG 在 `docs/shenzhen/raw/ref/`。

### 15.1 识别点

**只有深底体系**：近黑 `#171613` 吊顶牌 / 灰牌头 `#616569` 底白字 + **官方三段式线路标**（大数字 + 「号线」+ Line N，
白描边画在牌面**外侧**）+ **白色人字臂箭头** + **GB 绿出口牌**。
**实体导向牌没有白底**：早期版本的白底站名牌取自 LCD 屏，已按用户要求整体删除（`StationName` 组件、
`stationPlate` / `stationInk` 色板、`LineBadge` 的 `band` 变体）。
⚠️ 实拍里确实有**实体白底板**（黄贝岭立柱的白底线路信息板「往赤湾 / To Chiwan」、各站线路图板）：属线路图/信息板族，
本主题不做，也**不能拿来当白底导向牌的依据**。

### 15.2 关键常量（全部逐像素量自实拍，出处见 notes §8；改前先读那里）

| 组件 | 常量 |
|---|---|
| `LineBadge` | 牌面 253.3×133（1.9045）、圆角 12（0.0902 S）；**整块牌面都是官方矢量字形**（`icons/line-badge-glyphs.ts`，脚本生成，勿手改）：大数字槽位 12.5–117、两位数字 `LINE_WORD_SHIFT_TWO −10.9`、数字组垂直中心 66.5；白描边宽**写死 1.2**（编辑器不再给宽度，只留描边色）、画在**外侧**；**`S` 钳到 `S + 2×1.2 ≤ ROW_H`**（size 64 + 1.2 → 66.4 会被 64px 行裁）；**未知号码（官方 1–11/14/20 之外）走槽位分支**，见 §15.4 最后一条 |
| `Text` | `fontSizeZh 26` / `fontSizeEn 13.5` / `gap 3.8`，依据是**两块实体牌都成立的不变量：文字块高（中文墨迹顶 → 英文基线）= 线路标高 = 箭头高**（中文墨迹 0.63、英文 cap 0.265、间隙 0.105 块高；块高 = 线路标默认 36）；**`weightZh` normal(400) / `weightEn` bold(700) 分开设**（照片笔画宽÷墨迹高：中文 0.061/0.073、英文 0.129/0.161；CDN 没有 300，Arial 700 是合成粗体）；`weight` 是遗留字段，**不再渲染**；**中英字距 / 横向压缩分开设**：`letterSpacingZh/En`（em）、`scaleXZh/En`（1 = 不压缩，绕对齐边缩放），旧 `letterSpacing` 只作兜底、不写迁移 |
| `Arrow` | 方形 viewBox（L = H = 100）、等线宽 `W = 14`、臂竖向厚 `V = W√2 = 19.8`、45°、外角点距尖端 `E = 48`、臂端垂直于臂平切；8 方向（斜向为旋转）；**默认 size 40**。实测（岗头右箭头 99×105）：杆 0.143 H、臂竖向 0.200 H、e = **0.476 H**、凹点 0.196 H —— **与实现完全吻合，不要再改**（曾有人按 L 口径想改成 0.50，那是单位混淆） |
| `ExitBadge` | `size 44`（= `Icon` 默认，并排同大）；白描边 0.024 S 用 **inset boxShadow**（同 `Icon` 的画法，不会像 SVG stroke 那样在边缘被半像素裁掉）、绿块圆角 0.09 S（LCD 实测 ≈7.8 / 81 = 0.096）；**`showBorder` 开关**：关掉 = 无描边 + 直角（用户 2026-12-06 要求）；「出 + EXIT」是**官方矢量整体**（`icons/exit-char-real.tsx`），整体墨迹 **0.80 S**（原 0.71，用户要求大一圈）；**不再画出口字母**（已拆成 `ExitLetter`） |
| `ExitLetter` | 出口字母（从 `ExitBadge` 拆出的独立组件，用户 2026-12-06 要求）：`letters` 默认 `"A"`、`size 40` = 字母 cap 高；字号 = cap / 0.716、Arial 700、墨迹垂直居中、左右 `EDGE_PAD` |
| `Icon` | `size 44`；外框圆角 **0.121**、描边 **0.022**（贴外缘、`boxShadow inset`）、图形盒 **0.817**（实测自荔湾门 A 口接驳板，外框 231.2 px）；39 个 GB/T 10001.1 图记**复制**自广州（clipPath id 前缀 `sz0*`）+ **实拍复刻的巴士**（`icons/bus.tsx`，不在 GB 的 116 个里，按「不是 GB 就复刻」） |

### 15.3 配色

- 27 条线路色取自维基 `Module:Adjacent stations/深圳地铁`（裸 hex）：**2 号线与 8 号线同为 #DB6D1C**（贯通运营，
  **不是笔误**）；深色字线路 14 / 20（模块标 `text color = 000000`，但官方 14 号线矢量与实拍都是白字）。
- `signBlack #171613` / `signGray #616569`（黄贝岭那张照片偏 `#394449`，白平衡差异）/ `exitGreen #009944`（GB/T 15566 导向绿）
  / `brandGreen #00A051`。**出口绿与线路绿分两组**，不做「绿色自动取出口色」。
- transparent 体系：落板走 `bakeDropColors` 的 `else`，**不要把 9 加进 `followsBoardColor`**；板色（黑/灰）由画板背景决定。

### 15.4 坑

- 线路色字段叫 `color`、出口牌绿块底色叫 `fill`，**绝不叫 `background`**（会被落板固化覆盖成板色）。
- `foreground` **必须排在 `white` / `specline` 之前**：取色器按**色值反查**色名取第一个命中项。
- **`measureInk` 是像素扫描**（canvas `fillText` + `getImageData`，含浏览器**合成粗体**）：canvas 的 `actualBoundingBox*`
  **不含**合成粗体，会量小 4–7% → 文字被裁 / 压到邻件。缓存必须在 `document.fonts` 的 `loadingdone` / `ready` 上清空，
  否则首帧量到的回退字体会被永久缓存。`inkLeft` **允许为负**（墨迹起点在原点右侧 = 首字 side bearing）：不钳制，
  左对齐的墨迹才真正贴到 `EDGE_PAD`、居中才真正居中（钳成 0 会凭空多缩进 1–2px）；**只有前导空白**钳回 0，
  否则 `xmlSpace="preserve"` 保留的前导空格会被墨迹对齐吃掉。
- **量对齐前必须先把云端字体等到位**：`fonts.ready` 不会等 `@import` 的样式表，`document.fonts.check()` 在字体面出现前
  会提前返回 `true`、`load()` 是空操作 —— 校验页要先轮询 `document.fonts` 里出现 `Noto Sans SC` 再 `load()`，
  否则 canvas 与 SVG 各自回退到不同系统字体，量出来会差 2–4px（**假误差**，不是组件 bug）。
- 字号数字要**同时喂测量和 `fontWeight`**（`fontZh(500, …)` 传数字也行）。
- CDN 的 Noto Sans SC **没有 300**（`wght@300` 会回退 400）；Arial 只有 400，700 是浏览器合成粗体 —— 所以英文 700 的横笔画比实体牌略重。
- 老存档：`weight` 不再渲染，`weightZh` / `weightEn` 由 `saveMigrations.ts` 末尾的 `fillShenzhenTextWeights` 幂等补默认
  （**追加式改动，不升版本号**）；`ExitBadge.letters` / `letterGap` 已删（拆到 `ExitLetter`）、`LineBadge.borderWidth` 已写死，
  老档残留的键渲染层忽略即可；`TransferBadge` 整个组件（含 `common.transferBadge`）已删。
- 箭头 SVG 的 `width/height` 走内联 style（Tailwind preflight 的 `height:auto` 会盖掉属性）。
- **线路标「超出预设范围」的号码曾经是歪的**（用户 2026-12-06 报 19 号线）：槽位分支的纵向 translate 漏了
  `- K*f.k*f.g.y0` —— 字形 path 是**绝对坐标**，`scale` 之后 y0 会被再加一次，只写 `Y + K*f.top` 会让整组数字
  下沉 ≈17 单位（中心 79–87，应为 66.5；「0」直接沉到 132 贴牌底）。官方号码分支写对了，所以**只有未知号码歪**。
  另一个同源问题：宽数字（44 / 99 / 29）的「Line NN」按固定间隔会顶到右缘 255（牌面才 253.3），现在超官方上限
  243.4（14 号线）时**先压间隔**（官方出现过的最小值：字组→数字 8.3、数字间 2.7，20 号线），仍不够再**绕基线等比缩小**。
  改这条分支后务必重新渲染 12 / 13 / 19 / 22 / 44 / 99 量一遍（官方号码必须逐项不变）。
- `grep -rn '白底' src/components/themes/shenzhen` 会命中 `icons/gb-pictograms.tsx` 头注释里的「去白底 rect」——
  那是生成脚本说明（从源矢量里剔白底矩形），与站名牌无关，别误删。

### 15.5 已验收 / 未验收

- 返工这一轮跑过：`pnpm exec tsc -b` / `pnpm exec biome check` / `pnpm build` 三绿（见 §2）；11 语言包键集合一致。
- 逐项像素验收：线路标与官方 SVG 逐个比对（XOR ≤ 1.5%，14 号线 2.76% —— 官方 14 号线的「4」是另一种画法）；
  巴士图标与实拍并排目视一致；图标框比例实测 0.119 / 0.022 / 0.810（期望 0.121 / 0.022 / 0.817，差值是整数像素对齐）。
- **未做**：整板 1× 导出逐像素比对、双行容器拖拽实测、深色模式目视。

### 15.6 遗留

1. `OperatorLogo`（深圳地铁 logo）**无官方矢量**（Commons 相关文件名均 404）→ 未做，**禁止按实拍手绘**。
2. 线路图板 / 线网图板 / 车厢条屏 / 票价板 / 公交接驳板属二维排版族，**不做**（只借用它们的换乘色块与图标框几何）。
3. **出口绿块圆角 / 内描边没有实体导向牌来源**（实拍里的「出 EXIT」绿块只在 LCD 上；上李朗立柱的实体疏散标志是 GB 13495 的
   「绿奔跑小人 + 绿箭头」小牌，不是这个组件）→ 按用户 2026-12-06 要求改成 LCD 实测圆角 0.09 S + 外描边。
4. **实心蓝底图标族未做**：黄贝岭白板上的中国铁路路徽（火车站）、上李朗站台门上的无障碍，都是「实心蓝色圆角方块 + 白图形」，
   与本主题 `Icon` 的「描边框 + 图形」是两种做法；`Icon` 没有「关掉外框」的开关。
6. 13 号线由港铁（MTR）运营，车内屏是 MTR 品牌，**不作**深圳标准牌型参考。
