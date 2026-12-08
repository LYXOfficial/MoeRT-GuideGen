import * as G from "./gb-pictograms";
import * as R from "./rail-pictograms";
import RailLogoGlyph from "./logo-real";
import CrhLogoGlyph from "./crh-logo";

/**
 * 中国铁路主题的图标注册表：id → 字形 + 中英文名 + 分组。
 *
 * 两份字形**并存**，下拉按 `group` 分组显示：
 *  - `rail`：国铁专用图形符号 18 项（标准附录 9.1 = PDF p122–124，`icons/rail-pictograms.tsx`，
 *    id 用两位数字字符串 "01".."18"，与标准编号一致）。英文名是**国标官方译文**，不要改。
 *  - `gb`：GB/T 10001.1-2012 通用设施图记 39 项（`icons/gb-pictograms.tsx` ，id 用三位数字
 *    字符串 "002".."115"，沿用广州/深圳那套编号）。中文名与深圳那份一致，方便跨主题对照。
 *
 * 两组有重名项（售票处 / 卫生间 / 饮用水 等）但**造型不同**，所以不做去重，交给用户选。
 * 名称译文走 `themes.cr.pictograms.<id>`，缺键时回退 nameZh（见 Icon.tsx）。
 */
export interface PictogramEntry {
  id: string;
  nameZh: string;
  nameEn: string;
  category: string;
  /** 分组：国铁专用 / 国标通用 / 品牌标志 */
  group: "rail" | "gb" | "brand";
  /** 字形；`secondary` = 17/18 的红色部分；`ground` = 16 三角 / 18 圆形的内部底衬填充 */
  glyph: (props: { color?: string; secondary?: string; ground?: string }) => JSX.Element;
}

type RawEntry = Omit<PictogramEntry, "glyph">;

/** A 组：国铁专用（标准附录 9.1，18 项，按 01→18 排序） */
const RAIL_RAW: RawEntry[] = [
  { id: "01", nameZh: "售票处", nameEn: "Tickets", category: "rail", group: "rail" },
  { id: "02", nameZh: "补票处", nameEn: "Pay Upon Arrival", category: "rail", group: "rail" },
  { id: "03", nameZh: "检票口", nameEn: "Check in", category: "rail", group: "rail" },
  { id: "04", nameZh: "信息服务", nameEn: "Information Service", category: "rail", group: "rail" },
  { id: "05", nameZh: "男卫生间", nameEn: "Men", category: "rail", group: "rail" },
  { id: "06", nameZh: "女卫生间", nameEn: "Women", category: "rail", group: "rail" },
  {
    id: "07",
    nameZh: "卫生间（男女分设无障碍）",
    nameEn: "Restrooms",
    category: "rail",
    group: "rail",
  },
  {
    id: "08",
    nameZh: "卫生间（独立无障碍）",
    nameEn: "Restrooms",
    category: "rail",
    group: "rail",
  },
  {
    id: "09",
    nameZh: "行运托运、提取",
    nameEn: "Baggage Checkin and Claim",
    category: "rail",
    group: "rail",
  },
  { id: "10", nameZh: "行包房", nameEn: "Baggage", category: "rail", group: "rail" },
  { id: "11", nameZh: "饮用水", nameEn: "Drinking Water", category: "rail", group: "rail" },
  {
    id: "12",
    nameZh: "VIP 候车室",
    nameEn: "VIP Waiting Room",
    category: "rail",
    group: "rail",
  },
  {
    id: "13",
    nameZh: "客运值班室",
    nameEn: "Passenger Transport Office",
    category: "rail",
    group: "rail",
  },
  { id: "14", nameZh: "公安值班室", nameEn: "Security", category: "rail", group: "rail" },
  { id: "15", nameZh: "便捷换乘", nameEn: "Transfer", category: "rail", group: "rail" },
  { id: "16", nameZh: "小心站台间隙", nameEn: "Caution, Gap", category: "rail", group: "rail" },
  { id: "17", nameZh: "旅客止步", nameEn: "No Thoroughfare", category: "rail", group: "rail" },
  { id: "18", nameZh: "禁止通行", nameEn: "No Thoroughfare", category: "rail", group: "rail" },
];

