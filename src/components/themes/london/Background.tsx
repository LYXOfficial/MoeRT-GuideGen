import type { CSSProperties, ReactNode } from "react";
import { Input, InputNumber, Select, Switch } from "@douyinfe/semi-ui";
import CustomColorPicker from "../../CustomColorPicker";
import type { PropForm } from "../../../interfaces/editor";

/**
 * 组件背景盒：伦敦地铁采用 transparent 体系（同成都/香港/上海/广州/新加坡/深圳/国铁），
 * 板色由画板背景决定，永不固化进组件。
 */
export function BackgroundBox({
  background,
  className,
  style,
  children,
}: {
  background?: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <div
      className={className}
      style={{ position: "relative", backgroundColor: background, ...style }}
    >
      {children}
    </div>
  );
}

/**
 * 本主题在 src/components/themes/themereg.ts 中的下标：
 * 重庆 0 / 成都 1 / 香港 2 / 北京 3 / 北京旧 4 / 东京 5 / 上海 6 / 广州 7 /
 * 新加坡 8 / 深圳 9 / 中国铁路 10 / **伦敦地铁 11**
 */
export const THEME_INDEX = 11;

export const backgroundFormItems = (scope: string): PropForm[] => [
  {
    key: "background",
    label: `${scope}.background`,
    element: <CustomColorPicker currentTheme={THEME_INDEX} />,
  },
];

export const colorFormItem = (
  scope: string,
  key: string,
  visible?: (props: Record<string, any>) => boolean
): PropForm => ({
  key,
  label: `${scope}.${key}`,
  element: <CustomColorPicker currentTheme={THEME_INDEX} />,
  ...(visible ? { visible } : {}),
});

export const numberFormItem = (
  scope: string,
  key: string,
  min = 0,
  max = 200,
  step = 1,
  visible?: (props: Record<string, any>) => boolean
): PropForm => ({
  key,
  label: `${scope}.${key}`,
  element: <InputNumber min={min} max={max} step={step} />,
  ...(visible ? { visible } : {}),
});

export const textFormItem = (
  scope: string,
  key: string,
  visible?: (props: Record<string, any>) => boolean
): PropForm => ({
  key,
  label: `${scope}.${key}`,
  element: <Input />,
  ...(visible ? { visible } : {}),
});

export const switchFormItem = (
  scope: string,
  key: string,
  visible?: (props: Record<string, any>) => boolean
): PropForm => ({
  key,
  label: `${scope}.${key}`,
  element: <Switch />,
  ...(visible ? { visible } : {}),
});

export const weightFormItem = (
  t: (key: string) => string,
  scope: string,
  key: string
): PropForm => ({
  key,
  label: `${scope}.${key}.displayName`,
  element: (
    <Select>
      <Select.Option value="normal">
        {t("themes.london.common.weight.normal")}
      </Select.Option>
      <Select.Option value="medium">
        {t("themes.london.common.weight.medium")}
      </Select.Option>
      <Select.Option value="bold">
        {t("themes.london.common.weight.bold")}
      </Select.Option>
    </Select>
  ),
});

export const commonSelectFormItem = (
  t: (key: string) => string,
  scope: string,
  key: string,
  group: string,
  values: string[],
  visible?: (props: Record<string, any>) => boolean
): PropForm => ({
  key,
  label: `${scope}.${key}.displayName`,
  element: (
    <Select>
      {values.map(value => (
        <Select.Option key={value} value={value}>
          {t(`themes.london.common.${group}.${value}`)}
        </Select.Option>
      ))}
    </Select>
  ),
  ...(visible ? { visible } : {}),
});
