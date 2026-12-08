import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Card,
  Input,
  InputNumber,
  Select,
  Switch,
  Tag,
  TextArea,
  Tooltip,
  Typography,
} from "@douyinfe/semi-ui";
import {
  IconClose,
  IconCopy,
  IconDelete,
  IconRefresh,
} from "@douyinfe/semi-icons";
import { useTranslation } from "react-i18next";
import CustomColorPicker from "./CustomColorPicker";
import RectModeSelect from "./RectModeSelect";
import { EditingPropsContext } from "./EditingPropsContext";
import themes from "./themes/themereg";
import { excludeColorKeysFor } from "../utils/colorKeys";
import type { EditorConfig, PropForm } from "../interfaces/editor";
import type { GuideItem } from "../interfaces/guide";

export interface ItemEditorPanelProps {
  item: GuideItem;
  currentTheme: number;
  isCompact: boolean;
  insideContainer?: boolean;
  /** 面板挂载容器的边界元素（桌面端拖拽限幅用） */
  boundsElement?: HTMLElement | null;
  onPatchProps: (patch: Record<string, any>) => void;
  onDuplicate: () => void;
  onReset: () => void;
  onDelete: () => void;
  onClose: () => void;
}

/** 颜色/外观类表单项识别：用于自动归入「颜色与外观」卡片 */
const COLOR_KEY_PATTERN =
  /^(background\d*|foreground|iconFill|color|.*Color|.*Fill)$/i;

function isColorForm(form: PropForm): boolean {
  const elType = form.element?.type as
    | { name?: string; displayName?: string }
    | undefined;
  if (elType === CustomColorPicker) return true;
  if (
    elType &&
    (elType.name === "NullableColorField" ||
      elType.displayName === "NullableColorField")
  ) {
    return true;
  }
  // 兜底：少数自定义取色字段
  return COLOR_KEY_PATTERN.test(form.key) && elType !== Input && elType !== Select;
}

function isSwitchForm(form: PropForm): boolean {
  return form.element?.type === Switch;
}

function isInputNumberForm(form: PropForm): boolean {
  return form.element?.type === InputNumber;
}

function shouldStretchFullWidth(form: PropForm): boolean {
  const elType = form.element?.type;
  return (
    elType === Input ||
    elType === InputNumber ||
    elType === Select ||
    elType === TextArea ||
    elType === RectModeSelect
  );
}

/** 连续两个 InputNumber 合并为双列紧凑行，减少长表单高度 */
type FormChunk =
  | { kind: "single"; form: PropForm }
  | { kind: "switch"; form: PropForm }
  | { kind: "numberPair"; forms: [PropForm, PropForm] };

function chunkForms(forms: PropForm[]): FormChunk[] {
  const chunks: FormChunk[] = [];
  let i = 0;
  while (i < forms.length) {
    const cur = forms[i];
    if (isSwitchForm(cur)) {
      chunks.push({ kind: "switch", form: cur });
      i += 1;
      continue;
    }
    if (
      isInputNumberForm(cur) &&
      i + 1 < forms.length &&
      isInputNumberForm(forms[i + 1])
    ) {
      chunks.push({ kind: "numberPair", forms: [cur, forms[i + 1]] });
      i += 2;
      continue;
    }
    chunks.push({ kind: "single", form: cur });
    i += 1;
  }
  return chunks;
}

/** 六点拖拽握把图标 */
function DragGripIcon() {
  return (
    <svg
      width="12"
      height="16"
      viewBox="0 0 12 16"
      fill="currentColor"
      aria-hidden="true"
      className="shrink-0 opacity-45 group-hover:opacity-80 transition-opacity"
    >
      <circle cx="3.5" cy="3.5" r="1.25" />
      <circle cx="8.5" cy="3.5" r="1.25" />
      <circle cx="3.5" cy="8" r="1.25" />
      <circle cx="8.5" cy="8" r="1.25" />
      <circle cx="3.5" cy="12.5" r="1.25" />
      <circle cx="8.5" cy="12.5" r="1.25" />
    </svg>
  );
}