/** B 组：GB/T 10001.1-2012 通用图记（39 项，按 id 升序；分类名沿用深圳那份） */
const GB_RAW: RawEntry[] = [
  { id: "002", nameZh: "入口", nameEn: "Entrance", category: "arrow", group: "gb" },
  { id: "003", nameZh: "出口", nameEn: "Exit", category: "arrow", group: "gb" },
  { id: "004", nameZh: "出入口", nameEn: "Entrance / Exit", category: "arrow", group: "gb" },
  { id: "005", nameZh: "楼梯（上行）", nameEn: "Stairs, going up", category: "vertical", group: "gb" },
  { id: "010", nameZh: "自动扶梯（上行）", nameEn: "Escalator, up", category: "vertical", group: "gb" },
  {
    id: "011",
    nameZh: "自动扶梯（下行）",
    nameEn: "Escalator, down",
    category: "vertical",
    group: "gb",
  },
  { id: "013", nameZh: "电梯（客用）", nameEn: "Passenger lift", category: "vertical", group: "gb" },
  { id: "015", nameZh: "男卫生间", nameEn: "Men's restroom", category: "service", group: "gb" },
  { id: "016", nameZh: "女卫生间", nameEn: "Women's restroom", category: "service", group: "gb" },
  { id: "017", nameZh: "卫生间", nameEn: "Restroom", category: "service", group: "gb" },
  { id: "029", nameZh: "公园", nameEn: "Park", category: "surrounding", group: "gb" },
  { id: "032", nameZh: "购物", nameEn: "Shopping", category: "surrounding", group: "gb" },
  { id: "033", nameZh: "超市", nameEn: "Supermarket", category: "surrounding", group: "gb" },
  { id: "034", nameZh: "宾馆", nameEn: "Hotel", category: "surrounding", group: "gb" },
  { id: "035", nameZh: "医院", nameEn: "Hospital", category: "surrounding", group: "gb" },
  { id: "043", nameZh: "邮局", nameEn: "Post office", category: "service", group: "gb" },
  { id: "046", nameZh: "自动取款机", nameEn: "ATM", category: "service", group: "gb" },
  { id: "047", nameZh: "银行", nameEn: "Bank", category: "service", group: "gb" },
  { id: "051", nameZh: "行李寄存", nameEn: "Left luggage", category: "service", group: "gb" },
  { id: "055", nameZh: "婴儿护理台", nameEn: "Baby care table", category: "service", group: "gb" },
  { id: "057", nameZh: "候车室", nameEn: "Waiting room", category: "service", group: "gb" },
  { id: "058", nameZh: "会合点", nameEn: "Meeting point", category: "service", group: "gb" },
  { id: "059", nameZh: "警务", nameEn: "Police", category: "service", group: "gb" },
  { id: "060", nameZh: "售票处", nameEn: "Ticket office", category: "service", group: "gb" },
  { id: "062", nameZh: "问询处", nameEn: "Information desk", category: "service", group: "gb" },
  { id: "064", nameZh: "中餐", nameEn: "Chinese restaurant", category: "surrounding", group: "gb" },
  { id: "065", nameZh: "快餐", nameEn: "Fast food", category: "surrounding", group: "gb" },
  { id: "067", nameZh: "咖啡厅", nameEn: "Cafe", category: "surrounding", group: "gb" },
  { id: "074", nameZh: "信息", nameEn: "Information", category: "service", group: "gb" },
  { id: "076", nameZh: "失物招领", nameEn: "Lost and found", category: "service", group: "gb" },
  { id: "078", nameZh: "停车场", nameEn: "Parking", category: "transport", group: "gb" },
  { id: "079", nameZh: "室内停车场", nameEn: "Indoor parking", category: "transport", group: "gb" },
  { id: "080", nameZh: "自行车停放", nameEn: "Bicycle parking", category: "transport", group: "gb" },
  { id: "082", nameZh: "电话", nameEn: "Telephone", category: "facility", group: "gb" },
  { id: "094", nameZh: "座椅", nameEn: "Seating", category: "facility", group: "gb" },
  { id: "100", nameZh: "紧急呼救", nameEn: "Emergency call", category: "other", group: "gb" },
  { id: "101", nameZh: "禁止通行", nameEn: "No entry", category: "other", group: "gb" },
  { id: "111", nameZh: "禁止吸烟", nameEn: "No smoking", category: "other", group: "gb" },
  { id: "115", nameZh: "禁止进入", nameEn: "No entry for persons", category: "other", group: "gb" },
];

