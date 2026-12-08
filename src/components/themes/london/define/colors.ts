/**
 * 伦敦地铁（London Underground / TfL）官方色板。
 *
 * 数值 100% 源自《TfL Colour Standard (Issue 11, August 2026)》RGB 标准值：
 * `docs/london/raw/tfl-colour-standard.pdf`。
 */
const colors = {
  // === 基础语义色 ===
  background: "#FFFFFF",
  foreground: "#0019A8",
  border: "#838D93",
  frameDarkGrey: "#323E48",
  wayOutBlack: "#000000",
  wayOutYellow: "#FFCD00",
  corporateRed: "#E1251B",
  corporateGreen: "#007934",
  safetyBlue: "#005CB9",
  transparent: "transparent",

  // === London Underground 11 条核心线路（Issue 11 §5）===
  lineBakerloo: "#B26300",
  lineCentral: "#DC241F",
  lineCircle: "#FFC80A",
  lineDistrict: "#007D32",
  lineHammersmithCity: "#F589A6",
  lineJubilee: "#838D93",
  lineMetropolitan: "#9B0058",
  lineNorthern: "#000000",
  linePiccadilly: "#0019A8",
  lineVictoria: "#039BE5",
  lineWaterlooCity: "#76D0BD",

  // === Elizabeth line & London Overground 6 线（Issue 11 §3 / §6）===
  lineElizabeth: "#60399E",
  lineOverground: "#FA7B05",
  lineLiberty: "#5D6061",
  lineLioness: "#FAA61A",
  lineMildmay: "#0077AD",
  lineSuffragette: "#5BBD72",
  lineWeaver: "#823A62",
  lineWindrush: "#ED1B00",

  // === 其他 TfL 轨道与接驳方式（Issue 11 §3）===
  lineDlr: "#00AFAD",
  lineTrams: "#5FB526",
  modeBuses: "#DC241F",
  modeRiver: "#039BE5",
};

export const fontFamilyEn =
  '"Railway Sans", "Lato", "Helvetica Neue", Arial, sans-serif';

export interface TfLLineOption {
  id: string;
  color: string;
  labelKey: string;
}

/** 线路预设下拉列表（供 LineStrip / LineDirection 使用） */
export const TFL_LINE_OPTIONS: readonly TfLLineOption[] = [
  { id: "bakerloo", color: colors.lineBakerloo, labelKey: "lineBakerloo" },
  { id: "central", color: colors.lineCentral, labelKey: "lineCentral" },
  { id: "circle", color: colors.lineCircle, labelKey: "lineCircle" },
  { id: "district", color: colors.lineDistrict, labelKey: "lineDistrict" },
  {
    id: "hammersmithCity",
    color: colors.lineHammersmithCity,
    labelKey: "lineHammersmithCity",
  },
  { id: "jubilee", color: colors.lineJubilee, labelKey: "lineJubilee" },
  {
    id: "metropolitan",
    color: colors.lineMetropolitan,
    labelKey: "lineMetropolitan",
  },
  { id: "northern", color: colors.lineNorthern, labelKey: "lineNorthern" },
  { id: "piccadilly", color: colors.linePiccadilly, labelKey: "linePiccadilly" },
  { id: "victoria", color: colors.lineVictoria, labelKey: "lineVictoria" },
  {
    id: "waterlooCity",
    color: colors.lineWaterlooCity,
    labelKey: "lineWaterlooCity",
  },
  { id: "elizabeth", color: colors.lineElizabeth, labelKey: "lineElizabeth" },
  { id: "overground", color: colors.lineOverground, labelKey: "lineOverground" },
  { id: "liberty", color: colors.lineLiberty, labelKey: "lineLiberty" },
  { id: "lioness", color: colors.lineLioness, labelKey: "lineLioness" },
  { id: "mildmay", color: colors.lineMildmay, labelKey: "lineMildmay" },
  {
    id: "suffragette",
    color: colors.lineSuffragette,
    labelKey: "lineSuffragette",
  },
  { id: "weaver", color: colors.lineWeaver, labelKey: "lineWeaver" },
  { id: "windrush", color: colors.lineWindrush, labelKey: "lineWindrush" },
  { id: "dlr", color: colors.lineDlr, labelKey: "lineDlr" },
  { id: "trams", color: colors.lineTrams, labelKey: "lineTrams" },
];

export default colors;
