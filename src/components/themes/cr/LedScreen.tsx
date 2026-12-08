import {
  Button,
  Input,
  InputNumber,
  Select,
  Switch,
  Typography,
} from "@douyinfe/semi-ui";
import { useTranslation } from "react-i18next";
import type { EditorConfig } from "../../../interfaces/editor";
import CustomColorPicker from "../../CustomColorPicker";
import colors from "./define/colors";
import { LED_PLATFORM_PRESETS } from "./define/ledPresets";
import { ROW_H } from "./define/layout";
import {
  BackgroundBox,
  colorFormItem,
  commonSelectFormItem,
  numberFormItem,
  textFormItem,
} from "./Background";

/**
 * 国铁车站检票口 / 站台 LED 动态屏。
 *
 * 参照现实中国铁车站实拍：
 *  - 支持三种模式：
 *    1. `train`（检票口车次屏）：标准表头 + 支持卡片式多车次追加（最多 4 趟车次，复用成都站点编号同款追加控件）+
 *       可选底部提示行；空列自动隐藏，字号随行数自动收敛。
 *    2. `platform`（站台车次屏）：提供两种全国实拍主流版式：
 *       - `classic`（经典三行，默认）：顶行「车次 + 开点 + 宽长方向箭头（左/右可选）」、
 *         中行「始发站（红） + 开往（黄） + 终到站（红）」、底行「车厢分布或安全提示（黄/绿）」，
 *         覆盖哈局/沈局/广铁/普速等全国 90%+ 站台双面 LED 屏；
 *       - `coachColumn`（左侧车厢栏，如郑州东 28/29 站台）：左侧三行车厢指引 + 右侧大号开点车次与区段地标。
 *    3. `text`（自由文本屏）：复用同款卡片式多行追加控件（最多 8 行），每一行可独立编辑文本、字体、字号与颜色。
 *  - 字体提供黑体（SimHei）、楷体（KaiTi_GB2312）、宋体（SimSun）、仿宋（FangSong），全部走 R2 WOFF2。
 *  - 点阵模拟与发光效果各自独立开关，兼容既有老存档。
 */
export type LedMode = "train" | "platform" | "text";
export type LedFont = "simhei" | "kaiti" | "simsun" | "fangsong";
export type LedPlatformStyle = "classic" | "coachColumn";
export type LedArrowSide = "left" | "right";

export interface LedTrainRow {
  trainNo: string;
  destination: string;
  departTime: string;
  coaches: string;
  platform: string;
  status: string;
  /** 单行状态色覆盖（留空则跟随组件 statusColor） */
  statusColor?: string;
}

export interface LedTextRow {
  text: string;
  fontSize: number;
  color: string;
  /** 单行字体覆盖（留空则跟随屏幕全局 font） */
  font?: LedFont | "";
}

export interface LedScreenProps {
  /** 显示模式：检票口车次 / 站台车次 / 自由文本 */
  mode?: LedMode;
  /** 站台屏路局预设 ID（仅用于下拉回显，点击预设会直接批量写入所有相关字段） */
  platformPreset?: string;
  /** 站台屏版式：经典多行 / 左侧车厢栏 */
  platformStyle?: LedPlatformStyle;
  /** LED 全局字体：黑体 / 楷体 / 宋体 / 仿宋 */
  font?: LedFont;
  /** 屏幕宽度（px，默认 220） */
  width?: number;
  /** 显示表头（仅 train 模式） */
  showHeader?: boolean;
  /** 车次列表（train 模式，最多 4 趟） */
  trains?: LedTrainRow[];
  /** 车次（platform 模式主车次，及 train 模式老存档兼容） */
  trainNo?: string;
  /** 始发站 / 中行左侧（platform classic 模式，如 吉林 / 07:55 / 19:14） */
  origin?: string;
  /** 中行连接词（platform classic 模式，默认「开往」，可改「→」「至」或留空） */
  routeConnector?: string;
  /** 终到站（platform classic 模式，及 train 模式老存档兼容） */
  destination?: string;
  /** 扩展行（第 3 行：双语拼音如 Rongcheng [y:to] Beijingnan 或车厢方向如 ↑10-16 1-8↓，留空不占位） */
  extraLine?: string;
  /** 扩展行默认颜色（留空跟随 dataColor） */
  extraLineColor?: string;
  /** 屏内细框颜色（如牙克石全红四行屏的内红框，留空不显示） */
  innerBorderColor?: string;
  /** 开点 / 顶行右段（platform 模式原样显示，如 07:25开 / [y:开点] 19:58 / 请您按[r:蓝色]地标排队） */
  departTime?: string;
  /** 车厢（train 模式老存档兼容） */
  coaches?: string;
  /** 站台（train 模式老存档兼容） */
  platform?: string;
  /** 状态（train 模式老存档兼容） */
  status?: string;
  /** 底部提示语（train 与 platform classic 模式共用，留空隐藏） */
  notice?: string;
  /** 底部右侧附字（platform classic 模式，如右下角时间 13:39，留空隐藏） */
  noticeRight?: string;
  /** 站台屏：方向箭头位置（左 / 右，classic 模式生效） */
  arrowSide?: LedArrowSide;
  /** 站台屏：方向箭头符号（如 → / ← / ↘ / ↙，留空不显示） */
  platformArrow?: string;
  /** 站台屏：方向箭头颜色 */
  arrowColor?: string;
  /** 站台屏（coachColumn）：左侧上行车厢指引（如 ↑ 1车） */
  coachTop?: string;
  /** 站台屏（coachColumn）：左侧当前车厢（如 当前14车） */
  coachCurrent?: string;
  /** 站台屏（coachColumn）：左侧下行车厢指引（如 ↓ 16车） */
  coachBottom?: string;
  /** 站台屏（coachColumn）：运行区段（如 北京西 开往 西安北） */
  routeInfo?: string;
  /** 站台屏（coachColumn）：地标提示（如 橙色地标 / 黄色地标） */
  landmark?: string;
  /** 站台屏（coachColumn）：地标文字颜色 */
  landmarkColor?: string;
  /** 表头 / 站台经典模式主信息颜色（默认 LED 红） */
  headerColor?: string;
  /** 车次表数据 / 站台「开往」与车厢栏颜色（默认 LED 黄） */
  dataColor?: string;
  /** 状态 / 站台车厢栏开点与区段高亮颜色（默认 LED 绿） */
  statusColor?: string;
  /** 底部提示颜色（默认 LED 黄） */
  noticeColor?: string;
  /** 自由文本行列表（text 模式，支持自由追加及逐行改字体/字号/颜色） */
  textRows?: LedTextRow[];
  /** 自由文本旧字段（仅老存档兼容） */
  line1?: string;
  line1Color?: string;
  line2?: string;
  line2Color?: string;
  line3?: string;
  line3Color?: string;
  /** 屏幕底色（默认 LED 黑 #0A0A0A） */
  screenBg?: string;
  /** 显示粗银色金属边框（紧贴边缘） */
  showBorder?: boolean;
  /** 启用 LED 点阵灯珠纹理 */
  dotMatrix?: boolean;
  /** 启用文字 LED 发光光晕 */
  glow?: boolean;
  /** 组件外围背景色（保留兼容，屏体铺满后不暴露表单项） */
  background?: string;
}