type GlyphMap = Record<
  string,
  (props: { color?: string; secondary?: string; ground?: string }) => JSX.Element
>;

/**
 * C 组：品牌标志。
 *
 * - **中国铁路路徽**：官方 VI 原图矢量化（`icons/logo-real.tsx`，脚本生成，勿手改坐标）。
 *   官方 VI 蓝 `#165D9C`，但导向牌上的路徽是**反白**，所以跟 `fill` 走。
 * - **和谐号**：见 `icons/crh-logo.tsx`。
 *
 * 用户 2026-12-07：把路徽**并入图形符号**（原独立的 `OperatorLogo` 组件已删除），
 * 这样一块牌上的「路徽 + 站名」不用再拼两个组件。
 */
const BRAND_RAW: {
  id: string;
  nameZh: string;
  nameEn: string;
  category: string;
  group: "rail" | "gb" | "brand";
  glyph: (props: { color?: string; secondary?: string; ground?: string }) => JSX.Element;
}[] = [
  {
    id: "rail-logo",
    nameZh: "中国铁路路徽",
    nameEn: "China Railway Emblem",
    category: "brand",
    group: "brand",
    // RailLogoGlyph 是 FC<RailLogoGlyphProps>（返回 ReactNode），这里按字形契约收窄
    glyph: RailLogoGlyph as unknown as (
      props: { color?: string; secondary?: string; ground?: string }
    ) => JSX.Element,
  },
  {
    id: "crh-logo",
    nameZh: "和谐号（CRH 标志）",
    nameEn: "China Railway High-speed",
    category: "brand",
    group: "brand",
    // 单色官方矢量（Wikimedia Commons, CC0）；`secondary` 仅为对齐字形契约
    glyph: CrhLogoGlyph as unknown as (
      props: { color?: string; secondary?: string; ground?: string }
    ) => JSX.Element,
  },
];

/** 按「模块命名空间 + 字形名前缀」取字形，取不到（缺项）就整条丢掉 */
const toEntries = (raw: RawEntry[], mod: GlyphMap, prefix: string): PictogramEntry[] =>
  raw
    .map(item => ({
      ...item,
      glyph: mod[`${prefix}${item.id}`],
    }))
    .filter(item => typeof item.glyph === "function") as PictogramEntry[];

const RAIL_PICTOGRAMS = toEntries(
  RAIL_RAW,
  R as unknown as GlyphMap,
  "RailPictogram"
);

const GB_PICTOGRAMS = toEntries(GB_RAW, G as unknown as GlyphMap, "Pictogram");

/** A 组在前（01→18），B 组在后（按 id 升序） */
export const PICTOGRAMS: PictogramEntry[] = [
  ...RAIL_PICTOGRAMS,
  ...GB_PICTOGRAMS,
  ...BRAND_RAW,
];

export const pictogramById = (id: string): PictogramEntry | undefined =>
  PICTOGRAMS.find(item => item.id === id);
