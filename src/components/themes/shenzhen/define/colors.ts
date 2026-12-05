/**
 * 深圳地铁主题配色。
 *
 * 依据（全部见 docs/shenzhen/notes/01_主题方案.md §4）：
 *  - 线路色：维基 `Module:Adjacent stations/深圳地铁` 的裸 hex（27 条，含 6 支线与未开通线）。
 *    ⚠️ 2 号线与 8 号线**同色 `#DB6D1C`**（贯通运营，不是笔误，勿「修正」）。
 *  - 牌底近黑 `#171613` / 牌头灰 `#616569` / 站名牌白底 `#FFFFFF` + 深藏青字 `#43537C`：实拍取样。
 *  - 出口绿 `#009944`：国标 GB/T 15566 导向绿（实拍取样偏亮，不用照片色）。
 *  - 系统色（logo 绿）`#00A051`。
 *
 * ⚠️ 出口绿与线路绿（1/6/6 支/15/27 号线）色相接近但不同，色板里分成两组，
 *    不做「绿色自动取出口色」。
 */
const colors = {
  // 透明：组件默认背景；落板不固化（见 AGENTS.md 底板配色铁律 ②）
  transparent: "transparent",

  // ===== 牌底 / 前景 =====
  /** 吊顶导向牌底（近黑，实测中位 [23,22,19]） */
  signBlack: "#171613",
  /** 牌头灰底（岗头站，实测中位 [97,101,105]） */
  signGray: "#616569",
  /**
   * 前景（白字 / 白描边）。
   * 必须排在 stationPlate / white / specline 之前：取色器按**色值反查**色名，
   * 同为 #FFFFFF 时取第一个命中的键——排前面，全局前景色才不会显示成「站名牌底」。
   */
  foreground: "#FFFFFF",
  white: "#FFFFFF",
  /** 站名牌白底 */
  stationPlate: "#FFFFFF",
  /** 站名牌深藏青字（实测中位 [67,83,124]，待校色） */
  stationInk: "#43537C",
  /** 深色字备用（14/20 号线手选） */
  black: "#000000",

  // ===== 强调 =====
  /** 出口绿（GB/T 15566 导向绿） */
  exitGreen: "#009944",
  /** 系统色（深圳地铁 logo 绿） */
  brandGreen: "#00A051",

  /** 分隔线 */
  specline: "#FFFFFF",

  // ===== 线路识别色（27 条） =====
  line1: "#00AB39",
  line2: "#DB6D1C",
  line3: "#00A2E1",
  line4: "#DC241F",
  line5: "#9950B2",
  line6: "#3ABCA8",
  /** 6 号线支线 */
  line6Branch: "#037776",
  line7: "#0035AD",
  /** 与 2 号线同色（贯通运营，勿改） */
  line8: "#DB6D1C",
  line9: "#846E74",
  line10: "#F8779E",
  line11: "#6A1D44",
  line12: "#A192B2",
  line13: "#DE7C00",
  line14: "#F2C75C",
  line15: "#76B900",
  line16: "#1E22AA",
  line17: "#C6AFD4",
  line18: "#034EA2",
  line19: "#BB16A3",
  line20: "#88DBDF",
  line22: "#FBE122",
  line24: "#79ABDE",
  line25: "#FEAD77",
  line27: "#3C8065",
  line29: "#9F2F47",
  line32: "#BA5801",
};

export default colors;

/** 汉字字体：思源黑体（云端引用 Noto Sans SC，复用北京/广州那套） */
export const fontFamilyZh =
  '"Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", SimHei, sans-serif';

/**
 * 拉丁字母 / 数字：Arial（项目自带 /fonts/Arial.ttf，见 fonts/arial.css），
 * 汉字自动回落到思源黑体（别只写 fontFamilyZh）。
 */
export const fontFamilyEn = `Arial, "Arial Unicode MS", Helvetica, ${fontFamilyZh}`;
