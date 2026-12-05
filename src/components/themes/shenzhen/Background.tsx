import type { CSSProperties, FC, ReactNode } from "react";
import { Input, InputNumber, Select } from "@douyinfe/semi-ui";
import CustomColorPicker from "../../CustomColorPicker";
import type { PropForm } from "../../../interfaces/editor";

/**
 * 组件背景：一层普通 div，直接铺背景色。
 *
 * 深圳是 transparent 体系（同成都/香港/北京旧/上海/广州/新加坡）：
 * 板色（黑/灰/白）由画板背景决定，永不进组件。
 * `position: relative`：绝对定位的牌面靠它当基准（上海踩过）。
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
 * 本主题在 src/components/themes/themereg.ts 中的下标。
 * CustomColorPicker 依赖它读取「本主题」的色板与颜色名 i18n：
 * 重庆 0 / 成都 1 / 香港 2 / 北京 3 / 北京旧 4 / 东京 5 / 上海 6 / 广州 7 /
 * 新加坡 8 / 深圳 9 —— 若调整 themereg 顺序，这里必须同步。
 */
export const THEME_INDEX = 9;

/** 组件背景色表单项 */
export const backgroundFormItems = (scope: string): PropForm[] => [
  {
    key: "background",
    label: `${scope}.background`,
    element: <CustomColorPicker currentTheme={THEME_INDEX} />,
  },
];

/** 任意颜色字段（线路色、描边色等）：表单项标题取 `<scope>.<key>` */
export const colorFormItem = (scope: string, key: string): PropForm => ({
  key,
  label: `${scope}.${key}`,
  element: <CustomColorPicker currentTheme={THEME_INDEX} />,
});

/** 数值输入表单项 */
export const numberFormItem = (
  scope: string,
  key: string,
  min = 0,
  max = 200,
  step = 1
): PropForm => ({
  key,
  label: `${scope}.${key}`,
  element: <InputNumber min={min} max={max} step={step} />,
});

/** 文本输入表单项 */
export const textFormItem = (scope: string, key: string): PropForm => ({
  key,
  label: `${scope}.${key}`,
  element: <Input />,
});

/**
 * 纯数字输入（受控）：只保留数字并限制最大位数。
 * 编辑器的 value/onChange 由 GuideBoard 注入，所以在组件内部做过滤。
 */
export const DigitInput: FC<{
  value?: string;
  onChange?: (value: string) => void;
  maxLength?: number;
}> = ({ value = "", onChange, maxLength = 2 }) => (
  <Input
    value={value}
    maxLength={maxLength}
    onChange={next =>
      onChange?.(
        String(next ?? "")
          .replace(/\D/g, "")
          .slice(0, maxLength)
      )
    }
  />
);

/** 纯数字表单项：只允许数字、最多 maxLength 位 */
export const digitFormItem = (
  scope: string,
  key: string,
  maxLength = 2
): PropForm => ({
  key,
  label: `${scope}.${key}`,
  element: <DigitInput maxLength={maxLength} />,
});

/** 字重下拉（文案全主题共用 themes.shenzhen.common.weight.*） */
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
        {t("themes.shenzhen.common.weight.normal")}
      </Select.Option>
      <Select.Option value="medium">
        {t("themes.shenzhen.common.weight.medium")}
      </Select.Option>
      <Select.Option value="bold">
        {t("themes.shenzhen.common.weight.bold")}
      </Select.Option>
    </Select>
  ),
});

/**
 * 通用下拉：选项文案取自 `themes.shenzhen.common.<group>.<value>`，
 * 表单项标题取自 `<scope>.<key>.displayName`。
 */
export const commonSelectFormItem = (
  t: (key: string) => string,
  scope: string,
  key: string,
  group: string,
  values: string[]
): PropForm => ({
  key,
  label: `${scope}.${key}.displayName`,
  element: (
    <Select>
      {values.map(value => (
        <Select.Option key={value} value={value}>
          {t(`themes.shenzhen.common.${group}.${value}`)}
        </Select.Option>
      ))}
    </Select>
  ),
});