/** 停靠回右侧图标 */
function DockRightIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2.5" width="12" height="11" rx="2" />
      <line x1="10" y1="2.5" x2="10" y2="13.5" />
      <path d="M5 8h3m0 0L6.75 6.75M8 8L6.75 9.25" />
    </svg>
  );
}

export default function ItemEditorPanel({
  item,
  currentTheme,
  isCompact,
  insideContainer = false,
  boundsElement,
  onPatchProps,
  onDuplicate,
  onReset,
  onDelete,
  onClose,
}: ItemEditorPanelProps) {
  const { t } = useTranslation();
  const panelRef = useRef<HTMLDivElement>(null);

  // ===== 桌面端标题栏自由拖拽挪位 =====
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isDraggingPanel, setIsDraggingPanel] = useState(false);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } | null>(null);

  // 切到移动端紧凑布局时自动归位
  useEffect(() => {
    if (isCompact) {
      setDragOffset({ x: 0, y: 0 });
      setIsDraggingPanel(false);
      dragStateRef.current = null;
    }
  }, [isCompact]);

  // 视口缩放或窗口尺寸变化时把已拖动的面板夹回边界内
  useEffect(() => {
    if (isCompact) return;
    const clampCurrent = () => {
      const panel = panelRef.current;
      if (!panel) return;
      const hostRect =
        boundsElement?.getBoundingClientRect() ??
        new DOMRect(0, 0, window.innerWidth, window.innerHeight);
      const rect = panel.getBoundingClientRect();
      const pad = 8;
      let fixX = 0;
      let fixY = 0;
      if (rect.left < hostRect.left + pad) {
        fixX = hostRect.left + pad - rect.left;
      } else if (rect.right > hostRect.right - pad) {
        fixX = hostRect.right - pad - rect.right;
      }
      if (rect.top < hostRect.top + pad) {
        fixY = hostRect.top + pad - rect.top;
      } else if (rect.bottom > hostRect.bottom - pad) {
        fixY = hostRect.bottom - pad - rect.bottom;
      }
      if (fixX || fixY) {
        setDragOffset(prev => ({ x: prev.x + fixX, y: prev.y + fixY }));
      }
    };
    window.addEventListener("resize", clampCurrent);
    return () => window.removeEventListener("resize", clampCurrent);
  }, [isCompact, boundsElement]);

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isCompact || e.button !== 0) return;
    // 点在顶栏按钮上不启动面板拖拽
    if ((e.target as HTMLElement)?.closest("button")) return;
    const panel = panelRef.current;
    if (!panel) return;

    const hostRect =
      boundsElement?.getBoundingClientRect() ??
      new DOMRect(0, 0, window.innerWidth, window.innerHeight);
    const panelRect = panel.getBoundingClientRect();
    const pad = 8;
    // 面板当前未加 dragOffset 时的基准矩形
    const baseLeft = panelRect.left - dragOffset.x;
    const baseTop = panelRect.top - dragOffset.y;
    const minX = hostRect.left + pad - baseLeft;
    const maxX = hostRect.right - pad - (baseLeft + panelRect.width);
    const minY = hostRect.top + pad - baseTop;
    const maxY = hostRect.bottom - pad - (baseTop + panelRect.height);

    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: dragOffset.x,
      originY: dragOffset.y,
      minX: Math.min(minX, maxX),
      maxX: Math.max(minX, maxX),
      minY: Math.min(minY, maxY),
      maxY: Math.max(minY, maxY),
    };
    setIsDraggingPanel(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    e.preventDefault();
    e.stopPropagation();
  };

  const handleHeaderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    const nextX = Math.min(
      st.maxX,
      Math.max(st.minX, st.originX + (e.clientX - st.startX))
    );
    const nextY = Math.min(
      st.maxY,
      Math.max(st.minY, st.originY + (e.clientY - st.startY))
    );
    setDragOffset({ x: Math.round(nextX), y: Math.round(nextY) });
  };

  const handleHeaderPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    dragStateRef.current = null;
    setIsDraggingPanel(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  const isMoved = !isCompact && (dragOffset.x !== 0 || dragOffset.y !== 0);

  // ===== 解析当前组件配置与智能分组 =====
  const theme = themes[currentTheme]?.[1];
  const componentEntry = theme?.components.find(
    c => c.displayName === item.type
  );
  const ComponentClass = componentEntry?.component as
    | (React.FC<any> & {
        getEditorConfig?: (t: (key: string) => string) => EditorConfig;
      })
    | undefined;

  const config: EditorConfig | null = ComponentClass?.getEditorConfig
    ? ComponentClass.getEditorConfig(t)
    : null;

  const itemProps = item.props || {};

  const visibleForms = useMemo(() => {
    if (!config) return [];
    return config.forms.filter(
      form => !form.visible || form.visible(itemProps)
    );
  }, [config, itemProps]);

  const { propChunks, colorForms } = useMemo(() => {
    const regular: PropForm[] = [];
    const colors: PropForm[] = [];
    for (const form of visibleForms) {
      if (isColorForm(form)) {
        colors.push(form);
      } else {
        regular.push(form);
      }
    }
    return {
      propChunks: chunkForms(regular),
      colorForms: colors,
    };
  }, [visibleForms]);

  const componentTitle = t(`${item.type}.displayName`, {
    defaultValue: t("editor.title"),
  });

  const hasEditableForms = (config?.forms.length ?? 0) > 0;

  /** 渲染单个表单控件（统一注入受控值、颜色排除键、宽度与 onChange） */
  const renderControl = (form: PropForm) => {
    const rawValue = itemProps[form.key];
    const resolvedValue =
      rawValue != null
        ? rawValue
        : form.key === "foreground" ||
            form.key === "background" ||
            form.key === "background2"
          ? null
          : rawValue;

    const existingStyle = (form.element.props as { style?: React.CSSProperties })
      ?.style;
    const widthStyle = shouldStretchFullWidth(form)
      ? { width: "100%", ...existingStyle }
      : existingStyle;

    return React.cloneElement(form.element as React.ReactElement<any>, {
      checked: Boolean(itemProps[form.key]),
      value: resolvedValue,
      ...(widthStyle ? { style: widthStyle } : {}),
      ...(form.element.type === CustomColorPicker && theme
        ? {
            excludeKeys: excludeColorKeysFor(theme.colors.colors, form.key),
            fallbackColor:
              form.key === "foreground"
                ? theme.colors.defaultForeground
                : theme.colors.defaultBackground,
            placeholder: t("editor.followTheme"),
          }
        : {}),
      onChange: (value: any) => {
        const patch =
          form.batch && value && typeof value === "object"
            ? (value as Record<string, any>)
            : { [form.key]: value };
        onPatchProps(patch);
      },
    });
  };

  if (!config) return null;

  return (
    <div
      ref={panelRef}
      data-canvas-ui="true"
      tabIndex={-1}
      className={
        isCompact
          ? "editing-popup mobile-palette-sheet fixed inset-x-0 bottom-0 z-50 flex flex-col rounded-t-2xl border-t border-gray-200 dark:border-[#2e2e35] bg-white dark:bg-[#16161a] shadow-2xl overflow-hidden font-sans"
          : "editing-popup absolute top-3 right-3 bottom-20 z-40 w-[348px] max-w-[calc(100%-24px)] flex flex-col rounded-xl border border-gray-200 dark:border-[#2e2e35] bg-white dark:bg-[#232429] overflow-hidden font-sans"
      }
      style={
        isCompact
          ? {
              maxHeight: "46dvh",
              paddingBottom: "env(safe-area-inset-bottom)",
            }
          : {
              boxShadow: isDraggingPanel
                ? "0 10px 28px rgba(0, 0, 0, 0.22)"
                : "0 4px 18px rgba(0, 0, 0, 0.14)",
              transform:
                dragOffset.x !== 0 || dragOffset.y !== 0
                  ? `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`
                  : undefined,
              transition: isDraggingPanel ? "none" : "box-shadow 0.15s ease",
            }
      }
    >
      {/* 移动端底部抽屉顶部的拉手装饰条 */}
      {isCompact && (
        <div className="shrink-0 flex justify-center pt-1.5 pb-0.5">
          <span className="w-8 h-1 rounded-full bg-gray-300 dark:bg-[#3f4048]" />
        </div>
      )}

      {/* 固定顶栏：组件名 + 拖拽挪位 + 归位/关闭 */}
      <div
        onPointerDown={handleHeaderPointerDown}
        onPointerMove={handleHeaderPointerMove}
        onPointerUp={handleHeaderPointerEnd}
        onPointerCancel={handleHeaderPointerEnd}
        onDoubleClick={() => {
          if (isMoved) setDragOffset({ x: 0, y: 0 });
        }}
        title={!isCompact ? t("editor.dragMove") : undefined}
        className={`group shrink-0 flex items-center justify-between gap-2 ${
          isCompact ? "px-3 py-1.5" : "px-3.5 py-2.5"
        } border-b border-gray-200 dark:border-[#2e2e35] select-none ${
          !isCompact
            ? isDraggingPanel
              ? "cursor-grabbing"
              : "cursor-grab"
            : ""
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {!isCompact && <DragGripIcon />}
          <Typography.Title heading={6} className="font-sans truncate">
            {componentTitle}
          </Typography.Title>
          {insideContainer && (
            <Tag size="small" color="blue" className="shrink-0">
              {t("editor.insideContainer")}
            </Tag>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {isMoved && (
            <Tooltip content={t("editor.dockRight")} position="bottom">
              <Button
                size="small"
                theme="borderless"
                type="tertiary"
                icon={<DockRightIcon />}
                aria-label={t("editor.dockRight")}
                onClick={() => setDragOffset({ x: 0, y: 0 })}
              />
            </Tooltip>
          )}
          <Button
            size="small"
            theme="borderless"
            type="tertiary"
            icon={<IconClose />}
            aria-label={t("editor.close")}
            onClick={onClose}
          />
        </div>
      </div>

      {/* 独立滚动表单区：外层 block 滚动 + 内层 flex-col gap，既不被外层压扁 Semi Card，也不受 .semi-card margin:0 吞掉 space-y */}
      <div
        className={`flex-1 min-h-0 overflow-y-auto overscroll-contain ${
          isCompact ? "px-2.5 py-2" : "px-3 py-3"
        }`}
      >
        <EditingPropsContext.Provider value={itemProps}>
          <div className={`flex flex-col ${isCompact ? "gap-2" : "gap-3"}`}>
          {visibleForms.length === 0 ? (
            <Card bodyStyle={{ padding: isCompact ? 12 : 16 }} className="font-sans">
              <Typography.Text
                type="tertiary"
                size="small"
                className="block text-center font-sans"
              >
                {t("editor.noProps")}
              </Typography.Text>
            </Card>
          ) : (
            <>
              {/* 卡片 1：常规属性（含开关单行排版 & 相邻数字项双列并排） */}
              {propChunks.length > 0 && (
                <Card
                  bodyStyle={{ padding: isCompact ? 10 : 12 }}
                  className="font-sans"
                >
                  <div className={`flex flex-col ${isCompact ? "gap-2" : "gap-3"}`}>
                    {colorForms.length > 0 && (
                      <Typography.Text strong className="font-sans text-sm">
                        {t("editor.sectionProps")}
                      </Typography.Text>
                    )}
                    {propChunks.map((chunk, idx) => {
                      if (chunk.kind === "switch") {
                        const { form } = chunk;
                        return (
                          <div
                            key={`${form.key}-${idx}`}
                            className="flex items-center justify-between gap-3 py-0.5"
                          >
                            <Typography.Text
                              size="small"
                              className="font-sans"
                            >
                              {t(form.label)}
                            </Typography.Text>
                            <div className="shrink-0">
                              {renderControl(form)}
                            </div>
                          </div>
                        );
                      }
                      if (chunk.kind === "numberPair") {
                        return (
                          <div
                            key={`${chunk.forms[0].key}-${chunk.forms[1].key}-${idx}`}
                            className="grid grid-cols-2 gap-2.5"
                          >
                            {chunk.forms.map(form => (
                              <div
                                key={form.key}
                                className="flex flex-col gap-1 min-w-0"
                              >
                                <Typography.Text
                                  type="tertiary"
                                  size="small"
                                  className="font-sans truncate"
                                  title={t(form.label)}
                                >
                                  {t(form.label)}
                                </Typography.Text>
                                {renderControl(form)}
                              </div>
                            ))}
                          </div>
                        );
                      }
                      const { form } = chunk;
                      return (
                        <div
                          key={`${form.key}-${idx}`}
                          className="flex flex-col gap-1.5 min-w-0"
                        >
                          <Typography.Text
                            type="tertiary"
                            size="small"
                            className="font-sans"
                          >
                            {t(form.label)}
                          </Typography.Text>
                          {renderControl(form)}
                        </div>
                      );
                    })}
                  </div>
                </Card>
              )}

              {/* 卡片 2：颜色与外观 */}
              {colorForms.length > 0 && (
                <Card
                  bodyStyle={{ padding: isCompact ? 10 : 12 }}
                  className="font-sans"
                >
                  <div className={`flex flex-col ${isCompact ? "gap-2" : "gap-3"}`}>
                    <Typography.Text strong className="font-sans text-sm">
                      {t("editor.sectionColors")}
                    </Typography.Text>
                    {colorForms.map((form, idx) => (
                      <div
                        key={`${form.key}-${idx}`}
                        className="flex flex-col gap-1 min-w-0"
                      >
                        <Typography.Text
                          type="tertiary"
                          size="small"
                          className="font-sans"
                        >
                          {t(form.label)}
                        </Typography.Text>
                        {renderControl(form)}
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </>
          )}
          </div>
        </EditingPropsContext.Provider>
      </div>

      {/* 固定底栏：桌面端两行清晰分区，移动端单行紧凑排布省出可视高度 */}
      {isCompact ? (
        <div className="shrink-0 px-2.5 py-2 border-t border-gray-200 dark:border-[#2e2e35] flex items-center gap-1.5">
          <Button
            size="small"
            theme="light"
            type="tertiary"
            icon={<IconCopy />}
            className="font-sans flex-1 min-w-0"
            onClick={onDuplicate}
          >
            {t("editor.duplicate")}
          </Button>
          {hasEditableForms && (
            <Button
              size="small"
              theme="light"
              type="tertiary"
              icon={<IconRefresh />}
              className="font-sans flex-1 min-w-0"
              onClick={onReset}
            >
              {t("editor.reset")}
            </Button>
          )}
          <Button
            size="small"
            type="danger"
            theme="light"
            icon={<IconDelete />}
            className="font-sans flex-1 min-w-0"
            onClick={onDelete}
          >
            {t("editor.delete")}
          </Button>
        </div>
      ) : (
        <div className="shrink-0 px-3 py-2.5 border-t border-gray-200 dark:border-[#2e2e35] flex flex-col gap-2">
          <div
            className={`grid gap-2 ${hasEditableForms ? "grid-cols-2" : "grid-cols-1"}`}
          >
            <Button
              size="small"
              theme="light"
              type="tertiary"
              icon={<IconCopy />}
              className="font-sans"
              onClick={onDuplicate}
              block
            >
              {t("editor.duplicate")}
            </Button>
            {hasEditableForms && (
              <Button
                size="small"
                theme="light"
                type="tertiary"
                icon={<IconRefresh />}
                className="font-sans"
                onClick={onReset}
                block
              >
                {t("editor.reset")}
              </Button>
            )}
          </div>
          <Button
            size="small"
            type="danger"
            theme="light"
            icon={<IconDelete />}
            className="font-sans"
            onClick={onDelete}
            block
          >
            {t("editor.delete")}
          </Button>
        </div>
      )}
    </div>
  );
}
