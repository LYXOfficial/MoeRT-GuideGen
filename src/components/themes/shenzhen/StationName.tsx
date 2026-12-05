import { useMemo } from "react";
import { InputNumber } from "@douyinfe/semi-ui";
import colors, { fontFamilyEn, fontFamilyZh } from "./define/colors";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  commonSelectFormItem,
  numberFormItem,
  textFormItem,
} from "./Background";
import {
  fontEn,
  fontZh,
  inkShift,
  measureInk,
  normalizeSvgLine,
  useFontsReady,
  type InkMetrics,
} from "./define/text";
import { EDGE_PAD, ROW_H } from "./define/layout";

/**
 * 站名牌（方案 §3.6）：左列「停靠站 / This Station」+ 右列站名。
 *
 * 白底深藏青字（`colors.stationInk` #43537C〔实测取样〕），白底由**画板背景**提供，
 * 组件不吃板色（transparent 体系）。
 *
 * 几何〔实测·照片：上李朗站名牌〕：
 *  - 标签中文 : 站名中文 = 0.92（67 / 73）；标签英文 cap : 站名英文 cap = 0.82（27 / 33）；
 *  - 站名中文 ink : 英文 cap = 2.21 : 1（73 / 33）；
 *  - 绝对字号〔推定锚点：站名中文 ink = 0.4125 × 64〕→ fontSizeZh 30 / fontSizeEn 17（附录 C5 待验证）。
 *  - 两列的**英文行共用一条基线**（实测标签 cap 顶 391 vs 站名 392），
 *    中文行按「英文基线 − 1.4 × 英文 cap」反推（实测站名 48/33 = 1.45、标签 36/27 = 1.33）。
 *
 * 站名英文是**拼音**（Shanglilang），不是意译（方案 §5.1）。
 */

/** 站名牌字重 500〔推定，方案 §5.1〕 */
const STATION_WEIGHT = 500;
/** 英文基线到中文 ink 底边的距离 = 1.4 × 英文 cap（实测 1.45 / 1.33 的折中） */
const EN_CAP_TO_ZH_BOTTOM = 1.4;

const ZH_MIN = 12;
const ZH_MAX = 56;
const EN_MIN = 8;
const EN_MAX = 40;
const SCALE_MIN = 0.3;
const SCALE_MAX = 1.5;

const SCOPE = "themes.shenzhen.components.StationName.props";

export interface StationNameProps {
  /** 标签列（清空 → 不画标签列） */
  labelZh?: string;
  labelEn?: string;
  /** 站名（英文用拼音） */
  nameZh?: string;
  nameEn?: string;
  fontSizeZh?: number;
  fontSizeEn?: number;
  /** 标签相对站名的比例 */
  labelScaleZh?: number;
  labelScaleEn?: number;
  /** 两列间距（px） */
  gap?: number;
  align?: "left" | "center" | "right";
  fill?: string;
  background?: string;
}

export const stationNameDefaultProps: StationNameProps = {
  labelZh: "停靠站",
  labelEn: "This Station",
  nameZh: "上李朗",
  nameEn: "Shanglilang",
  fontSizeZh: 30,
  fontSizeEn: 17,
  labelScaleZh: 0.92,
  labelScaleEn: 0.82,
  gap: 4,
  align: "left",
  fill: colors.stationInk,
  background: colors.transparent,
};

export const stationNameEditorConfig = (
  t: (key: string) => string
): EditorConfig => ({
  forms: [
    textFormItem(SCOPE, "labelZh"),
    textFormItem(SCOPE, "labelEn"),
    textFormItem(SCOPE, "nameZh"),
    textFormItem(SCOPE, "nameEn"),
    {
      key: "fontSizeZh",
      label: `${SCOPE}.fontSizeZh`,
      element: <InputNumber step={0.5} min={ZH_MIN} max={ZH_MAX} />,
    },
    {
      key: "fontSizeEn",
      label: `${SCOPE}.fontSizeEn`,
      element: <InputNumber step={0.5} min={EN_MIN} max={EN_MAX} />,
    },
    {
      key: "labelScaleZh",
      label: `${SCOPE}.labelScaleZh`,
      element: <InputNumber step={0.01} min={SCALE_MIN} max={SCALE_MAX} />,
    },
    {
      key: "labelScaleEn",
      label: `${SCOPE}.labelScaleEn`,
      element: <InputNumber step={0.01} min={SCALE_MIN} max={SCALE_MAX} />,
    },
    numberFormItem(SCOPE, "gap", 0, 40, 0.5),
    commonSelectFormItem(t, SCOPE, "align", "align", [
      "left",
      "center",
      "right",
    ]),
    colorFormItem(SCOPE, "fill"),
    ...backgroundFormItems(SCOPE),
  ],
});

const clamp = (v: unknown, min: number, max: number, fb: number) => {
  const n = Number(v);
  return Math.min(max, Math.max(min, Number.isFinite(n) ? n : fb));
};

interface Column {
  zhText: string;
  enText: string;
  zh: InkMetrics;
  en: InkMetrics;
  zhSize: number;
  enSize: number;
  width: number;
}

