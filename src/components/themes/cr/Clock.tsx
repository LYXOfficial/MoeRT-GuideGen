import { useEffect, useState } from "react";
import { Switch } from "@douyinfe/semi-ui";
import type { EditorConfig } from "../../../interfaces/editor";
import colors, { fontFamilyEn } from "./define/colors";
import { EDGE_PAD, ROW_H } from "./define/layout";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  commonSelectFormItem,
  numberFormItem,
} from "./Background";

/**
 * 国铁车站子母钟（圆形表盘时钟）。
 *
 * 对应现实中国铁高铁站 / 普速站检票口灯箱与站台双面显示屏中央的白色圆盘子母钟：
 *  - 高对比度纯白圆形表盘 + 深色金属外框
 *  - 60 格精细分钟刻度（整点加粗）
 *  - 两种经典表盘样式：
 *    1. `numbers`：1–12 粗体无衬线阿拉伯数字（最常见于检票口与站台大屏）
 *    2. `bars`：12 条粗黑整点条形刻度（现代新建车站母子钟样式）
 *  - 粗黑棒形时针 / 分针（带尾部配重）+ 可选细红秒针
 *  - 支持实时系统时间（每秒走动）或固定自定义时间（方便排图与导出）
 */
export type ClockMode = "live" | "custom";
export type ClockDialStyle = "quarter" | "numbers" | "bars";

export interface ClockProps {
  /** 时间模式：实时走动 / 自定义固定时间 */
  mode?: ClockMode;
  /** 自定义小时（0–23） */
  hour?: number;
  /** 自定义分钟（0–59） */
  minute?: number;
  /** 自定义秒数（0–59） */
  second?: number;
  /** 是否显示秒针 */
  showSecond?: boolean;
  /** 表盘样式：阿拉伯数字 / 条形刻度 */
  dialStyle?: ClockDialStyle;
  /** 表盘直径（px，默认 56） */
  size?: number;
  /** 表盘底色（默认纯白） */
  faceColor?: string;
  /** 外框颜色（默认深灰） */
  frameColor?: string;
  /** 刻度与时分针颜色（默认纯黑） */
  handColor?: string;
  /** 秒针颜色（默认国铁警示红） */
  secondColor?: string;
  /** 组件背景色（transparent 体系） */
  background?: string;
}

const SCOPE = "themes.cr.components.Clock.props";

const DEFAULT_SIZE = 56;
const SIZE_MIN = 24;
const SIZE_MAX = 64;

export const clockDefaultProps: ClockProps = {
  mode: "live",
  hour: 12,
  minute: 15,
  second: 0,
  showSecond: false,
  dialStyle: "quarter",
  size: DEFAULT_SIZE,
  faceColor: colors.backgroundWhite,
  frameColor: "#24272D",
  handColor: "#14161A",
  secondColor: colors.signRed,
  background: colors.transparent,
};

const clamp = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Number(v);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : fallback));
};

export const clockEditorConfig = (
  t: (key: string) => string
): EditorConfig => {
  const isCustom = (p: Record<string, unknown>) => p.mode === "custom";
  const hasSecond = (p: Record<string, unknown>) => Boolean(p.showSecond);
  return {
    forms: [
      commonSelectFormItem(t, SCOPE, "mode", "clockMode", ["live", "custom"]),
      { ...numberFormItem(SCOPE, "hour", 0, 23, 1), visible: isCustom },
      { ...numberFormItem(SCOPE, "minute", 0, 59, 1), visible: isCustom },
      {
        ...numberFormItem(SCOPE, "second", 0, 59, 1),
        visible: p => isCustom(p) && hasSecond(p),
      },
      {
        key: "showSecond",
        label: `${SCOPE}.showSecond`,
        element: <Switch />,
      },
      commonSelectFormItem(t, SCOPE, "dialStyle", "clockDial", [
        "quarter",
        "numbers",
        "bars",
      ]),
      numberFormItem(SCOPE, "size", SIZE_MIN, SIZE_MAX, 1),
      colorFormItem(SCOPE, "faceColor"),
      colorFormItem(SCOPE, "frameColor"),
      colorFormItem(SCOPE, "handColor"),
      { ...colorFormItem(SCOPE, "secondColor"), visible: hasSecond },
      ...backgroundFormItems(SCOPE),
    ],
  };
};