const SCOPE = "themes.cr.components.LedScreen.props";
const CR_THEME_INDEX = 10;

const DEFAULT_WIDTH = 220;
const WIDTH_MIN = 80;
const WIDTH_MAX = 600;
const MAX_TRAINS = 4;
const MAX_TEXT_ROWS = 8;

/** 现实 LED 屏红 / 黄 / 橙 / 绿三原色（复用主题色板常量） */
const LED_RED = colors.ledRed;
const LED_YELLOW = colors.ledYellow;
const LED_ORANGE = colors.ledOrange;
const LED_GREEN = colors.ledGreen;
const LED_BG = "#0A0A0A";

const LED_FONT_FAMILY: Record<LedFont, string> = {
  simhei:
    '"SimHei", "Microsoft YaHei", "Noto Sans SC", "Heiti SC", "WenQuanYi Zen Hei", sans-serif',
  kaiti:
    '"KaiTi_GB2312", "KaiTi", STKaiti, "Kaiti SC", "AR PL UKai CN", "Noto Serif SC", serif',
  simsun:
    '"SimSun", "NSimSun", "Songti SC", STSong, "Noto Serif SC", serif',
  fangsong:
    '"FangSong", "FangSong_GB2312", STFangsong, "Noto Serif SC", serif',
};

const LED_FONT_KEYS: LedFont[] = ["simhei", "kaiti", "simsun", "fangsong"];

const DEFAULT_TRAINS: LedTrainRow[] = [
  {
    trainNo: "G1234",
    destination: "北京南",
    departTime: "10:30",
    coaches: "1-16",
    platform: "",
    status: "正在检票",
  },
];

const DEFAULT_TEXT_ROWS: LedTextRow[] = [
  { text: "旅客物品掉下站台 严禁自行跳下捡拾", fontSize: 13, color: LED_RED },
  { text: "请及时联系站台工作人员处置", fontSize: 13, color: LED_RED },
];

export const ledScreenDefaultProps: LedScreenProps = {
  mode: "train",
  platformPreset: "",
  platformStyle: "classic",
  font: "simhei",
  width: DEFAULT_WIDTH,
  showHeader: true,
  trains: DEFAULT_TRAINS,
  trainNo: "D1384 次",
  origin: "吉林",
  routeConnector: "[y:开往]",
  destination: "哈尔滨西",
  extraLine: "",
  extraLineColor: "",
  innerBorderColor: "",
  departTime: "07:25开",
  coaches: "1-16",
  platform: "",
  status: "正在检票",
  notice: "列车开车前5分钟停止检票",
  noticeRight: "",
  arrowSide: "right",
  platformArrow: "→",
  arrowColor: LED_RED,
  coachTop: "↑ 1车",
  coachCurrent: "当前14车",
  coachBottom: "↓ 16车",
  routeInfo: "北京西 开往 西安北",
  landmark: "橙色地标",
  landmarkColor: LED_ORANGE,
  headerColor: LED_RED,
  dataColor: LED_YELLOW,
  statusColor: LED_GREEN,
  noticeColor: LED_YELLOW,
  textRows: DEFAULT_TEXT_ROWS,
  screenBg: LED_BG,
  showBorder: true,
  dotMatrix: true,
  glow: true,
  background: colors.transparent,
};

const clamp = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : fallback));
};

/**
 * 轻量行内混色渲染：支持 `[r:文字]`(红) / `[y:文字]`(黄) / `[g:文字]`(绿) / `[o:文字]`(橙) / `[w:文字]`(白)。
 * 不含标签时零开销原样返回纯文本；含标签时逐段上色（用于南宁局「请您按[r:蓝色]地标排队」、普速「[y:开点] 19:58」等）。
 */
const INLINE_COLOR_MAP: Record<string, string> = {
  r: LED_RED,
  y: LED_YELLOW,
  g: LED_GREEN,
  o: LED_ORANGE,
  w: "#FFFFFF",
};

/**
 * 克制的 LED 发光阴影：用半透明色值（约 40% 内晕 + 18% 外晕），
 * 避免 100% 不透明度 `currentColor` 把 12–16px 汉字笔画糊成一团亮斑。
 */
function makeLedGlow(color: string, enabled: boolean): string {
  if (!enabled) return "none";
  if (/^#[0-9a-fA-F]{6}$/.test(color)) {
    return `0 0 2px ${color}B8, 0 0 6px ${color}66`;
  }
  return "0 0 2px currentColor, 0 0 5px currentColor";
}

function makeArrowGlow(color: string, enabled: boolean): string | undefined {
  if (!enabled) return undefined;
  if (/^#[0-9a-fA-F]{6}$/.test(color)) {
    return `drop-shadow(0 0 2px ${color}99) drop-shadow(0 0 4.5px ${color}4D)`;
  }
  return `drop-shadow(0 0 2px ${color})`;
}

/** 西安老站 LED 屏里的像素火车图标（`[train]` 令牌触发） */
function LedPixelTrainIcon({
  color,
  enableGlow,
}: {
  color: string;
  enableGlow: boolean;
}) {
  return (
    <svg
      width={20}
      height={10}
      viewBox="0 0 20 10"
      style={{
        display: "inline-block",
        verticalAlign: "-1px",
        margin: "0 2px",
        filter: makeArrowGlow(color, enableGlow),
      }}
      aria-hidden="true"
    >
      {/* 像素风车头 + 车厢 + 车窗 + 车轮 */}
      <path
        d="M3 1 H17 L19 4 V7 H1 V4 L3 1 Z M4 3 V5 H7 V3 Z M9 3 V5 H12 V3 Z M14 3 V5 H17 V3 Z"
        fill={color}
        fillRule="evenodd"
      />
      <rect x={3} y={7.5} width={2.5} height={1.8} fill={color} />
      <rect x={8.8} y={7.5} width={2.5} height={1.8} fill={color} />
      <rect x={14.5} y={7.5} width={2.5} height={1.8} fill={color} />
    </svg>
  );
}

