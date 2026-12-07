/**
 * 中国铁路（中国国家铁路集团）主题配色。
 *
 * **唯一权威来源**：中国国家铁路集团《铁路客运车站标识系统暂行技术条件》（2017-01，125 页 A4）
 * §4.1「色彩」。本地 `docs/cr/raw/std/tielu_keyunchezhan_biaoshi_xingxing_jishu_tiaojian.pdf`。
 *
 * 换算方法：标准给的是 **CMYK 印刷色值**，用
 * `PIL.ImageCms.profileToProfile(CMYK → FOGRA39L_coated.icc → sRGB.icc, RELATIVE_COLORIMETRIC)`
 * 转 sRGB（CMYK 百分比 × 2.55 映射到 0–255 通道）。与项目上海主题用的 ISO Coated 同族
 * （上海用 FOGRA27，本机只有 FOGRA39；这几个色两者差异 < 3 个 sRGB 单位）。
 *
 * 交叉验证：标准图例位图（220dpi）实测中位色 vs CMYK 换算值 —— 全部同色相，
 * 图例普遍偏暗/偏饱和（JPEG 二次扫描伪影）。**色板取 FOGRA39 换算值**
 * （那才是标准本意），图例实测值写在注释里备查。详见
 * `docs/cr/notes/00_任务边界与实现方案.md` §2。
 *
 * ⚠️ **中国铁路没有线路色**（标准全文无「线路色」概念）。**不要新增 `line1..lineN`**。
 *    2026-12-07 起也不再有「车厢位置四色」（coach*）—— 车厢位置牌组件已按用户要求删除。
 */
const colors = {
  // 透明：组件默认背景；落板不固化（见 AGENTS.md 底板配色铁律 ②）
  transparent: "transparent",

  // ===== 前景 / 底板黑白 =====
  /**
   * 前景（白字 / 白描边）。
   * 必须排在 white / backgroundWhite 之前：取色器按**色值反查**色名取第一个命中项 ——
   * 排前面，全局前景色才不会显示成后面的 `white`。
   */
  foreground: "#FFFFFF",
  /** 黑色前景（用于白底板，如「便捷换乘 / Transfer」等白底灯箱） */
  foregroundBlack: "#000000",
  /** 检票口前景黄（实测自西安北 24B 检票口中位色 `#FEDF08`） */
  foregroundYellow: "#FEDF08",
  /** 白色底板（白底黑字灯箱 / 导向牌底板） */
  backgroundWhite: "#FFFFFF",
  white: "#FFFFFF",
  black: "#000000",
  /** 标准黑 C0 M0 Y0 K100 → FOGRA39 `#2B2B2A`（印刷纯黑实际是深灰，不是 #000） */
  ink: "#2B2B2A",

  // ===== 流线语义色（标准 §4.1.1 定位标识 / §4.1.2 导向标识）=====
  /**
   * 进站流线蓝 —— 进站口 / 售票处 / 检票口 / 进站导向 / 站台站名。
   * 标准 C100 M70 Y0 K30 → `#0F4580`；图例实测中位 `#00356D`（p10/p13/p18）、`#05376C`（p18 方向符号图例）。
   */
  inboundBlue: "#0F4580",
  /**
   * 出站流线绿 —— 出站口 / 出站导向。
   * 标准 C100 M20 Y60 K20 → `#00776C`；图例实测中位 `#006964`（p10/p14/p20）。**两者吻合**。
   */
  outboundGreen: "#00776C",
  /**
   * 服务设施灰 —— 客运值班室 / 公安值班室 / 补票处 / 卫生间 / 饮用水 / 无障碍电梯 / 服务标识。
   * 标准 C10 M0 Y0 K80 → `#55595B`；图例实测中位 `#444844`（p13/p15/p21）。
   */
  serviceGray: "#55595B",
  /**
   * 站台金 —— 出站通道内的站台定位标识（标准 §4.1.1(4)，「建议采用金色」）。
   * 标准 C0 M20 Y60 K20 → `#D8B56D`；图例实测中位 `#C08608`（p12）。
   */
  platformGold: "#D8B56D",


  // ===== 强调 / 警示 =====
  /**
   * 警示红 / 儿童标高线红（标准 §4.1.3(2) / §4.1.4）。
   * 标准 C0 M100 Y100 K0 → `#E41E25`；图例实测中位 `#D8261E`（p17）。**吻合**。
   * 站名大字也用这个红，但站名大字不在本主题范围（用户 2026-12-07 排除）；
   * 这里保留是给 Icon 的禁止类图形当 plateColor 用。
   */
  signRed: "#E41E25",
  /**
   * 警示黄 —— 「一米线」（§4.1.3(3)）/ 提示类警示标识（§4.1.4(2)）。
   * 标准 C0 M0 Y100 K0 → `#FFED00`；图例实测中位 `#FFF402`（p16）。**吻合**。
   */
  warnYellow: "#FFED00",
  /**
   * 铝板原色 —— 禁止类 / 提示类警示标识「版面基准色建议采用铝板原色」（标准 §4.1.4）。
   * 图例实测 `#C0C0B8`（p16）。
   */
  aluminum: "#C0C0B8",

  // ===== 路徽 / 数字端（旁证，非标识规范色）=====
  /**
   * 中国铁路路徽蓝 —— **官方 VI 色**。
   * 取自国铁官网 `https://www.china-railway.com.cn/images/logo.png`（331×78）：
   * **6329 个不透明像素 100% 同色 `#165D9C`**（无抗锯齿混色，确认为单一 VI 色）。
   * ⚠️ 维基 SVG 里的 `#e60012` 只是上传者取色，**不是官方色**。
   * 导向牌上的路徽在实拍里是白色反白，所以 OperatorLogo 默认用 foreground（白）。
   */
  railBlue: "#165D9C",
  /**
   * 12306 网站主色（按钮 / 链接蓝，global.css 出现 49 次）。
   * ⚠️ **与路徽蓝 `#165D9C` 不是同一个蓝**；这是数字端 UI 色，不是标识规范色，仅作旁证。
   */
  web12306Blue: "#3B99FC",

  /** 分隔线（标准 §6.4.2「与标识版面齐高的竖线」） */
  specline: "#FFFFFF",

  // ===== LED 屏显示色 =====
  /** LED 红（表头 / 安全警示） */
  ledRed: "#FF3322",
  /** LED 黄（常规车次 / 文字） */
  ledYellow: "#FFE600",
  /** LED 绿（正在检票 / 站台开点与区段） */
  ledGreen: "#00E64D",
  /** LED 橙（站台橙色地标等） */
  ledOrange: "#FFAA22",
};

export default colors;

/**
 * 汉字默认字体：中易黑体（SimHei，走 R2 CDN 的 WOFF2，见 `fonts/ledfonts.css`），
 * 缺失字形自动回落思源黑体（Noto Sans SC）。
 */
export const fontFamilyZh =
  '"SimHei", "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';

/**
 * 拉丁字母 / 数字：**Arial**（标准 §4.2 明确「英文和数字字体采用 Arial 体」，
 * 项目自带 `/fonts/Arial.ttf`，见 `fonts/arial.css`）。汉字自动回落思源黑体。
 * ⚠️ 项目里的 Arial.ttf **只有 400 一个字重**，700 是浏览器合成粗体。
 */
export const fontFamilyEn = `Arial, "Arial Unicode MS", Helvetica, ${fontFamilyZh}`;
