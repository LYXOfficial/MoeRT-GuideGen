import React, { useState } from "react";
import {
  Button,
  Card,
  Divider,
  InputNumber,
  Radio,
  RadioGroup,
  Slider,
  Switch,
  Tabs,
  TabPane,
  Tag,
  Typography,
} from "@douyinfe/semi-ui";
import {
  IconChevronDown,
  IconChevronRight,
  IconClose,
  IconMinus,
  IconPlus,
  IconSetting,
} from "@douyinfe/semi-icons";
import { useTranslation } from "react-i18next";
import CustomColorPicker from "./CustomColorPicker";
import themes from "./themes/themereg";
import { excludeColorKeysFor } from "../utils/colorKeys";
import type { RowStyle } from "../interfaces/editor";
import type { ThemeDividerDefaults } from "../interfaces/theme";

export const DEFAULT_ROW_HEIGHT = 64;
export const MIN_ROW_HEIGHT = 8;
export const MAX_ROW_HEIGHT = 192;
export const MAX_ROW_PADDING_X = 128;
export const MAX_ROW_PADDING_Y = 64;

export function clampNum(
  v: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export type InspectorTab = "appearance" | "rows";

const stopCanvasEvent = (e: React.SyntheticEvent) => {
  e.stopPropagation();
};

/* ===== 复用的单行样式编辑器（画板右侧 Popover & 检查器「行布局」共用） ===== */

export interface RowStyleEditorContentProps {
  currentTheme: number;
  boardBackground?: string | null;
  boardForeground?: string | null;
  rowIndex: number;
  rowCount: number;
  rowHeight: number;
  padX: number;
  padY: number;
  rowBackground?: string;
  rowForeground?: string;
  onChange: (patch: Partial<RowStyle>) => void;
  onApplyToAll?: () => void;
  compact?: boolean;
}

const HEIGHT_PRESETS = [16, 40, 64, 88, 128];
const PADDING_PRESETS: Array<{ key: string; x: number; y: number }> = [
  { key: "none", x: 0, y: 0 },
  { key: "compact", x: 8, y: 4 },
  { key: "comfortable", x: 16, y: 8 },
];

export function RowStyleEditorContent({
  currentTheme,
  boardBackground,
  boardForeground,
  rowIndex,
  rowCount,
  rowHeight,
  padX,
  padY,
  rowBackground,
  rowForeground,
  onChange,
  onApplyToAll,
  compact = false,
}: RowStyleEditorContentProps) {
  const { t } = useTranslation();
  const theme = themes[currentTheme][1];
  const fallbackBg = boardBackground ?? theme.colors.defaultBackground;
  const fallbackFg = boardForeground ?? theme.colors.defaultForeground;
  const isCustom =
    rowHeight !== DEFAULT_ROW_HEIGHT ||
    padX !== 0 ||
    padY !== 0 ||
    Boolean(rowBackground) ||
    Boolean(rowForeground);

  const matchedPaddingPreset =
    PADDING_PRESETS.find(p => p.x === padX && p.y === padY)?.key ?? "";

  return (
    <div
      data-canvas-ui="true"
      className={`flex flex-col gap-3 font-sans ${compact ? "w-72 p-3" : ""}`}
    >
      {compact && (
        <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-[#2e2e35]">
          <div className="flex items-center gap-2">
            <Tag size="small" color={isCustom ? "blue" : "grey"}>
              {rowIndex + 1}
            </Tag>
            <Typography.Title heading={6} className="font-sans">
              {t("board.rowSettings.rowTitle", { index: rowIndex + 1 })}
            </Typography.Title>
          </div>
          {isCustom && (
            <Button
              size="small"
              theme="borderless"
              type="primary"
              className="font-sans"
              onClick={() =>
                onChange({
                  height: DEFAULT_ROW_HEIGHT,
                  paddingX: 0,
                  paddingY: 0,
                  background: undefined,
                  foreground: undefined,
                })
              }
            >
              {t("board.rowSettings.reset")}
            </Button>
          )}
        </div>
      )}

      {/* 行高 */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Typography.Text size="small" className="font-sans">
            {t("board.rowSettings.height")}
          </Typography.Text>
          <InputNumber
            size="small"
            min={MIN_ROW_HEIGHT}
            max={MAX_ROW_HEIGHT}
            step={2}
            value={rowHeight}
            suffix="px"
            style={{ width: 112 }}
            onChange={val =>
              onChange({
                height: clampNum(
                  val,
                  MIN_ROW_HEIGHT,
                  MAX_ROW_HEIGHT,
                  DEFAULT_ROW_HEIGHT
                ),
              })
            }
          />
        </div>
        <div className="px-1">
          <Slider
            min={MIN_ROW_HEIGHT}
            max={MAX_ROW_HEIGHT}
            step={2}
            value={rowHeight}
            tooltipVisible={false}
            showBoundary={false}
            onChange={val => {
              if (typeof val === "number") {
                onChange({
                  height: clampNum(
                    val,
                    MIN_ROW_HEIGHT,
                    MAX_ROW_HEIGHT,
                    DEFAULT_ROW_HEIGHT
                  ),
                });
              }
            }}
          />
        </div>
        <RadioGroup
          type="button"
          buttonSize="small"
          className="flex-wrap"
          value={HEIGHT_PRESETS.includes(rowHeight) ? rowHeight : ""}
          onChange={e => onChange({ height: Number(e.target.value) })}
        >
          {HEIGHT_PRESETS.map(preset => (
            <Radio key={preset} value={preset}>
              {preset === DEFAULT_ROW_HEIGHT
                ? `${t("board.style.presetStandard")} ${preset}`
                : `${preset}`}
            </Radio>
          ))}
        </RadioGroup>
      </div>

      <Divider margin="2px" />

      {/* 内边距 */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <Typography.Text size="small" className="font-sans">
            {t("board.rowSettings.padding")}
          </Typography.Text>
          <RadioGroup
            type="button"
            buttonSize="small"
            value={matchedPaddingPreset}
            onChange={e => {
              const found = PADDING_PRESETS.find(p => p.key === e.target.value);
              if (found) onChange({ paddingX: found.x, paddingY: found.y });
            }}
          >
            {PADDING_PRESETS.map(p => (
              <Radio key={p.key} value={p.key}>
                {t(`board.rowSettings.paddingPresets.${p.key}`)}
              </Radio>
            ))}
          </RadioGroup>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1">
            <Typography.Text type="tertiary" size="small" className="font-sans">
              {t("board.rowSettings.paddingX")}
            </Typography.Text>
            <InputNumber
              size="small"
              min={0}
              max={MAX_ROW_PADDING_X}
              step={2}
              value={padX}
              suffix="px"
              style={{ width: "100%" }}
              onChange={val =>
                onChange({
                  paddingX: clampNum(val, 0, MAX_ROW_PADDING_X, 0),
                })
              }
            />
          </div>
          <div className="flex flex-col gap-1">
            <Typography.Text type="tertiary" size="small" className="font-sans">
              {t("board.rowSettings.paddingY")}
            </Typography.Text>
            <InputNumber
              size="small"
              min={0}
              max={MAX_ROW_PADDING_Y}
              step={2}
              value={padY}
              suffix="px"
              style={{ width: "100%" }}
              onChange={val =>
                onChange({
                  paddingY: clampNum(val, 0, MAX_ROW_PADDING_Y, 0),
                })
              }
            />
          </div>
        </div>
      </div>

      <Divider margin="2px" />

      {/* 行配色（覆盖全局默认前景色 / 底板背景色） */}
      <div className="flex flex-col gap-2">
        <Typography.Text size="small" className="font-sans">
          {t("board.rowSettings.colors")}
        </Typography.Text>
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <Typography.Text
                type="tertiary"
                size="small"
                className="font-sans"
              >
                {t("board.rowSettings.foreground")}
              </Typography.Text>
              {rowForeground && (
                <button
                  type="button"
                  className="font-sans text-xs text-blue-600 hover:text-blue-500 dark:text-blue-400"
                  onClick={() => onChange({ foreground: undefined })}
                >
                  {t("componentsList.boardForegroundReset")}
                </button>
              )}
            </div>
            <CustomColorPicker
              currentTheme={currentTheme}
              value={rowForeground ?? null}
              fallbackColor={fallbackFg}
              placeholder={t("board.rowSettings.followBoard")}
              excludeKeys={excludeColorKeysFor(
                theme.colors.colors,
                "foreground"
              )}
              onChange={hex => onChange({ foreground: hex })}
            />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <Typography.Text
                type="tertiary"
                size="small"
                className="font-sans"
              >
                {t("board.rowSettings.background")}
              </Typography.Text>
              {rowBackground && (
                <button
                  type="button"
                  className="font-sans text-xs text-blue-600 hover:text-blue-500 dark:text-blue-400"
                  onClick={() => onChange({ background: undefined })}
                >
                  {t("componentsList.boardBackgroundReset")}
                </button>
              )}
            </div>
            <CustomColorPicker
              currentTheme={currentTheme}
              value={rowBackground ?? null}
              fallbackColor={fallbackBg}
              placeholder={t("board.rowSettings.followBoard")}
              excludeKeys={[
                "transparent",
                ...excludeColorKeysFor(theme.colors.colors, "background"),
              ]}
              onChange={hex => onChange({ background: hex })}
            />
          </div>
        </div>
      </div>

      {/* 底部快捷动作 */}
      {(rowCount > 1 || (!compact && isCustom)) && (
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-200 dark:border-[#2e2e35]">
          {!compact && isCustom ? (
            <Button
              size="small"
              theme="borderless"
              type="tertiary"
              className="font-sans"
              onClick={() =>
                onChange({
                  height: DEFAULT_ROW_HEIGHT,
                  paddingX: 0,
                  paddingY: 0,
                  background: undefined,
                  foreground: undefined,
                })
              }
            >
              {t("board.rowSettings.reset")}
            </Button>
          ) : (
            <span />
          )}
          {rowCount > 1 && onApplyToAll && (
            <Button
              size="small"
              theme="light"
              type="primary"
              className="font-sans"
              onClick={onApplyToAll}
            >
              {t("board.rowSettings.applyAll")}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/* ===== 迷你牌面实时示意图 ===== */

function MiniBoardPreview({
  bg,
  fg,
  rowStyles,
  radius,
  borderWidth,
  borderColor,
  paddingX,
  paddingY,
  dividerThickness,
  dividerInsetX,
  dividerColor,
  gapWithDivider,
}: {
  bg: string;
  fg: string;
  rowStyles?: RowStyle[];
  radius: number;
  borderWidth: number;
  borderColor: string;
  paddingX: number;
  paddingY: number;
  dividerThickness: number;
  dividerInsetX: number;
  dividerColor: string;
  gapWithDivider: number;
}) {
  const scaledRadius = Math.min(18, Math.round(radius * 0.55));
  const scaledBorder =
    borderWidth > 0 ? Math.max(1, Math.min(6, borderWidth * 0.7)) : 0;
  const scaledPadX = Math.min(20, Math.round(paddingX * 0.35));
  const scaledPadY = Math.min(12, Math.round(paddingY * 0.35));
  const scaledThick = Math.max(1, Math.min(5, dividerThickness));
  const scaledInsetPct = Math.min(28, Math.round((dividerInsetX / 128) * 32));
  const scaledGap = Math.min(10, Math.round(gapWithDivider * 0.6));
  const row0Bg = rowStyles?.[0]?.background;
  const row0Fg = rowStyles?.[0]?.foreground ?? fg;
  const row1Bg = rowStyles?.[1]?.background;
  const row1Fg = rowStyles?.[1]?.foreground ?? fg;

  return (
    <div
      className="rounded-lg p-3 flex items-center justify-center"
      style={{
        backgroundColor: "var(--semi-color-fill-0)",
        border: "1px solid var(--semi-color-border)",
      }}
    >
      <div
        className="w-full max-w-[236px] overflow-hidden transition-all duration-150"
        style={{
          backgroundColor: bg,
          borderRadius: scaledRadius,
          padding:
            scaledPadX > 0 || scaledPadY > 0
              ? `${scaledPadY}px ${scaledPadX}px`
              : undefined,
          border:
            scaledBorder > 0
              ? `${scaledBorder}px solid ${borderColor}`
              : "1px solid rgba(128,128,128,0.25)",
        }}
      >
        <div
          className="h-5 px-2.5 flex items-center gap-1.5"
          style={{ backgroundColor: row0Bg }}
        >
          <span
            className="w-2.5 h-2.5 rounded-[2px] shrink-0"
            style={{ backgroundColor: row0Fg, opacity: 0.75 }}
          />
          <span
            className="h-1.5 w-14 rounded-full"
            style={{ backgroundColor: row0Fg, opacity: 0.65 }}
          />
          <span
            className="ml-auto h-1.5 w-6 rounded-full"
            style={{ backgroundColor: row0Fg, opacity: 0.35 }}
          />
        </div>
        <div
          style={{
            paddingTop: scaledGap / 2,
            paddingBottom: scaledGap / 2,
            paddingLeft: `${scaledInsetPct}%`,
            paddingRight: `${scaledInsetPct}%`,
          }}
        >
          <div
            style={{
              height: scaledThick,
              backgroundColor: dividerColor,
              width: "100%",
            }}
          />
        </div>
        <div
          className="h-5 px-2.5 flex items-center gap-1.5"
          style={{ backgroundColor: row1Bg }}
        >
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: row1Fg, opacity: 0.55 }}
          />
          <span
            className="h-1.5 w-18 rounded-full"
            style={{ backgroundColor: row1Fg, opacity: 0.65 }}
          />
        </div>
      </div>
    </div>
  );
}

/* ===== 画布底部快捷条（Semi 原生控件，不随缩放变形） ===== */

export interface BoardBottomDockProps {
  boardWidth: number;
  onBoardWidthChange: (width: number) => void;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
  hasCustomStyles: boolean;
}

export function BoardBottomDock({
  boardWidth,
  onBoardWidthChange,
  inspectorOpen,
  onToggleInspector,
  hasCustomStyles,
}: BoardBottomDockProps) {
  const { t } = useTranslation();

  return (
    <div
      data-canvas-ui="true"
      onMouseDown={stopCanvasEvent}
      onTouchStart={stopCanvasEvent}
      onWheel={stopCanvasEvent}
      className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 max-w-[calc(100%-24px)]"
    >
      <div
        className="flex items-center gap-3 px-3.5 py-2 rounded-xl bg-white dark:bg-[#232429] border border-gray-200 dark:border-[#2e2e35] font-sans"
        style={{ boxShadow: "0 2px 10px rgba(0, 0, 0, 0.1)" }}
      >
        <div className="flex items-center gap-2">
          <Typography.Text className="font-sans whitespace-nowrap">
            {t("board.width")}
          </Typography.Text>
          <InputNumber
            min={256}
            max={1920}
            step={32}
            className="font-sans"
            value={boardWidth}
            onChange={val => {
              let num = Number(val);
              if (Number.isNaN(num)) num = 256;
              if (num < 256) num = 256;
              if (num > 1920) num = 1920;
              onBoardWidthChange(num);
            }}
            style={{ width: 132 }}
            suffix="px"
          />
        </div>

        <Divider layout="vertical" margin="2px" style={{ height: 20 }} />

        <Button
          type={inspectorOpen || hasCustomStyles ? "primary" : "tertiary"}
          theme={inspectorOpen ? "solid" : "light"}
          icon={<IconSetting />}
          className="font-sans whitespace-nowrap"
          onClick={onToggleInspector}
        >
          {t("board.style.toggle")}
        </Button>
      </div>
    </div>
  );
}

/* ===== 右侧悬浮「牌面与行设置」检查器面板（全 Semi 原生组件，恒定 1:1 像素） ===== */

export interface BoardInspectorDrawerProps {
  open: boolean;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  onClose: () => void;
  currentTheme: number;
  isCompact: boolean;
  boardBackground?: string | null;
  onBoardBackgroundChange?: (color: string | null) => void;
  boardForeground?: string | null;
  onBoardForegroundChange?: (color: string | null) => void;
  rowCount: number;
  rowStyles: RowStyle[];
  rowDividers: boolean[];
  showDividers: boolean;
  onUpdateRowStyle: (idx: number, patch: Partial<RowStyle>) => void;
  onApplyRowStyleToAll: (style: RowStyle) => void;
  onResetAllRowStyles: () => void;
  onToggleGapDivider: (gapIdx: number) => void;
  onAddRow: (idx: number) => void;
  onRemoveRow: (idx: number) => void;
  onHoverRow?: (idx: number | null) => void;
  onHoverGap?: (gapIdx: number | null) => void;
  themeDefaults: Required<ThemeDividerDefaults>;
  effectiveGapWithDivider: number;
  effectiveGapWithoutDivider: number;
  effectiveDividerThickness: number;
  effectiveDividerInsetX: number;
  effectiveDividerColor: string;
  dividerColor?: string;
  boardRadius: number;
  boardBorderWidth: number;
  boardBorderColor?: string;
  boardPaddingX: number;
  boardPaddingY: number;
  effectiveBoardBorderColor: string;
  hasBoardStyleOverrides: boolean;
  onChangeGapWithDivider: (v: number | undefined) => void;
  onChangeGapWithoutDivider: (v: number | undefined) => void;
  onChangeDividerThickness: (v: number | undefined) => void;
  onChangeDividerInsetX: (v: number | undefined) => void;
  onChangeDividerColor: (v: string | undefined) => void;
  onChangeBoardRadius: (v: number) => void;
  onChangeBoardBorderWidth: (v: number) => void;
  onChangeBoardBorderColor: (v: string | undefined) => void;
  onChangeBoardPaddingX: (v: number) => void;
  onChangeBoardPaddingY: (v: number) => void;
  onResetBoardStyles: () => void;
}

const RADIUS_PRESETS = [0, 6, 12, 20];
const BORDER_PRESETS = [0, 1, 2, 4];
const BOARD_PADDING_PRESETS: Array<{ key: string; x: number; y: number }> = [
  { key: "none", x: 0, y: 0 },
  { key: "compact", x: 8, y: 4 },
  { key: "comfortable", x: 16, y: 8 },
  { key: "spacious", x: 24, y: 16 },
];
const THICKNESS_PRESETS = [0.5, 1, 2, 4];
const GAP_PRESETS = [0, 4, 8, 12];

export function BoardInspectorDrawer({
  open,
  activeTab,
  onTabChange,
  onClose,
  currentTheme,
  isCompact,
  boardBackground,
  onBoardBackgroundChange,
  boardForeground,
  onBoardForegroundChange,
  rowCount,
  rowStyles,
  rowDividers,
  showDividers,
  onUpdateRowStyle,
  onApplyRowStyleToAll,
  onResetAllRowStyles,
  onToggleGapDivider,
  onAddRow,
  onRemoveRow,
  onHoverRow,
  onHoverGap,
  themeDefaults,
  effectiveGapWithDivider,
  effectiveGapWithoutDivider,
  effectiveDividerThickness,
  effectiveDividerInsetX,
  effectiveDividerColor,
  dividerColor,
  boardRadius,
  boardBorderWidth,
  boardBorderColor,
  boardPaddingX,
  boardPaddingY,
  effectiveBoardBorderColor,
  hasBoardStyleOverrides,
  onChangeGapWithDivider,
  onChangeGapWithoutDivider,
  onChangeDividerThickness,
  onChangeDividerInsetX,
  onChangeDividerColor,
  onChangeBoardRadius,
  onChangeBoardBorderWidth,
  onChangeBoardBorderColor,
  onChangeBoardPaddingX,
  onChangeBoardPaddingY,
  onResetBoardStyles,
}: BoardInspectorDrawerProps) {
  const { t } = useTranslation();
  const [expandedRow, setExpandedRow] = useState<number>(0);

  if (!open) return null;

  const theme = themes[currentTheme][1];
  const previewBg = boardBackground ?? theme.colors.defaultBackground;
  const previewFg = boardForeground ?? theme.colors.defaultForeground;
  const isInsetMode = effectiveDividerInsetX > 0;
  const hasAnyCustomRow = rowStyles.some(
    s =>
      (s?.height !== undefined && s.height !== DEFAULT_ROW_HEIGHT) ||
      (s?.paddingX ?? 0) > 0 ||
      (s?.paddingY ?? 0) > 0 ||
      Boolean(s?.background) ||
      Boolean(s?.foreground)
  );

  const themeDefaultSummary =
    themeDefaults.insetX > 0
      ? t("board.style.themeDefaultInset", {
          inset: themeDefaults.insetX,
          thickness: themeDefaults.thickness,
          gap: themeDefaults.gapWithDivider,
        })
      : t("board.style.themeDefaultFull", {
          thickness: themeDefaults.thickness,
          gap: themeDefaults.gapWithDivider,
        });

  return (
    <div
      data-canvas-ui="true"
      className={
        isCompact
          ? "mobile-palette-sheet fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-2xl border-t border-gray-200 dark:border-[#2e2e35] bg-white dark:bg-[#16161a] shadow-2xl overflow-hidden font-sans"
          : "absolute top-3 right-3 bottom-20 z-40 w-[348px] max-w-[calc(100%-24px)] flex flex-col rounded-xl border border-gray-200 dark:border-[#2e2e35] bg-white dark:bg-[#232429] overflow-hidden font-sans"
      }
      style={
        isCompact
          ? {
              maxHeight: "48dvh",
              paddingBottom: "env(safe-area-inset-bottom)",
            }
          : { boxShadow: "0 4px 18px rgba(0, 0, 0, 0.14)" }
      }
    >
      {isCompact && (
        <div className="shrink-0 flex justify-center pt-1.5 pb-0.5">
          <span className="w-8 h-1 rounded-full bg-gray-300 dark:bg-[#3f4048]" />
        </div>
      )}
      {/* 顶部栏 */}
      <div
        className={`shrink-0 flex items-center justify-between gap-2 ${
          isCompact ? "px-3 py-1.5" : "px-4 py-2.5"
        } border-b border-gray-200 dark:border-[#2e2e35]`}
      >
        <Typography.Title heading={6} className="font-sans truncate">
          {t("board.style.panelTitle")}
        </Typography.Title>
        <div className="flex items-center gap-1 shrink-0">
          {activeTab === "appearance" && hasBoardStyleOverrides && (
            <Button
              size="small"
              theme="borderless"
              type="primary"
              className="font-sans"
              onClick={onResetBoardStyles}
            >
              {t("board.style.reset")}
            </Button>
          )}
          {activeTab === "rows" && hasAnyCustomRow && (
            <Button
              size="small"
              theme="borderless"
              type="primary"
              className="font-sans"
              onClick={onResetAllRowStyles}
            >
              {t("board.rowSettings.resetAll")}
            </Button>
          )}
          <Button
            size="small"
            theme="borderless"
            type="tertiary"
            icon={<IconClose />}
            aria-label={t("board.style.close")}
            onClick={onClose}
          />
        </div>
      </div>

      {/* Semi 原生 Tabs */}
      <div className="shrink-0 px-3 pt-2.5 pb-1">
        <Tabs
          type="button"
          size="small"
          activeKey={activeTab}
          onChange={key => onTabChange(key as InspectorTab)}
          tabBarStyle={{ marginBottom: 0 }}
        >
          <TabPane
            tab={t("board.style.tabAppearance")}
            itemKey="appearance"
          />
          <TabPane
            tab={
              <span className="inline-flex items-center gap-1.5">
                <span>{t("board.style.tabRows")}</span>
                <Tag size="small" color="grey">
                  {rowCount}
                </Tag>
              </span>
            }
            itemKey="rows"
          />
        </Tabs>
      </div>

      {/* 内容滚动区：外层 block 滚动 + 内层 flex-col gap-3，避免 flex-col 压扁 Semi Card 且不受 .semi-card margin:0 吞掉 space-y */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-2.5">
        {activeTab === "appearance" ? (
          <div className="flex flex-col gap-3">
            <MiniBoardPreview
              bg={previewBg}
              fg={previewFg}
              rowStyles={rowStyles}
              radius={boardRadius}
              borderWidth={boardBorderWidth}
              borderColor={effectiveBoardBorderColor}
              paddingX={boardPaddingX}
              paddingY={boardPaddingY}
              dividerThickness={effectiveDividerThickness}
              dividerInsetX={effectiveDividerInsetX}
              dividerColor={effectiveDividerColor}
              gapWithDivider={effectiveGapWithDivider}
            />

            {/* 卡片 0：全牌默认配色（底板背景色 / 默认前景色） */}
            <Card bodyStyle={{ padding: 12 }} className="font-sans">
              <div className="flex flex-col gap-3">
                <Typography.Text strong className="font-sans text-sm">
                  {t("board.style.sectionColors")}
                </Typography.Text>

                {/* 全局默认前景色 */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Typography.Text size="small" className="font-sans">
                      {t("componentsList.boardForeground")}
                    </Typography.Text>
                    {boardForeground && (
                      <button
                        type="button"
                        className="font-sans text-xs text-blue-600 hover:text-blue-500 dark:text-blue-400"
                        onClick={() => onBoardForegroundChange?.(null)}
                      >
                        {t("componentsList.boardForegroundReset")}
                      </button>
                    )}
                  </div>
                  <CustomColorPicker
                    currentTheme={currentTheme}
                    value={boardForeground ?? null}
                    fallbackColor={theme.colors.defaultForeground}
                    placeholder={t("editor.followTheme")}
                    excludeKeys={excludeColorKeysFor(
                      theme.colors.colors,
                      "foreground"
                    )}
                    onChange={hex => onBoardForegroundChange?.(hex)}
                  />
                </div>

                {/* 全局底板背景色 */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Typography.Text size="small" className="font-sans">
                      {t("componentsList.boardBackground")}
                    </Typography.Text>
                    {boardBackground && (
                      <button
                        type="button"
                        className="font-sans text-xs text-blue-600 hover:text-blue-500 dark:text-blue-400"
                        onClick={() => onBoardBackgroundChange?.(null)}
                      >
                        {t("componentsList.boardBackgroundReset")}
                      </button>
                    )}
                  </div>
                  <CustomColorPicker
                    currentTheme={currentTheme}
                    value={boardBackground ?? null}
                    fallbackColor={theme.colors.defaultBackground}
                    placeholder={t("editor.followTheme")}
                    excludeKeys={[
                      "transparent",
                      ...excludeColorKeysFor(theme.colors.colors, "background"),
                    ]}
                    onChange={hex => onBoardBackgroundChange?.(hex)}
                  />
                </div>
              </div>
            </Card>

            {/* 卡片 1：全牌圆角与边框 */}
            <Card
              bodyStyle={{ padding: 12 }}
              className="font-sans"
            >
              <div className="flex flex-col gap-3">
                <Typography.Text strong className="font-sans text-sm">
                  {t("board.style.sectionFrame")}
                </Typography.Text>

                {/* 全牌圆角 */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <Typography.Text size="small" className="font-sans">
                      {t("board.style.boardRadius")}
                    </Typography.Text>
                    <InputNumber
                      size="small"
                      min={0}
                      max={64}
                      step={2}
                      value={boardRadius}
                      suffix="px"
                      style={{ width: 112 }}
                      onChange={val =>
                        onChangeBoardRadius(clampNum(val, 0, 64, 0))
                      }
                    />
                  </div>
                  <div className="px-1">
                    <Slider
                      min={0}
                      max={48}
                      step={1}
                      value={Math.min(48, boardRadius)}
                      tooltipVisible={false}
                      showBoundary={false}
                      onChange={val => {
                        if (typeof val === "number") onChangeBoardRadius(val);
                      }}
                    />
                  </div>
                  <RadioGroup
                    type="button"
                    buttonSize="small"
                    value={RADIUS_PRESETS.includes(boardRadius) ? boardRadius : ""}
                    onChange={e => onChangeBoardRadius(Number(e.target.value))}
                  >
                    {RADIUS_PRESETS.map(r => (
                      <Radio key={r} value={r}>
                        {r === 0 ? t("board.style.sharpCorner") : `${r}px`}
                      </Radio>
                    ))}
                  </RadioGroup>
                </div>

                <Divider margin="2px" />

                {/* 全牌边框 */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <Typography.Text size="small" className="font-sans">
                      {t("board.style.boardBorderWidth")}
                    </Typography.Text>
                    <InputNumber
                      size="small"
                      min={0}
                      max={24}
                      step={1}
                      value={boardBorderWidth}
                      suffix="px"
                      style={{ width: 112 }}
                      onChange={val =>
                        onChangeBoardBorderWidth(clampNum(val, 0, 24, 0))
                      }
                    />
                  </div>
                  <RadioGroup
                    type="button"
                    buttonSize="small"
                    value={
                      BORDER_PRESETS.includes(boardBorderWidth)
                        ? boardBorderWidth
                        : ""
                    }
                    onChange={e =>
                      onChangeBoardBorderWidth(Number(e.target.value))
                    }
                  >
                    {BORDER_PRESETS.map(bw => (
                      <Radio key={bw} value={bw}>
                        {bw === 0 ? t("board.style.none") : `${bw}px`}
                      </Radio>
                    ))}
                  </RadioGroup>
                  {boardBorderWidth > 0 && (
                    <div className="flex flex-col gap-1.5 pt-1">
                      <div className="flex items-center justify-between">
                        <Typography.Text
                          type="tertiary"
                          size="small"
                          className="font-sans"
                        >
                          {t("board.style.boardBorderColor")}
                        </Typography.Text>
                        {boardBorderColor && (
                          <Button
                            size="small"
                            theme="borderless"
                            type="primary"
                            className="font-sans"
                            onClick={() => onChangeBoardBorderColor(undefined)}
                          >
                            {t("board.rowSettings.reset")}
                          </Button>
                        )}
                      </div>
                      <CustomColorPicker
                        currentTheme={currentTheme}
                        value={boardBorderColor ?? null}
                        fallbackColor={theme.colors.defaultBorder}
                        placeholder={t("editor.followTheme")}
                        onChange={hex =>
                          onChangeBoardBorderColor(hex || undefined)
                        }
                      />
                    </div>
                  )}
                </div>

                <Divider margin="2px" />

                {/* 整板内边距 */}
                <div className="flex flex-col gap-2">
                  <Typography.Text size="small" className="font-sans">
                    {t("board.style.boardPadding")}
                  </Typography.Text>
                  <RadioGroup
                    type="button"
                    buttonSize="small"
                    value={
                      BOARD_PADDING_PRESETS.find(
                        p => p.x === boardPaddingX && p.y === boardPaddingY
                      )?.key ?? ""
                    }
                    onChange={e => {
                      const preset = BOARD_PADDING_PRESETS.find(
                        p => p.key === e.target.value
                      );
                      if (preset) {
                        onChangeBoardPaddingX(preset.x);
                        onChangeBoardPaddingY(preset.y);
                      }
                    }}
                  >
                    {BOARD_PADDING_PRESETS.map(p => (
                      <Radio key={p.key} value={p.key}>
                        {p.key === "none"
                          ? t("board.style.none")
                          : t(`board.style.paddingPreset.${p.key}`)}
                      </Radio>
                    ))}
                  </RadioGroup>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1">
                      <Typography.Text
                        type="tertiary"
                        size="small"
                        className="font-sans"
                      >
                        {t("board.style.boardPaddingX")}
                      </Typography.Text>
                      <InputNumber
                        size="small"
                        min={0}
                        max={128}
                        step={2}
                        value={boardPaddingX}
                        suffix="px"
                        style={{ width: "100%" }}
                        onChange={val =>
                          onChangeBoardPaddingX(clampNum(val, 0, 128, 0))
                        }
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <Typography.Text
                        type="tertiary"
                        size="small"
                        className="font-sans"
                      >
                        {t("board.style.boardPaddingY")}
                      </Typography.Text>
                      <InputNumber
                        size="small"
                        min={0}
                        max={128}
                        step={2}
                        value={boardPaddingY}
                        suffix="px"
                        style={{ width: "100%" }}
                        onChange={val =>
                          onChangeBoardPaddingY(clampNum(val, 0, 128, 0))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* 卡片 2：行分隔线样式 */}
            <Card
              bodyStyle={{ padding: 12 }}
              className="font-sans"
            >
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-0.5">
                  <Typography.Text strong className="font-sans text-sm">
                    {t("board.style.sectionDivider")}
                  </Typography.Text>
                  <Typography.Text
                    type="tertiary"
                    size="small"
                    className="font-sans"
                  >
                    {themeDefaultSummary}
                  </Typography.Text>
                </div>

                {/* 宽度样式：全宽 / 两侧缩进 */}
                <RadioGroup
                  type="button"
                  buttonSize="small"
                  value={isInsetMode ? "inset" : "full"}
                  onChange={e => {
                    if (e.target.value === "full") {
                      onChangeDividerInsetX(
                        themeDefaults.insetX === 0 ? undefined : 0
                      );
                    } else if (!isInsetMode) {
                      onChangeDividerInsetX(
                        themeDefaults.insetX > 0 ? themeDefaults.insetX : 10
                      );
                    }
                  }}
                >
                  <Radio value="full">{t("board.style.dividerFullWidth")}</Radio>
                  <Radio value="inset">{t("board.style.dividerInset")}</Radio>
                </RadioGroup>

                {isInsetMode && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Typography.Text size="small" className="font-sans">
                        {t("board.style.dividerInsetX")}
                      </Typography.Text>
                      <InputNumber
                        size="small"
                        min={1}
                        max={128}
                        step={2}
                        value={effectiveDividerInsetX}
                        suffix="px"
                        style={{ width: 112 }}
                        onChange={val =>
                          onChangeDividerInsetX(clampNum(val, 0, 128, 10))
                        }
                      />
                    </div>
                    <div className="px-1">
                      <Slider
                        min={2}
                        max={64}
                        step={2}
                        value={Math.min(64, effectiveDividerInsetX)}
                        tooltipVisible={false}
                        showBoundary={false}
                        onChange={val => {
                          if (typeof val === "number")
                            onChangeDividerInsetX(val);
                        }}
                      />
                    </div>
                  </div>
                )}

                <Divider margin="2px" />

                {/* 线条粗细 */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <Typography.Text size="small" className="font-sans">
                      {t("board.style.dividerThickness")}
                    </Typography.Text>
                    <InputNumber
                      size="small"
                      min={0.5}
                      max={16}
                      step={0.5}
                      value={effectiveDividerThickness}
                      suffix="px"
                      style={{ width: 112 }}
                      onChange={val =>
                        onChangeDividerThickness(clampNum(val, 0.5, 16, 1))
                      }
                    />
                  </div>
                  <RadioGroup
                    type="button"
                    buttonSize="small"
                    value={
                      THICKNESS_PRESETS.includes(effectiveDividerThickness)
                        ? effectiveDividerThickness
                        : ""
                    }
                    onChange={e =>
                      onChangeDividerThickness(Number(e.target.value))
                    }
                  >
                    {THICKNESS_PRESETS.map(th => (
                      <Radio key={th} value={th}>
                        {th}px
                      </Radio>
                    ))}
                  </RadioGroup>
                </div>

                <Divider margin="2px" />

                {/* 线条颜色 */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <Typography.Text size="small" className="font-sans">
                      {t("board.style.dividerColor")}
                    </Typography.Text>
                    {dividerColor && (
                      <Button
                        size="small"
                        theme="borderless"
                        type="primary"
                        className="font-sans"
                        onClick={() => onChangeDividerColor(undefined)}
                      >
                        {t("board.rowSettings.reset")}
                      </Button>
                    )}
                  </div>
                  <CustomColorPicker
                    currentTheme={currentTheme}
                    value={dividerColor ?? null}
                    fallbackColor={themeDefaults.color}
                    placeholder={t("editor.followTheme")}
                    onChange={hex => onChangeDividerColor(hex || undefined)}
                  />
                </div>
              </div>
            </Card>

            {/* 卡片 3：行间距离 */}
            <Card
              bodyStyle={{ padding: 12 }}
              className="font-sans"
            >
              <div className="flex flex-col gap-3">
                <Typography.Text strong className="font-sans text-sm">
                  {t("board.style.sectionRowGap")}
                </Typography.Text>

                {/* 有分隔线行距 */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-col min-w-0">
                      <Typography.Text size="small" className="font-sans">
                        {t("board.style.gapWithDivider")}
                      </Typography.Text>
                      <Typography.Text
                        type="tertiary"
                        size="small"
                        className="font-sans text-[11px]"
                      >
                        {t("board.style.gapWithDividerHint")}
                      </Typography.Text>
                    </div>
                    <InputNumber
                      size="small"
                      min={0}
                      max={48}
                      step={1}
                      value={effectiveGapWithDivider}
                      suffix="px"
                      style={{ width: 108, flexShrink: 0 }}
                      onChange={val =>
                        onChangeGapWithDivider(clampNum(val, 0, 48, 0))
                      }
                    />
                  </div>
                  <RadioGroup
                    type="button"
                    buttonSize="small"
                    value={
                      GAP_PRESETS.includes(effectiveGapWithDivider)
                        ? effectiveGapWithDivider
                        : ""
                    }
                    onChange={e =>
                      onChangeGapWithDivider(Number(e.target.value))
                    }
                  >
                    {GAP_PRESETS.map(g => (
                      <Radio key={g} value={g}>
                        {g === 0 ? t("board.style.tightGap") : `${g}px`}
                      </Radio>
                    ))}
                  </RadioGroup>
                </div>

                <Divider margin="2px" />

                {/* 无分隔线行距 */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-col min-w-0">
                      <Typography.Text size="small" className="font-sans">
                        {t("board.style.gapWithoutDivider")}
                      </Typography.Text>
                      <Typography.Text
                        type="tertiary"
                        size="small"
                        className="font-sans text-[11px]"
                      >
                        {t("board.style.gapWithoutDividerHint")}
                      </Typography.Text>
                    </div>
                    <InputNumber
                      size="small"
                      min={0}
                      max={48}
                      step={1}
                      value={effectiveGapWithoutDivider}
                      suffix="px"
                      style={{ width: 108, flexShrink: 0 }}
                      onChange={val =>
                        onChangeGapWithoutDivider(clampNum(val, 0, 48, 0))
                      }
                    />
                  </div>
                  <RadioGroup
                    type="button"
                    buttonSize="small"
                    value={
                      GAP_PRESETS.includes(effectiveGapWithoutDivider)
                        ? effectiveGapWithoutDivider
                        : ""
                    }
                    onChange={e =>
                      onChangeGapWithoutDivider(Number(e.target.value))
                    }
                  >
                    {GAP_PRESETS.map(g => (
                      <Radio key={g} value={g}>
                        {g === 0 ? t("board.style.tightGap") : `${g}px`}
                      </Radio>
                    ))}
                  </RadioGroup>
                </div>
              </div>
            </Card>
          </div>
        ) : (
          /* ===== Tab 2：行布局（Semi 原生卡片 + 行间分隔线开关） ===== */
          <div className="flex flex-col gap-2">
            <Typography.Text
              type="tertiary"
              size="small"
              className="font-sans block px-0.5 pb-1"
            >
              {t("board.style.rowsTabHint")}
            </Typography.Text>

            {Array.from({ length: rowCount }, (_, idx) => {
              const rs = rowStyles[idx] ?? {};
              const rowH = rs.height ?? DEFAULT_ROW_HEIGHT;
              const px = rs.paddingX ?? 0;
              const py = rs.paddingY ?? 0;
              const rowBg = rs.background;
              const rowFg = rs.foreground;
              const isRowCustom =
                rowH !== DEFAULT_ROW_HEIGHT ||
                px !== 0 ||
                py !== 0 ||
                Boolean(rowBg) ||
                Boolean(rowFg);
              const isExpanded = expandedRow === idx;
              const isLast = idx === rowCount - 1;
              const hasDivider = !isLast && (rowDividers[idx] ?? showDividers);

              return (
                <React.Fragment key={idx}>
                  <Card
                    bodyStyle={{ padding: 0 }}
                    className="font-sans"
                    style={
                      isExpanded
                        ? { borderColor: "var(--semi-color-primary)" }
                        : undefined
                    }
                  >
                    <div
                      onMouseEnter={() => onHoverRow?.(idx)}
                      onMouseLeave={() => onHoverRow?.(null)}
                    >
                      {/* 行标题栏 */}
                      <div className="flex items-center gap-1.5 px-3 py-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedRow(prev => (prev === idx ? -1 : idx))
                          }
                          className="flex items-center gap-2 min-w-0 flex-1 text-left bg-transparent border-0 p-0 cursor-pointer"
                        >
                          <Tag size="small" color={isRowCustom ? "blue" : "grey"}>
                            {idx + 1}
                          </Tag>
                          <div className="flex flex-col min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <Typography.Text
                                strong
                                size="small"
                                className="font-sans leading-tight truncate"
                              >
                                {t("board.rowSettings.rowTitle", {
                                  index: idx + 1,
                                })}
                              </Typography.Text>
                              {(rowBg || rowFg) && (
                                <span className="inline-flex items-center gap-1 shrink-0">
                                  {rowBg && (
                                    <span
                                      title={t("board.rowSettings.background")}
                                      className="inline-block w-3 h-3 rounded-sm border border-black/20 dark:border-white/30"
                                      style={{ backgroundColor: rowBg }}
                                    />
                                  )}
                                  {rowFg && (
                                    <span
                                      title={t("board.rowSettings.foreground")}
                                      className="inline-block w-2.5 h-2.5 rounded-full border border-black/20 dark:border-white/30"
                                      style={{ backgroundColor: rowFg }}
                                    />
                                  )}
                                </span>
                              )}
                            </div>
                            <Typography.Text
                              type="tertiary"
                              size="small"
                              className="font-sans text-[11px] leading-tight truncate"
                            >
                              {t("board.rowSettings.summary", {
                                height: rowH,
                                px,
                                py,
                              })}
                            </Typography.Text>
                          </div>
                        </button>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <Button
                            size="small"
                            theme="borderless"
                            type="tertiary"
                            icon={<IconPlus size="small" />}
                            title={t("board.addRowBelow")}
                            aria-label={t("board.addRowBelow")}
                            onClick={() => {
                              onAddRow(idx);
                              setExpandedRow(idx + 1);
                            }}
                          />
                          {rowCount > 1 && (
                            <Button
                              size="small"
                              theme="borderless"
                              type="danger"
                              icon={<IconMinus size="small" />}
                              title={t("board.removeRow.title")}
                              aria-label={t("board.removeRow.title")}
                              onClick={() => onRemoveRow(idx)}
                            />
                          )}
                          <Button
                            size="small"
                            theme="borderless"
                            type="tertiary"
                            icon={
                              isExpanded ? (
                                <IconChevronDown size="small" />
                              ) : (
                                <IconChevronRight size="small" />
                              )
                            }
                            aria-label={t("board.rowSettings.rowTitle", {
                              index: idx + 1,
                            })}
                            onClick={() =>
                              setExpandedRow(prev => (prev === idx ? -1 : idx))
                            }
                          />
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="px-3 pb-3 pt-2.5 border-t border-gray-200 dark:border-[#2e2e35]">
                          <RowStyleEditorContent
                            currentTheme={currentTheme}
                            boardBackground={boardBackground}
                            boardForeground={boardForeground}
                            rowIndex={idx}
                            rowCount={rowCount}
                            rowHeight={rowH}
                            padX={px}
                            padY={py}
                            rowBackground={rowBg}
                            rowForeground={rowFg}
                            onChange={patch => onUpdateRowStyle(idx, patch)}
                            onApplyToAll={() =>
                              onApplyRowStyleToAll({
                                height: rowH,
                                paddingX: px,
                                paddingY: py,
                                background: rowBg,
                                foreground: rowFg,
                              })
                            }
                          />
                        </div>
                      )}
                    </div>
                  </Card>

                  {/* 两行之间的独立分隔线开关 */}
                  {!isLast && (
                    <div
                      onMouseEnter={() => onHoverGap?.(idx)}
                      onMouseLeave={() => onHoverGap?.(null)}
                      className="flex items-center gap-2 px-1 py-1"
                    >
                      <Divider
                        dashed={!hasDivider}
                        margin="0px"
                        style={{
                          flex: 1,
                          borderColor: hasDivider
                            ? "var(--semi-color-primary)"
                            : undefined,
                        }}
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <Typography.Text
                          size="small"
                          type={hasDivider ? "primary" : "tertiary"}
                          className="font-sans text-[11px]"
                        >
                          {t("board.style.betweenRowsDivider", {
                            from: idx + 1,
                            to: idx + 2,
                          })}
                        </Typography.Text>
                        <Switch
                          size="small"
                          checked={hasDivider}
                          onChange={() => onToggleGapDivider(idx)}
                        />
                      </div>
                      <Divider
                        dashed={!hasDivider}
                        margin="0px"
                        style={{
                          flex: 1,
                          borderColor: hasDivider
                            ? "var(--semi-color-primary)"
                            : undefined,
                        }}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}

            <Button
              block
              theme="light"
              type="primary"
              icon={<IconPlus />}
              className="font-sans mt-1"
              onClick={() => {
                onAddRow(rowCount - 1);
                setExpandedRow(rowCount);
              }}
            >
              {t("board.addRowBelow")}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