function StationName({
  labelZh = stationNameDefaultProps.labelZh,
  labelEn = stationNameDefaultProps.labelEn,
  nameZh = stationNameDefaultProps.nameZh,
  nameEn = stationNameDefaultProps.nameEn,
  fontSizeZh = stationNameDefaultProps.fontSizeZh,
  fontSizeEn = stationNameDefaultProps.fontSizeEn,
  labelScaleZh = stationNameDefaultProps.labelScaleZh,
  labelScaleEn = stationNameDefaultProps.labelScaleEn,
  gap = stationNameDefaultProps.gap,
  align = stationNameDefaultProps.align,
  fill = stationNameDefaultProps.fill,
  background = stationNameDefaultProps.background,
}: StationNameProps) {
  const fontsReady = useFontsReady();
  const nameZhSize = clamp(fontSizeZh, ZH_MIN, ZH_MAX, 30);
  const nameEnSize = clamp(fontSizeEn, EN_MIN, EN_MAX, 17);
  const labelZhSize =
    nameZhSize * clamp(labelScaleZh, SCALE_MIN, SCALE_MAX, 0.92);
  const labelEnSize =
    nameEnSize * clamp(labelScaleEn, SCALE_MIN, SCALE_MAX, 0.82);
  const colGap = clamp(gap, 0, 40, 4);
  const alignMode = align ?? "left";
  const ink = fill || colors.stationInk;
  // 可选 props 的默认值是 string | undefined，这里统一成字符串再进 useMemo
  const labelZhText = labelZh ?? "";
  const labelEnText = labelEn ?? "";
  const nameZhText = nameZh ?? "";
  const nameEnText = nameEn ?? "";

  const columns = useMemo<Column[]>(() => {
    const make = (
      zhRaw: string,
      enRaw: string,
      zhSize: number,
      enSize: number
    ): Column => {
      const zhText = normalizeSvgLine(zhRaw);
      const enText = normalizeSvgLine(enRaw);
      const zh = measureInk(zhText, fontZh(STATION_WEIGHT, zhSize));
      const en = measureInk(enText, fontEn(STATION_WEIGHT, enSize));
      return {
        zhText,
        enText,
        zh,
        en,
        zhSize,
        enSize,
        width: Math.max(zh.inkWidth, en.inkWidth),
      };
    };
    const cols: Column[] = [];
    if (labelZhText.trim() !== "" || labelEnText.trim() !== "") {
      cols.push(make(labelZhText, labelEnText, labelZhSize, labelEnSize));
    }
    cols.push(make(nameZhText, nameEnText, nameZhSize, nameEnSize));
    return cols;
  }, [
    labelZhText,
    labelEnText,
    nameZhText,
    nameEnText,
    labelZhSize,
    labelEnSize,
    nameZhSize,
    nameEnSize,
    fontsReady,
  ]);

  const layout = useMemo(() => {
    // 垂直基准取站名列（站名全空时退到标签列）
    const ref = columns[columns.length - 1];
    const refHasZh = ref.zhText.trim() !== "";
    const refHasEn = ref.enText.trim() !== "";
    const refZhH = refHasZh ? ref.zh.inkAscent + ref.zh.inkDescent : 0;
    const refZhToEn =
      refHasZh && refHasEn
        ? EN_CAP_TO_ZH_BOTTOM * ref.en.inkAscent
        : refHasEn
          ? ref.en.inkAscent
          : 0;
    const blockH = refZhH + refZhToEn + (refHasEn ? ref.en.inkDescent : 0);
    const top = (ROW_H - blockH) / 2;
    // 两列英文共用这条基线
    const enBaseline = top + refZhH + refZhToEn;

    let x = 0;
    const placed = columns.map((c, i) => {
      const left = x;
      x += c.width + (i < columns.length - 1 ? colGap : 0);
      const hasZh = c.zhText.trim() !== "";
      const hasEn = c.enText.trim() !== "";
      const zhBaseline = !hasZh
        ? 0
        : !hasEn
          ? enBaseline - c.zh.inkDescent
          : enBaseline -
            EN_CAP_TO_ZH_BOTTOM * c.en.inkAscent -
            c.zh.inkDescent;
      return {
        ...c,
        key: `col-${i}`,
        left,
        hasZh,
        hasEn,
        zhBaseline,
        enBaseline,
      };
    });
    return { placed, totalW: placed.length ? x : 0 };
  }, [columns, colGap]);

  const boxW = Math.max(1, Math.ceil(layout.totalW)) + EDGE_PAD * 2;

  return (
    <BackgroundBox background={background} style={{ height: ROW_H, width: boxW }}>
      {/* 尺寸走内联 style：Tailwind preflight 的 height:auto 会盖掉属性 */}
      <svg
        style={{ width: boxW, height: ROW_H, display: "block" }}
        viewBox={`0 0 ${boxW} ${ROW_H}`}
      >
        {layout.placed.map(col => (
          <g key={col.key}>
            {col.hasZh && (
              <text
                x={EDGE_PAD + col.left + inkShift(col.zh, col.width, alignMode)}
                y={col.zhBaseline}
                fontSize={col.zhSize}
                fontWeight={STATION_WEIGHT}
                fontFamily={fontFamilyZh}
                fill={ink}
                xmlSpace="preserve"
              >
                {col.zhText}
              </text>
            )}
            {col.hasEn && (
              <text
                x={EDGE_PAD + col.left + inkShift(col.en, col.width, alignMode)}
                y={col.enBaseline}
                fontSize={col.enSize}
                fontWeight={STATION_WEIGHT}
                fontFamily={fontFamilyEn}
                fill={ink}
                xmlSpace="preserve"
              >
                {col.enText}
              </text>
            )}
          </g>
        ))}
      </svg>
    </BackgroundBox>
  );
}

StationName.getEditorConfig = (t: (key: string) => string) =>
  stationNameEditorConfig(t);

export default StationName;