function renderRichLedText(
  text: string,
  defaultColor: string,
  enableGlow: boolean
) {
  if (!text.includes("[")) return text;
  const parts: Array<
    | { kind: "text"; content: string; color?: string }
    | { kind: "train"; color?: string }
  > = [];
  const re = /\[train\]|\[([rygow]):([^\]]+)\]/g;
  let lastIndex = 0;
  let m: RegExpExecArray | null = re.exec(text);
  while (m !== null) {
    if (m.index > lastIndex) {
      parts.push({ kind: "text", content: text.slice(lastIndex, m.index) });
    }
    if (m[0] === "[train]") {
      parts.push({ kind: "train", color: defaultColor });
    } else {
      parts.push({
        kind: "text",
        content: m[2],
        color: INLINE_COLOR_MAP[m[1]],
      });
    }
    lastIndex = re.lastIndex;
    m = re.exec(text);
  }
  if (lastIndex < text.length) {
    parts.push({ kind: "text", content: text.slice(lastIndex) });
  }
  if (parts.length === 0) return text;
  return parts.map((p, i) => {
    if (p.kind === "train") {
      return (
        <LedPixelTrainIcon
          key={i}
          color={p.color ?? defaultColor}
          enableGlow={enableGlow}
        />
      );
    }
    const c = p.color ?? defaultColor;
    return (
      <span
        key={i}
        style={{
          color: c,
          textShadow: makeLedGlow(c, enableGlow),
        }}
      >
        {p.content}
      </span>
    );
  });
}

/**
 * 站台屏「路局经典预设」一键套用下拉（配合 PropForm.batch 一次性写入所有字段）。
 * 支持关键词搜索（输入路局/站名如「沈阳」「上海」「广铁」「西安」「郑州」「拉萨」快速筛选）。
 */
function PlatformPresetPicker({
  value,
  onChange,
}: {
  value?: string;
  onChange?: (patch: Partial<LedScreenProps>) => void;
}) {
  const { t } = useTranslation();
  return (
    <Select
      filter
      style={{ width: "100%" }}
      placeholder={t(`${SCOPE}.platformPresetPlaceholder`)}
      value={value || undefined}
      onChange={val => {
        const id = String(val ?? "");
        const found = LED_PLATFORM_PRESETS.find(p => p.id === id);
        if (!found) return;
        onChange?.({
          ...found.patch,
          platformPreset: found.id,
        });
      }}
    >
      {LED_PLATFORM_PRESETS.map(p => (
        <Select.Option key={p.id} value={p.id} label={p.name}>
          <div className="flex flex-col py-0.5 leading-tight">
            <span className="text-xs font-medium">{p.name}</span>
            <span className="text-[11px] opacity-60">{p.sampleStation}</span>
          </div>
        </Select.Option>
      ))}
    </Select>
  );
}

/** 兼容老存档：没有 trains 数组时由旧单车次字段合成一条 */
function resolveTrains(props: LedScreenProps): LedTrainRow[] {
  if (Array.isArray(props.trains) && props.trains.length > 0) {
    return props.trains;
  }
  return [
    {
      trainNo: props.trainNo ?? "G1234",
      destination: props.destination ?? "北京南",
      departTime: props.departTime ?? "10:30",
      coaches: props.coaches ?? "1-16",
      platform: props.platform ?? "",
      status: props.status ?? "正在检票",
    },
  ];
}

/** 兼容老存档：没有 textRows 数组时由旧 line1/line2/line3 字段合成 */
function resolveTextRows(props: LedScreenProps): LedTextRow[] {
  if (Array.isArray(props.textRows) && props.textRows.length > 0) {
    return props.textRows;
  }
  const legacy = [
    { text: props.line1?.trim() ?? "", color: props.line1Color ?? LED_YELLOW },
    { text: props.line2?.trim() ?? "", color: props.line2Color ?? LED_YELLOW },
    { text: props.line3?.trim() ?? "", color: props.line3Color ?? LED_GREEN },
  ].filter(r => r.text.length > 0);
  if (legacy.length === 0) return DEFAULT_TEXT_ROWS;
  const fs = legacy.length <= 1 ? 22 : legacy.length === 2 ? 16 : 13;
  return legacy.map(r => ({ text: r.text, fontSize: fs, color: r.color }));
}

/**
 * 检票口车次表的多车次卡片追加控件（复用成都 StationNumber.LineArrayEditor 交互形态）。
 */
