import type { FC } from "react";
import { Select } from "@douyinfe/semi-ui";
import type { EditorConfig } from "../../../interfaces/editor";
import {
  BackgroundBox,
  backgroundFormItems,
  colorFormItem,
  numberFormItem,
  switchFormItem,
} from "./Background";
import colors from "./define/colors";
import { EDGE_PAD, ROW_H } from "./define/layout";
import { LONDON_ICONS, LONDON_ICON_MAP } from "./icons/icon-registry";

export interface IconProps {
  icon: string;
  size: number;
  useOfficialColor: boolean;
  color: string;
  secondaryColor: string;
  offsetY: number;
  padX: number;
  background: string;
}

export const iconDefaultProps: IconProps = {
  icon: "national-rail",
  size: 36,
  useOfficialColor: true,
  color: colors.foreground,
  secondaryColor: colors.background,
  offsetY: 0,
  padX: EDGE_PAD,
  background: colors.transparent,
};

export const iconEditorConfig = (t: (key: string) => string): EditorConfig => {
  const scope = "themes.london.components.Icon.props";
  return {
    forms: [
      {
        key: "icon",
        label: `${scope}.icon.displayName`,
        element: (
          <Select filter>
            {LONDON_ICONS.map(item => (
              <Select.Option key={item.id} value={item.id}>
                {t(`themes.london.icons.${item.id}`)}
              </Select.Option>
            ))}
          </Select>
        ),
      },
      numberFormItem(scope, "size", 14, 58, 1),
      switchFormItem(scope, "useOfficialColor"),
      colorFormItem(scope, "color", p => {
        const meta = LONDON_ICON_MAP[p.icon];
        return !p.useOfficialColor || !meta?.officialColor;
      }),
      colorFormItem(scope, "secondaryColor", p => {
        const meta = LONDON_ICON_MAP[p.icon];
        return !p.useOfficialColor && Boolean(meta?.officialSecondary);
      }),
      numberFormItem(scope, "offsetY", -24, 24, 1),
      numberFormItem(scope, "padX", 0, 48, 1),
      ...backgroundFormItems(scope),
    ],
  };
};

const Icon: FC<Partial<IconProps>> & {
  getEditorConfig: (t: (key: string) => string) => EditorConfig;
} = rawProps => {
  const props = { ...iconDefaultProps, ...rawProps };
  const meta = LONDON_ICON_MAP[props.icon] ?? LONDON_ICONS[0];
  const size = Math.max(12, Math.min(ROW_H - 2, Number(props.size) || 36));
  const padX = Math.max(0, Number(props.padX) || 0);
  const offsetY = Number(props.offsetY) || 0;

  // 手册 §1.6：超宽图记（如巴士 3:1）限制宽度不超过 2.6 * size，避免单图记过宽
  const maxWidth = size * 2.6;
  const rawScale = size / meta.height;
  const scale =
    meta.width * rawScale > maxWidth ? maxWidth / meta.width : rawScale;
  const drawW = meta.width * scale;
  const drawH = meta.height * scale;

  const totalW = Math.ceil(drawW + padX * 2);
  const gx = (totalW - drawW) / 2;
  const gy = (ROW_H - drawH) / 2 - offsetY;

  const primary =
    props.useOfficialColor && meta.officialColor
      ? meta.officialColor
      : props.color || colors.foreground;
  const secondary =
    props.useOfficialColor && meta.officialSecondary
      ? meta.officialSecondary
      : props.secondaryColor || colors.background;

  return (
    <BackgroundBox
      background={props.background}
      className="h-16 inline-flex items-center justify-center shrink-0"
      style={{ width: totalW, height: ROW_H }}
    >
      <svg
        width={totalW}
        height={ROW_H}
        viewBox={`0 0 ${totalW} ${ROW_H}`}
        className="block shrink-0"
      >
        <g transform={`translate(${gx} ${gy}) scale(${scale})`}>
          {meta.render(primary, secondary)}
        </g>
      </svg>
    </BackgroundBox>
  );
};

Icon.getEditorConfig = iconEditorConfig;

export default Icon;
