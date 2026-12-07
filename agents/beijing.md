# 北京地铁（新版 + 旧版）· 矢量提取管线 · 参考资料 —— 细节归档

> 从 AGENTS.md 拆出（原 §4 / §5 / §6 / §9）。内容原样保留，未做删改。
> AGENTS.md 只保留指针与必读结论；需要动某个主题时**先读本文件**。

## 北京新版文件与关键常量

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
| `ExitNum.tsx` 🖐 | `SCALE 0.9`，`ROW_H 64`（背景铺满整行），`PLATE_H 57.6`，`MODULE = PLATE_H/1.5`（≈38.4，a ≈ 38.4px）；字号 `59.6/44.7/20/13 × SCALE`（字母/数字/中文/英文）；`BASE_Y 1.25a`、`DIGIT_TOP`、`ZH_BASE_Y = DIGIT_TOP + 20×0.72×SCALE`；`NUM_GAP 1`、`NAME_GAP 0.1a`、`PAD_X 4.5`；`exits: {letter, number}[]` 一一对应（卡片式编辑器，同成都 StationNumber 的做法，最多 10 个，空项过滤，多出口用「·」分隔）；方向英文合成一个词 `Southwest/Northeast`（只首字母大写） |
| `ExitIcon.tsx` | 形态 `exitA/exitB/exitC/exitLongA/exitLongB/emergency`，aspect `0.734/0.867/2.0/3.0/3.0/1.833`；内容色与底板固定（不下沉到前景色选项）；**exitLongB = exitLongA 换色**（白底绿字，复用 `ExitLongAGlyph`，不用素材里大 4/3 倍的那版大字）；盒恒 64 高，inset 时 icon 52 居中（INSET 6 / INSET_X 5） |
| `Icon.tsx` | 37 项：`COLORED 15`（fixed 配色）+ `MONO 17`（跟随前景色）+ `OTHER 5`；`BOX 64 / GLYPH_SIZE 44`；`fullBleed` 仅 no_entry_light（scale 1.0345）；MONO 预览黑底白字；aed 用 prohibit 色；无 terminal/city-terminal |
| `SpecLine.tsx` | 宽 `width:3` 默认，黄 `specline`，高 64，`z-10` |
| `Spacing/Blank` | displayName 与其它主题对齐：**间距 / 空格**（用户特意改名，勿改回「填充/空白」） |

## 矢量提取管线（`docs/beijing/raw/`，整个 docs/ 已 gitignore）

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

## 北京地铁参考资料（链接全录）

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

## 北京旧版（2015 / 经典样式）主题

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