/** 60 个刻度点预先生成，渲染在 100×100 的规范化坐标系中（圆心 50,50） */
const TICKS = Array.from({ length: 60 }, (_, i) => i);
const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);

function Clock({
  mode = clockDefaultProps.mode,
  hour = clockDefaultProps.hour,
  minute = clockDefaultProps.minute,
  second = clockDefaultProps.second,
  showSecond = clockDefaultProps.showSecond,
  dialStyle = clockDefaultProps.dialStyle,
  size = clockDefaultProps.size,
  faceColor = clockDefaultProps.faceColor,
  frameColor = clockDefaultProps.frameColor,
  handColor = clockDefaultProps.handColor,
  secondColor = clockDefaultProps.secondColor,
  background = clockDefaultProps.background,
}: ClockProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (mode !== "live") return;
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [mode]);

  const d = clamp(size, SIZE_MIN, SIZE_MAX, DEFAULT_SIZE);
  const boxW = Math.ceil(d) + EDGE_PAD * 2;

  const h =
    mode === "live" ? now.getHours() : clamp(hour, 0, 23, 10);
  const m =
    mode === "live" ? now.getMinutes() : clamp(minute, 0, 59, 10);
  const s =
    mode === "live" ? now.getSeconds() : clamp(second, 0, 59, 30);

  // 指针角度（0° 指向 12 点，顺时针）
  const secDeg = s * 6;
  const minDeg = m * 6 + (showSecond ? s * 0.1 : 0);
  const hourDeg = (h % 12) * 30 + m * 0.5;

  const isBars = dialStyle === "bars";
  const isQuarter = dialStyle === "quarter";
  const QUARTER_HOURS = [12, 3, 6, 9];

  return (
    <BackgroundBox
      background={background}
      style={{
        height: ROW_H,
        width: boxW,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        style={{ width: d, height: d, display: "block" }}
        viewBox="0 0 100 100"
      >
        {/* 外层极窄深色金属表圈（实拍图郑州东/珠海机场子母钟表圈均极窄，无厚重双层银圈） */}
        <circle cx={50} cy={50} r={49.5} fill={frameColor} />
        {/* 高对比度纯白表盘 */}
        <circle cx={50} cy={50} r={46.8} fill={faceColor} />
        {/* 表盘与表圈交界的一道极细凹槽线 */}
        <circle
          cx={50}
          cy={50}
          r={46.4}
          fill="none"
          stroke="rgba(0,0,0,0.16)"
          strokeWidth={0.8}
        />

        {/* 刻度层：
            - quarter（郑州东 28/29 站台实拍）：12/3/6/9 瘦高纤细数字 + 其余 8 个整点细短线，极简大留白
            - numbers（珠海机场 3/4 站台实拍）：最外圈 60 粒细圆点刻度 + 1–12 清晰大方阿拉伯数字
            - bars（烟台持久/工业条形子母钟）：60 格细分钟线 + 12 条粗黑矩形整点条 */}
        {isQuarter
          ? HOURS.filter(n => n % 3 !== 0).map(num => (
              <line
                key={num}
                x1={50}
                y1={50 - 43.4}
                x2={50}
                y2={50 - 37.8}
                stroke={handColor}
                strokeWidth={1.05}
                strokeLinecap="butt"
                transform={`rotate(${num * 30} 50 50)`}
              />
            ))
          : isBars
            ? TICKS.map(i => {
                const isHour = i % 5 === 0;
                const isQuarterTick = i % 15 === 0;
                const outerR = 44.6;
                const innerR = isQuarterTick ? 33.2 : isHour ? 35.6 : 41.8;
                const sw = isQuarterTick ? 3.0 : isHour ? 2.1 : 0.85;
                return (
                  <line
                    key={i}
                    x1={50}
                    y1={50 - outerR}
                    x2={50}
                    y2={50 - innerR}
                    stroke={handColor}
                    strokeWidth={sw}
                    strokeLinecap="butt"
                    transform={`rotate(${i * 6} 50 50)`}
                  />
                );
              })
            : TICKS.map(i => {
                const isHour = i % 5 === 0;
                const rad = ((i * 6 - 90) * Math.PI) / 180;
                const r = 43.6;
                return (
                  <circle
                    key={i}
                    cx={50 + r * Math.cos(rad)}
                    cy={50 + r * Math.sin(rad)}
                    r={isHour ? 1.05 : 0.52}
                    fill={handColor}
                    opacity={isHour ? 0.92 : 0.55}
                  />
                );
              })}

        {/* 阿拉伯数字 */}
        {isQuarter &&
          QUARTER_HOURS.map(num => {
            const rad = ((num * 30 - 90) * Math.PI) / 180;
            const r = 37.2;
            const x = 50 + r * Math.cos(rad);
            const y = 50 + r * Math.sin(rad);
            return (
              <g
                key={num}
                transform={`translate(${x} ${y}) scale(0.84 1.08)`}
              >
                <text
                  x={0}
                  y={0}
                  fill={handColor}
                  fontFamily={fontFamilyEn}
                  fontSize={13.4}
                  fontWeight={400}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {num}
                </text>
              </g>
            );
          })}
        {!isQuarter &&
          !isBars &&
          HOURS.map(num => {
            const rad = ((num * 30 - 90) * Math.PI) / 180;
            const r = 33.8;
            const x = 50 + r * Math.cos(rad);
            const y = 50 + r * Math.sin(rad);
            return (
              <text
                key={num}
                x={x}
                y={y}
                fill={handColor}
                fontFamily={fontFamilyEn}
                fontSize={13.2}
                fontWeight={500}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {num}
              </text>
            );
          })}

        {/* 时针 / 分针按表盘流派分别还原：
            - bars：经典铁路工业等宽粗矩形棒针
            - quarter / numbers：实拍站台子母钟标志性的纤细修长针形 */}
        {isBars ? (
          <>
            <g transform={`rotate(${hourDeg} 50 50)`}>
              <rect
                x={48.4}
                y={23.5}
                width={3.2}
                height={35.5}
                rx={0.5}
                fill={handColor}
              />
            </g>
            <g transform={`rotate(${minDeg} 50 50)`}>
              <rect
                x={48.9}
                y={12.5}
                width={2.2}
                height={47.5}
                rx={0.4}
                fill={handColor}
              />
            </g>
          </>
        ) : (
          <>
            {/* 时针：纤细微锥长针 + 短细尾 */}
            <g transform={`rotate(${hourDeg} 50 50)`}>
              <polygon
                points="48.95,57.5 51.05,57.5 50.45,24.0 49.55,24.0"
                fill={handColor}
              />
            </g>
            {/* 分针：极纤细修长针，直指外圈刻度 */}
            <g transform={`rotate(${minDeg} 50 50)`}>
              <polygon
                points="49.25,58.5 50.75,58.5 50.32,12.5 49.68,12.5"
                fill={handColor}
              />
            </g>
          </>
        )}

        {/* 秒针：bars 用铁路经典红圆牌秒针，其余用极细红秒针 */}
        {showSecond && (
          <g transform={`rotate(${secDeg} 50 50)`}>
            <line
              x1={50}
              y1={61.5}
              x2={50}
              y2={isBars ? 16.5 : 11.5}
              stroke={secondColor}
              strokeWidth={isBars ? 1.1 : 0.9}
              strokeLinecap="round"
            />
            {isBars ? (
              <circle cx={50} cy={18.5} r={2.4} fill={secondColor} />
            ) : (
              <circle cx={50} cy={60.5} r={1.4} fill={secondColor} />
            )}
            <circle cx={50} cy={50} r={1.8} fill={secondColor} />
          </g>
        )}

        {/* 中心轴帽 */}
        <circle
          cx={50}
          cy={50}
          r={showSecond ? 0.9 : 1.75}
          fill={showSecond ? faceColor : handColor}
        />
      </svg>
    </BackgroundBox>
  );
}

Clock.getEditorConfig = (t: (key: string) => string) => clockEditorConfig(t);

export default Clock;