function TrainArrayEditor({
  value,
  onChange,
}: {
  value?: LedTrainRow[];
  onChange?: (next: LedTrainRow[]) => void;
}) {
  const { t } = useTranslation();
  const rows = Array.isArray(value) && value.length > 0 ? value : DEFAULT_TRAINS;

  const handleFieldChange = (
    index: number,
    field: keyof LedTrainRow,
    val: string | undefined
  ) => {
    const next = rows.map((row, i) =>
      i === index ? { ...row, [field]: val ?? "" } : row
    );
    onChange?.(next);
  };

  const handleAdd = () => {
    if (rows.length >= MAX_TRAINS) return;
    const last = rows[rows.length - 1];
    onChange?.([
      ...rows,
      {
        trainNo: `G${1234 + rows.length * 2}`,
        destination: last?.destination || "上海虹桥",
        departTime: "10:45",
        coaches: last?.coaches ?? "",
        platform: last?.platform ?? "",
        status: "正在候车",
        statusColor: LED_YELLOW,
      },
    ]);
  };

  const handleRemove = (index: number) => {
    if (rows.length <= 1) return;
    onChange?.(rows.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2.5">
      {rows.map((row, index) => (
        <div
          key={index}
          className="border border-solid border-gray-300 dark:border-[#3a3b42] p-2.5 rounded-sm space-y-1.5"
        >
          <div className="flex items-center gap-1.5">
            <Typography.Text size="small" className="w-11 shrink-0">
              {t(`${SCOPE}.trainNo`)}
            </Typography.Text>
            <Input
              size="small"
              value={row.trainNo}
              onChange={val => handleFieldChange(index, "trainNo", val)}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Typography.Text size="small" className="w-11 shrink-0">
              {t(`${SCOPE}.destination`)}
            </Typography.Text>
            <Input
              size="small"
              value={row.destination}
              onChange={val => handleFieldChange(index, "destination", val)}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Typography.Text size="small" className="w-11 shrink-0">
              {t(`${SCOPE}.departTime`)}
            </Typography.Text>
            <Input
              size="small"
              value={row.departTime}
              onChange={val => handleFieldChange(index, "departTime", val)}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Typography.Text size="small" className="w-11 shrink-0">
              {t(`${SCOPE}.coaches`)}
            </Typography.Text>
            <Input
              size="small"
              value={row.coaches}
              onChange={val => handleFieldChange(index, "coaches", val)}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Typography.Text size="small" className="w-11 shrink-0">
              {t(`${SCOPE}.platform`)}
            </Typography.Text>
            <Input
              size="small"
              value={row.platform}
              onChange={val => handleFieldChange(index, "platform", val)}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Typography.Text size="small" className="w-11 shrink-0">
              {t(`${SCOPE}.status`)}
            </Typography.Text>
            <Input
              size="small"
              value={row.status}
              onChange={val => handleFieldChange(index, "status", val)}
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Typography.Text size="small" className="w-11 shrink-0">
              {t(`${SCOPE}.statusColor`)}
            </Typography.Text>
            <div className="flex-1 min-w-0">
              <CustomColorPicker
                currentTheme={CR_THEME_INDEX}
                value={row.statusColor || null}
                fallbackColor={LED_GREEN}
                placeholder={t("editor.followTheme")}
                onChange={color =>
                  handleFieldChange(index, "statusColor", color || undefined)
                }
              />
            </div>
          </div>
        </div>
      ))}

      {/* 底部增减按钮（同成都 StationNumber） */}
      <div className="flex gap-2 items-center justify-center">
        <Button
          type="primary"
          size="small"
          onClick={handleAdd}
          disabled={rows.length >= MAX_TRAINS}
        >
          +
        </Button>
        {rows.length > 1 && (
          <Button
            type="danger"
            size="small"
            onClick={() => handleRemove(rows.length - 1)}
          >
            -
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * 自由文本模式的多行卡片追加控件（同成都 StationNumber 形态，支持每行独立字体、字号与颜色）。
 */
function TextRowArrayEditor({
  value,
  onChange,
}: {
  value?: LedTextRow[];
  onChange?: (next: LedTextRow[]) => void;
}) {
  const { t } = useTranslation();
  const rows =
    Array.isArray(value) && value.length > 0 ? value : DEFAULT_TEXT_ROWS;

  const handleFieldChange = <K extends keyof LedTextRow>(
    index: number,
    field: K,
    val: LedTextRow[K]
  ) => {
    const next = rows.map((row, i) =>
      i === index ? { ...row, [field]: val } : row
    );
    onChange?.(next);
  };

  const handleAdd = () => {
    if (rows.length >= MAX_TEXT_ROWS) return;
    const last = rows[rows.length - 1];
    onChange?.([
      ...rows,
      {
        text: "请注意安全",
        fontSize: last?.fontSize ?? 13,
        color: last?.color ?? LED_YELLOW,
        font: last?.font ?? "",
      },
    ]);
  };

  const handleRemove = (index: number) => {
    if (rows.length <= 1) return;
    onChange?.(rows.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2.5">
      {rows.map((row, index) => (
        <div
          key={index}
          className="border border-solid border-gray-300 dark:border-[#3a3b42] p-2.5 rounded-sm space-y-2"
        >
          <Input
            size="small"
            value={row.text}
            onChange={val => handleFieldChange(index, "text", val)}
          />
          <div className="flex items-center gap-1.5">
            <Typography.Text size="small" className="w-11 shrink-0">
              {t(`${SCOPE}.rowFont`)}
            </Typography.Text>
            <Select
              size="small"
              value={row.font || ""}
              style={{ flex: 1, minWidth: 0 }}
              onChange={val =>
                handleFieldChange(
                  index,
                  "font",
                  (val as LedFont | "") || ""
                )
              }
            >
              <Select.Option value="">
                {t("editor.followTheme")}
              </Select.Option>
              {LED_FONT_KEYS.map(fk => (
                <Select.Option key={fk} value={fk}>
                  {t(`themes.cr.common.ledFont.${fk}`)}
                </Select.Option>
              ))}
            </Select>
          </div>
          <div className="flex items-center gap-1.5">
            <Typography.Text size="small" className="w-11 shrink-0">
              {t(`${SCOPE}.rowFontSize`)}
            </Typography.Text>
            <InputNumber
              size="small"
              min={6}
              max={48}
              step={1}
              suffix="px"
              value={row.fontSize ?? 13}
              style={{ flex: 1 }}
              onChange={val =>
                handleFieldChange(index, "fontSize", clamp(val, 6, 48, 13))
              }
            />
          </div>
          <div className="flex items-center gap-1.5">
            <Typography.Text size="small" className="w-11 shrink-0">
              {t(`${SCOPE}.rowColor`)}
            </Typography.Text>
            <div className="flex-1 min-w-0">
              <CustomColorPicker
                currentTheme={CR_THEME_INDEX}
                value={row.color || LED_YELLOW}
                onChange={color =>
                  handleFieldChange(index, "color", color || LED_YELLOW)
                }
              />
            </div>
          </div>
        </div>
      ))}

      {/* 底部增减按钮（同成都 StationNumber） */}
      <div className="flex gap-2 items-center justify-center">
        <Button
          type="primary"
          size="small"
          onClick={handleAdd}
          disabled={rows.length >= MAX_TEXT_ROWS}
        >
          +
        </Button>
        {rows.length > 1 && (
          <Button
            type="danger"
            size="small"
            onClick={() => handleRemove(rows.length - 1)}
          >
            -
          </Button>
        )}
      </div>
    </div>
  );
}

/**
 * 站台 LED 屏矢量方向箭头：
 * 国铁站台屏无论配哪种字体，方向箭头都是细细长长的燕尾内凹三角头（绝非胖嘟嘟的粗短块箭头）。
 * - 水平宽箭头（wideHorizontal 下的 ← / →）：修长细杆 + 锐利燕尾内凹箭头；
 * - 斜向与竖向箭头（↘ / ↙ / ↗ / ↖ / ↑ / ↓）：同款纤细修长燕尾箭头，8 方向统一精致。
 */
function LedArrow({
  symbol,
  size,
  color,
  enableGlow,
  wideHorizontal = false,
}: {
  symbol: string;
  size: number;
  color: string;
  enableGlow: boolean;
  wideHorizontal?: boolean;
}) {
  if (wideHorizontal && (symbol === "→" || symbol === "←")) {
    const w = Math.round(size * 2.25);
    const h = size;
    const isLeft = symbol === "←";
    return (
      <svg
        width={w}
        height={h}
        viewBox="0 0 36 14"
        style={{
          display: "block",
          flexShrink: 0,
          filter: makeArrowGlow(color, enableGlow),
        }}
        aria-hidden="true"
      >
        <g transform={isLeft ? "translate(36 0) scale(-1 1)" : undefined}>
          {/* 细长直杆 + 燕尾内凹尖头 */}
          <path
            d="M1 6.0 H25.0 L21.6 2.0 L35.0 7.0 L21.6 12.0 L25.0 8.0 H1 Z"
            fill={color}
          />
        </g>
      </svg>
    );
  }

  const rotMap: Record<string, number> = {
    "→": 0,
    "↘": 45,
    "↓": 90,
    "↙": 135,
    "←": 180,
    "↖": 225,
    "↑": 270,
    "↗": 315,
  };
  const deg = rotMap[symbol];
  if (deg === undefined) {
    return (
      <span
        style={{
          color,
          fontSize: size,
          fontWeight: 500,
          lineHeight: 1,
        }}
      >
        {symbol}
      </span>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{
        display: "block",
        flexShrink: 0,
        filter: enableGlow ? `drop-shadow(0 0 1.8px ${color})` : undefined,
      }}
      aria-hidden="true"
    >
      <g transform={`rotate(${deg} 12 12)`}>
        {/* 细长杆 + 精致燕尾内凹三角头（8 方向通用，不裁边、不显胖） */}
        <path
          d="M0.5 11.15 H16.4 L13.6 7.8 L23.5 12.0 L13.6 16.2 L16.4 12.85 H0.5 Z"
          fill={color}
        />
      </g>
    </svg>
  );
}

/** 解析左侧车厢指引行开头的方向箭头（如 "↑ 1车" → 实心 ↑ + "1车"） */
function renderCoachLine(
  text: string,
  color: string,
  enableGlow: boolean,
  glowShadow: string
) {
  const m = /^([↑↓←→↖↗↘↙])\s*(.*)$/.exec(text);
  if (!m) {
    return (
      <span
        style={{
          color,
          fontSize: 12,
          fontWeight: 700,
          letterSpacing: "-0.02em",
          whiteSpace: "nowrap",
          textShadow: glowShadow,
        }}
      >
        {text}
      </span>
    );
  }
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        gap: 3,
      }}
    >
      <LedArrow
        symbol={m[1]}
        size={12}
        color={color}
        enableGlow={enableGlow}
      />
      <span
        style={{
          color,
          fontSize: 12.5,
          fontWeight: 700,
          whiteSpace: "nowrap",
          textShadow: glowShadow,
          flex: 1,
          textAlign: "center",
        }}
      >
        {m[2]}
      </span>
    </span>
  );
}

export const ledScreenEditorConfig = (
  t: (key: string) => string
): EditorConfig => {
  const isTrain = (p: Record<string, unknown>) =>
    (p.mode ?? "train") === "train";
  const isPlatform = (p: Record<string, unknown>) => p.mode === "platform";
  const isPlatformClassic = (p: Record<string, unknown>) =>
    isPlatform(p) && (p.platformStyle ?? "classic") === "classic";
  const isPlatformCoachCol = (p: Record<string, unknown>) =>
    isPlatform(p) && p.platformStyle === "coachColumn";
  const isText = (p: Record<string, unknown>) => p.mode === "text";
  const isTrainOrPlatform = (p: Record<string, unknown>) =>
    isTrain(p) || isPlatform(p);

  return {
    forms: [
      commonSelectFormItem(t, SCOPE, "mode", "ledMode", [
        "train",
        "platform",
        "text",
      ]),
      {
        key: "platformPreset",
        label: `${SCOPE}.platformPreset`,
        element: <PlatformPresetPicker />,
        visible: isPlatform,
        batch: true,
      },
      {
        ...commonSelectFormItem(
          t,
          SCOPE,
          "platformStyle",
          "ledPlatformStyle",
          ["classic", "coachColumn"]
        ),
        visible: isPlatform,
      },
      commonSelectFormItem(t, SCOPE, "font", "ledFont", LED_FONT_KEYS),
      numberFormItem(SCOPE, "width", WIDTH_MIN, WIDTH_MAX, 10),

      // --- 检票口车次表专属 ---
      {
        key: "showHeader",
        label: `${SCOPE}.showHeader`,
        element: <Switch />,
        visible: isTrain,
      },
      {
        key: "trains",
        label: `${SCOPE}.trains`,
        element: <TrainArrayEditor />,
        visible: isTrain,
      },

      // --- 站台车次屏：通用字段 ---
      { ...textFormItem(SCOPE, "trainNo"), visible: isPlatform },
      { ...textFormItem(SCOPE, "departTime"), visible: isPlatform },
      { ...textFormItem(SCOPE, "platformArrow"), visible: isPlatform },
      {
        ...commonSelectFormItem(t, SCOPE, "arrowSide", "ledArrowSide", [
          "left",
          "right",
        ]),
        visible: p =>
          isPlatformClassic(p) && String(p.platformArrow ?? "").trim() !== "",
      },
      {
        ...colorFormItem(SCOPE, "arrowColor"),
        visible: p =>
          isPlatformClassic(p) && String(p.platformArrow ?? "").trim() !== "",
      },

      // --- 站台车次屏：经典多行专属（始发站 / 中间连接词 / 终到站 / 可选第3扩展行 / 底行右侧附字） ---
      { ...textFormItem(SCOPE, "origin"), visible: isPlatformClassic },
      { ...textFormItem(SCOPE, "routeConnector"), visible: isPlatformClassic },
      { ...textFormItem(SCOPE, "destination"), visible: isPlatformClassic },
      { ...textFormItem(SCOPE, "extraLine"), visible: isPlatformClassic },
      {
        ...colorFormItem(SCOPE, "extraLineColor"),
        visible: p =>
          isPlatformClassic(p) && String(p.extraLine ?? "").trim() !== "",
      },

      // --- 站台车次屏：左侧车厢栏专属（郑州东样式） ---
      { ...textFormItem(SCOPE, "coachTop"), visible: isPlatformCoachCol },
      { ...textFormItem(SCOPE, "coachCurrent"), visible: isPlatformCoachCol },
      { ...textFormItem(SCOPE, "coachBottom"), visible: isPlatformCoachCol },
      { ...textFormItem(SCOPE, "routeInfo"), visible: isPlatformCoachCol },
      { ...textFormItem(SCOPE, "landmark"), visible: isPlatformCoachCol },
      { ...colorFormItem(SCOPE, "landmarkColor"), visible: isPlatformCoachCol },

      // --- 底部提示行（车次表 & 经典三行站台屏共用） ---
      {
        ...textFormItem(SCOPE, "notice"),
        visible: p => isTrain(p) || isPlatformClassic(p),
      },
      {
        ...textFormItem(SCOPE, "noticeRight"),
        visible: isPlatformClassic,
      },

      // --- 车次表 / 站台屏配色 ---
      {
        ...colorFormItem(SCOPE, "headerColor"),
        visible: p =>
          (isTrain(p) && p.showHeader !== false) || isPlatformClassic(p),
      },
      { ...colorFormItem(SCOPE, "dataColor"), visible: isTrainOrPlatform },
      {
        ...colorFormItem(SCOPE, "statusColor"),
        visible: p => isTrain(p) || isPlatformCoachCol(p),
      },
      {
        ...colorFormItem(SCOPE, "noticeColor"),
        visible: p =>
          (isTrain(p) || isPlatformClassic(p)) &&
          String(p.notice ?? "").trim() !== "",
      },

      // --- 自由文本专属（多行卡片追加 + 每行独立字体/字号/颜色） ---
      {
        key: "textRows",
        label: `${SCOPE}.textRows`,
        element: <TextRowArrayEditor />,
        visible: isText,
      },

      // --- 通用屏幕外观 ---
      colorFormItem(SCOPE, "screenBg"),
      {
        ...colorFormItem(SCOPE, "innerBorderColor"),
        visible: isPlatformClassic,
      },
      {
        key: "showBorder",
        label: `${SCOPE}.showBorder`,
        element: <Switch />,
      },
      {
        key: "dotMatrix",
        label: `${SCOPE}.dotMatrix`,
        element: <Switch />,
      },
      {
        key: "glow",
        label: `${SCOPE}.glow`,
        element: <Switch />,
      },
    ],
  };
};

interface TrainColumnDef {
  key: keyof Pick<
    LedTrainRow,
    "trainNo" | "destination" | "departTime" | "coaches" | "platform" | "status"
  >;
  header: string;
  flex: number;
}

const ALL_TRAIN_COLUMNS: TrainColumnDef[] = [
  { key: "trainNo", header: "车次", flex: 1.15 },
  { key: "destination", header: "终到站", flex: 1.35 },
  { key: "departTime", header: "开点", flex: 1.05 },
  { key: "coaches", header: "车厢", flex: 0.95 },
  { key: "platform", header: "站台", flex: 0.75 },
  { key: "status", header: "状态", flex: 1.45 },
];

function LedScreen(props: LedScreenProps) {
  const {
    mode = ledScreenDefaultProps.mode,
    platformStyle = ledScreenDefaultProps.platformStyle,
    font = ledScreenDefaultProps.font,
    width = ledScreenDefaultProps.width,
    showHeader = ledScreenDefaultProps.showHeader,
    trainNo = ledScreenDefaultProps.trainNo,
    origin = ledScreenDefaultProps.origin,
    routeConnector = ledScreenDefaultProps.routeConnector,
    destination = ledScreenDefaultProps.destination,
    extraLine = ledScreenDefaultProps.extraLine,
    extraLineColor = ledScreenDefaultProps.extraLineColor,
    innerBorderColor = ledScreenDefaultProps.innerBorderColor,
    departTime = ledScreenDefaultProps.departTime,
    notice = ledScreenDefaultProps.notice,
    noticeRight = ledScreenDefaultProps.noticeRight,
    arrowSide = ledScreenDefaultProps.arrowSide,
    platformArrow = ledScreenDefaultProps.platformArrow,
    arrowColor = ledScreenDefaultProps.arrowColor,
    coachTop = ledScreenDefaultProps.coachTop,
    coachCurrent = ledScreenDefaultProps.coachCurrent,
    coachBottom = ledScreenDefaultProps.coachBottom,
    routeInfo = ledScreenDefaultProps.routeInfo,
    landmark = ledScreenDefaultProps.landmark,
    landmarkColor = ledScreenDefaultProps.landmarkColor,
    headerColor = ledScreenDefaultProps.headerColor,
    dataColor = ledScreenDefaultProps.dataColor,
    statusColor = ledScreenDefaultProps.statusColor,
    noticeColor = ledScreenDefaultProps.noticeColor,
    screenBg = ledScreenDefaultProps.screenBg,
    showBorder = ledScreenDefaultProps.showBorder,
    dotMatrix = ledScreenDefaultProps.dotMatrix,
    glow: enableGlow = ledScreenDefaultProps.glow,
    background = ledScreenDefaultProps.background,
  } = props;

  const boxW = clamp(width, WIDTH_MIN, WIDTH_MAX, DEFAULT_WIDTH);
  const fontFamily = LED_FONT_FAMILY[font ?? "simhei"] ?? LED_FONT_FAMILY.simhei;
  const glowOn = Boolean(enableGlow);
  const glowFor = (c: string) => makeLedGlow(c, glowOn);

  // 检票口车次表：解析多车次列表（最多 4 趟），仅显示至少有一趟车填了值的列
  const trainRows = resolveTrains(props).slice(0, MAX_TRAINS);
  const activeColumns = ALL_TRAIN_COLUMNS.filter(col =>
    trainRows.some(r => String(r[col.key] ?? "").trim() !== "")
  );
  const hasNotice = Boolean(notice?.trim());
  const totalTableRows =
    (showHeader && activeColumns.length > 0 ? 1 : 0) +
    trainRows.length +
    (hasNotice ? 1 : 0);

  const headerFontSize =
    totalTableRows <= 2 ? 13 : totalTableRows === 3 ? 11 : totalTableRows === 4 ? 10 : 8.5;
  const dataFontSize =
    totalTableRows <= 1
      ? 18
      : totalTableRows === 2
        ? 15
        : totalTableRows === 3
          ? 12.5
          : totalTableRows === 4
            ? 10.5
            : totalTableRows === 5
              ? 9.2
              : 8;
  const noticeFontSize = totalTableRows <= 3 ? 10 : totalTableRows === 4 ? 9 : 8;

  // 自由文本行（支持每行独立字体、字号与颜色）
  const textRows = resolveTextRows(props).filter(
    r => String(r.text ?? "").trim() !== ""
  );

  // 站台车次屏（coachColumn 模式）：左侧三行车厢指引
  const platformCoachLines = [
    coachTop?.trim() ?? "",
    coachCurrent?.trim() ?? "",
    coachBottom?.trim() ?? "",
  ].filter(s => s.length > 0);

  // 经典三行模式原样显示 departTime（支持 "07:25开" / "[y:开点] 19:58" / "请您按[r:蓝色]地标排队" 等）；
  // 左侧车厢栏模式（郑州东）如果只填了纯时间 HH:MM 则贴心补上「开」
  const rawDepart = departTime?.trim() ?? "";
  const departLabel = rawDepart
    ? /^\d{1,2}:\d{2}$/.test(rawDepart)
      ? `${rawDepart}开`
      : rawDepart
    : "";

  const isClassicPlatform = (platformStyle ?? "classic") === "classic";
  const arrowSym = platformArrow?.trim() ?? "";
  const classicArrowColor = arrowColor ?? headerColor ?? LED_RED;
  const hasNoticeRight = Boolean(noticeRight?.trim());
  const hasExtraLine = Boolean(extraLine?.trim());
  const hasClassicBottom = hasNotice || hasNoticeRight;
  const classicRowCount =
    1 +
    (origin?.trim() || routeConnector?.trim() || destination?.trim() ? 1 : 0) +
    (hasExtraLine ? 1 : 0) +
    (hasClassicBottom ? 1 : 0);
  const classicMainFs =
    classicRowCount >= 4 ? 12.5 : classicRowCount === 3 ? 15.5 : 18.5;
  const classicExtraFs = classicRowCount >= 4 ? 10.5 : 12.5;
  const classicBottomFs = classicRowCount >= 4 ? 10 : 12;
  const connectorText = routeConnector?.trim() ?? "";
  // 识别纯箭头（→ / ←）以及带行内色标的箭头（如 [r:→] / [y:→]），统一用细长燕尾矢量箭头渲染
  const taggedConnectorArrow = /^\[([rygow]):([←→])\]$/.exec(connectorText);
  const connectorArrowSym =
    connectorText === "→" || connectorText === "←"
      ? connectorText
      : taggedConnectorArrow?.[2] ?? "";
  const connectorArrowColor = taggedConnectorArrow
    ? INLINE_COLOR_MAP[taggedConnectorArrow[1]]
    : dataColor ?? LED_YELLOW;
  const row2Color = dataColor ?? headerColor ?? LED_RED;
  const extraColor = extraLineColor || row2Color;
  const innerFrameColor = innerBorderColor?.trim() ?? "";

  const borderSideGuard = showBorder ? 2 : 0;

  return (
    <BackgroundBox
      background={background}
      style={{
        height: ROW_H,
        width: boxW + borderSideGuard * 2,
        display: "flex",
        alignItems: "stretch",
        justifyContent: "stretch",
        padding: borderSideGuard > 0 ? `0 ${borderSideGuard}px` : 0,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          backgroundColor: screenBg ?? LED_BG,
          // 底层：未点亮的 LED 灯珠微弱暗格（1.6px 细间距，还原模组底面且不干扰小字识读）
          backgroundImage: dotMatrix
            ? "radial-gradient(circle, rgba(255,255,255,0.06) 0.45px, transparent 0.65px)"
            : undefined,
          backgroundSize: dotMatrix ? "1.6px 1.6px" : undefined,
          // 保留原有 3px 亮银色金属边框质感
          border: showBorder ? "3px solid #B0B5BD" : "none",
          boxShadow: showBorder
            ? "inset 0 0 0 1px #52575E, inset 0 0 6px rgba(0,0,0,0.9)"
            : "inset 0 0 5px rgba(0,0,0,0.85)",
          borderRadius: 0,
          boxSizing: "border-box",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-evenly",
          padding: "2px 6px",
          fontFamily,
          lineHeight: 1.08,
          userSelect: "none",
        }}
      >
        {mode === "text" ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-evenly",
              alignItems: "center",
              width: "100%",
              height: "100%",
            }}
          >
            {textRows.map((item, idx) => {
              const rowColor = item.color || LED_YELLOW;
              return (
                <div
                  key={idx}
                  style={{
                    color: rowColor,
                    fontSize: clamp(item.fontSize, 6, 48, 13),
                    fontFamily: item.font
                      ? LED_FONT_FAMILY[item.font]
                      : fontFamily,
                    fontWeight: 500,
                    letterSpacing: "0.04em",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "clip",
                    textShadow: glowFor(rowColor),
                  }}
                >
                  {renderRichLedText(item.text, rowColor, glowOn)}
                </div>
              );
            })}
          </div>
        ) : mode === "platform" && isClassicPlatform ? (
          /* 经典多行站台车次屏（支持 2/3/4 行自适应、连接词/箭头/扩展双语行/底行右段/行内混色/像素火车图标） */
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-evenly",
              alignItems: "stretch",
              width: "100%",
              height: "100%",
              border: innerFrameColor
                ? `1px solid ${innerFrameColor}`
                : undefined,
              padding: innerFrameColor ? "1px 3px" : undefined,
              boxSizing: "border-box",
            }}
          >
            {/* 第 1 行：车次 + 顶行右段（开点/排队提示等，可留空） + 方向箭头（左/右可选） */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent:
                  arrowSym && !rawDepart ? "center" : "space-between",
                gap: arrowSym && !rawDepart ? 10 : 6,
                width: "100%",
                whiteSpace: "nowrap",
                overflow: "hidden",
              }}
            >
              {arrowSym && arrowSide === "left" && (
                <LedArrow
                  symbol={arrowSym}
                  size={classicRowCount >= 4 ? 11 : 13}
                  color={classicArrowColor}
                  enableGlow={glowOn}
                  wideHorizontal
                />
              )}
              <div
                style={{
                  flex: arrowSym && !rawDepart ? undefined : 1,
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent:
                    arrowSym && arrowSide === "left" && rawDepart
                      ? "space-between"
                      : rawDepart
                        ? "space-evenly"
                        : "center",
                  gap: 8,
                  minWidth: 0,
                  overflow: "hidden",
                }}
              >
                {trainNo?.trim() && (
                  <span
                    style={{
                      color: headerColor ?? LED_RED,
                      fontSize: classicMainFs,
                      fontWeight: 700,
                      letterSpacing: "0.02em",
                      textShadow: glowFor(headerColor ?? LED_RED),
                    }}
                  >
                    {renderRichLedText(
                      trainNo.trim(),
                      headerColor ?? LED_RED,
                      glowOn
                    )}
                  </span>
                )}
                {rawDepart && (
                  <span
                    style={{
                      color: headerColor ?? LED_RED,
                      fontSize: classicMainFs,
                      fontWeight: 700,
                      letterSpacing: "0.02em",
                      textShadow: glowFor(headerColor ?? LED_RED),
                    }}
                  >
                    {renderRichLedText(
                      rawDepart,
                      headerColor ?? LED_RED,
                      glowOn
                    )}
                  </span>
                )}
              </div>
              {arrowSym && arrowSide !== "left" && (
                <LedArrow
                  symbol={arrowSym}
                  size={classicRowCount >= 4 ? 11 : 13}
                  color={classicArrowColor}
                  enableGlow={glowOn}
                  wideHorizontal
                />
              )}
            </div>

            {/* 第 2 行：始发站/时间 + 连接词（可文字可矢量箭头） + 终到站 */}
            {(origin?.trim() || connectorText || destination?.trim()) && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-evenly",
                  gap: 6,
                  width: "100%",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  fontSize: classicMainFs,
                  fontWeight: 700,
                  letterSpacing: "0.03em",
                }}
              >
                {origin?.trim() && (
                  <span
                    style={{
                      color: row2Color,
                      textShadow: glowFor(row2Color),
                    }}
                  >
                    {renderRichLedText(origin.trim(), row2Color, glowOn)}
                  </span>
                )}
                {connectorText &&
                  (connectorArrowSym ? (
                    <LedArrow
                      symbol={connectorArrowSym}
                      size={classicRowCount >= 4 ? 10 : 12}
                      color={connectorArrowColor}
                      enableGlow={glowOn}
                      wideHorizontal
                    />
                  ) : (
                    <span
                      style={{
                        color: row2Color,
                        textShadow: glowFor(row2Color),
                      }}
                    >
                      {renderRichLedText(connectorText, row2Color, glowOn)}
                    </span>
                  ))}
                {destination?.trim() && (
                  <span
                    style={{
                      color: row2Color,
                      textShadow: glowFor(row2Color),
                    }}
                  >
                    {renderRichLedText(destination.trim(), row2Color, glowOn)}
                  </span>
                )}
              </div>
            )}

            {/* 可选第 3 行（扩展行）：四行双语拼音（北京南/德州东/上海虹桥）或车厢方向行（海拉尔/牙克石） */}
            {hasExtraLine && (
              <div
                style={{
                  width: "100%",
                  textAlign: "center",
                  color: extraColor,
                  fontSize: classicExtraFs,
                  fontWeight: 600,
                  letterSpacing: "0.02em",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textShadow: glowFor(extraColor),
                }}
              >
                {renderRichLedText(extraLine?.trim() ?? "", extraColor, glowOn)}
              </div>
            )}

            {/* 底行：车厢指引/安全提示 + 可选右侧附字（如实时时钟 13:39） */}
            {hasClassicBottom && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent:
                    hasNotice && hasNoticeRight
                      ? "space-between"
                      : hasNoticeRight
                        ? "flex-end"
                        : "center",
                  gap: 6,
                  width: "100%",
                  fontSize: classicBottomFs,
                  fontWeight: 600,
                  letterSpacing: "0.01em",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
              >
                {hasNotice && (
                  <span
                    style={{
                      color: noticeColor ?? LED_YELLOW,
                      textShadow: glowFor(noticeColor ?? LED_YELLOW),
                      overflow: "hidden",
                    }}
                  >
                    {renderRichLedText(
                      notice?.trim() ?? "",
                      noticeColor ?? LED_YELLOW,
                      glowOn
                    )}
                  </span>
                )}
                {hasNoticeRight && (
                  <span
                    style={{
                      color: headerColor ?? LED_RED,
                      textShadow: glowFor(headerColor ?? LED_RED),
                      flexShrink: 0,
                    }}
                  >
                    {renderRichLedText(
                      noticeRight?.trim() ?? "",
                      headerColor ?? LED_RED,
                      glowOn
                    )}
                  </span>
                )}
              </div>
            )}
          </div>
        ) : mode === "platform" ? (
          /* 左侧车厢栏站台车次屏（郑州东 28/29 站台实拍版式） */
          <div
            style={{
              display: "flex",
              alignItems: "stretch",
              width: "100%",
              height: "100%",
              gap: 6,
            }}
          >
            {platformCoachLines.length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "1px 0",
                  flexShrink: 0,
                  width: 50,
                }}
              >
                {platformCoachLines.map((line, idx) => (
                  <div
                    key={idx}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {renderCoachLine(
                      line,
                      dataColor ?? LED_YELLOW,
                      glowOn,
                      glowFor(dataColor ?? LED_YELLOW)
                    )}
                  </div>
                ))}
              </div>
            )}
            <div
              style={{
                flex: 1,
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                alignItems: "stretch",
                padding: "1px 0",
              }}
            >
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 6,
                  width: "100%",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
              >
                {departLabel && (
                  <span
                    style={{
                      color: statusColor ?? LED_GREEN,
                      fontSize: 18,
                      fontWeight: 700,
                      letterSpacing: "-0.02em",
                      textShadow: glowFor(statusColor ?? LED_GREEN),
                    }}
                  >
                    {departLabel}
                  </span>
                )}
                {trainNo?.trim() && (
                  <span
                    style={{
                      color: dataColor ?? LED_YELLOW,
                      fontSize: 23,
                      fontWeight: 800,
                      letterSpacing: "-0.02em",
                      textShadow: glowFor(dataColor ?? LED_YELLOW),
                    }}
                  >
                    {trainNo.trim()}
                  </span>
                )}
                {arrowSym && (
                  <LedArrow
                    symbol={arrowSym}
                    size={19}
                    color={dataColor ?? LED_YELLOW}
                    enableGlow={glowOn}
                  />
                )}
              </div>
              {(routeInfo?.trim() || landmark?.trim()) && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 4,
                    width: "100%",
                    fontSize: 12,
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    paddingBottom: 1,
                  }}
                >
                  {routeInfo?.trim() && (
                    <span
                      style={{
                        color: statusColor ?? LED_GREEN,
                        textShadow: glowFor(statusColor ?? LED_GREEN),
                      }}
                    >
                      {routeInfo.trim()}
                    </span>
                  )}
                  {landmark?.trim() && (
                    <span
                      style={{
                        color: landmarkColor ?? LED_ORANGE,
                        textShadow: glowFor(landmarkColor ?? LED_ORANGE),
                      }}
                    >
                      {landmark.trim()}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* 检票口车次表：支持最多 4 趟车次 + 自动列裁剪 + 底部提示行 */
          <>
            {showHeader && activeColumns.length > 0 && (
              <div
                style={{
                  display: "flex",
                  width: "100%",
                  alignItems: "center",
                }}
              >
                {activeColumns.map(col => (
                  <div
                    key={col.key}
                    style={{
                      flex: col.flex,
                      textAlign: "center",
                      color: headerColor ?? LED_RED,
                      fontSize: headerFontSize,
                      fontWeight: 500,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textShadow: glowFor(headerColor ?? LED_RED),
                    }}
                  >
                    {col.header}
                  </div>
                ))}
              </div>
            )}

            {activeColumns.length > 0 &&
              trainRows.map((row, rowIdx) => (
                <div
                  key={rowIdx}
                  style={{
                    display: "flex",
                    width: "100%",
                    alignItems: "center",
                  }}
                >
                  {activeColumns.map(col => {
                    const isStatus = col.key === "status";
                    const cellColor = isStatus
                      ? row.statusColor || statusColor || LED_GREEN
                      : dataColor ?? LED_YELLOW;
                    return (
                      <div
                        key={col.key}
                        style={{
                          flex: col.flex,
                          textAlign: "center",
                          color: cellColor,
                          fontSize: dataFontSize,
                          fontWeight: 500,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textShadow: glowFor(cellColor),
                        }}
                      >
                        {String(row[col.key] ?? "").trim()}
                      </div>
                    );
                  })}
                </div>
              ))}

            {hasNotice && (
              <div
                style={{
                  width: "100%",
                  textAlign: "center",
                  color: noticeColor ?? LED_YELLOW,
                  fontSize: noticeFontSize,
                  fontWeight: 400,
                  letterSpacing: "0.02em",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                  paddingTop: 1,
                  textShadow: glowFor(noticeColor ?? LED_YELLOW),
                }}
              >
                {notice?.trim()}
              </div>
            )}
          </>
        )}

        {/* 上层细密灯珠孔径遮罩：1.6px 细间距 + 轻度半透明暗纹，保留点阵质感同时确保小字清晰可读 */}
        {dotMatrix && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              backgroundImage:
                "radial-gradient(circle, rgba(0,0,0,0) 55%, rgba(0,0,0,0.26) 84%, rgba(0,0,0,0.42) 100%)",
              backgroundSize: "1.6px 1.6px",
            }}
          />
        )}
      </div>
    </BackgroundBox>
  );
}

LedScreen.getEditorConfig = (t: (key: string) => string) =>
  ledScreenEditorConfig(t);

export default LedScreen;
