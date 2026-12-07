import { useDroppable } from "@dnd-kit/core";
import { memo } from "react";
import {
  arrayMove,
  SortableContext,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Button, Typography, Modal, Popover } from "@douyinfe/semi-ui";
import { IconMinus, IconPlus, IconSetting } from "@douyinfe/semi-icons";
import React, {
  useState,
  useImperativeHandle,
  forwardRef,
  useRef,
  useEffect,
  Children,
} from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import DraggableItem from "./DraggableItem";
import CustomColorPicker from "./CustomColorPicker";
import {
  BoardBottomDock,
  BoardInspectorDrawer,
  RowStyleEditorContent,
  DEFAULT_ROW_HEIGHT,
  MIN_ROW_HEIGHT,
  MAX_ROW_HEIGHT,
  MAX_ROW_PADDING_X,
  MAX_ROW_PADDING_Y,
  clampNum,
  type InspectorTab,
} from "./BoardStylePanel";
import { useIsCompact } from "../hooks/useMediaQuery";
import { excludeColorKeysFor } from "../utils/colorKeys";
import { EditingPropsContext } from "./EditingPropsContext";
import themes from "./themes/themereg.ts";
import type { BoardConfig, PropForm, RowStyle } from "../interfaces/editor.ts";
import type { GuideItem } from "../interfaces/guide";
import type { ThemeDividerDefaults } from "../interfaces/theme";

// 用于还原状态时的精简条目类型（允许可选 children）
type SavedItem = Pick<GuideItem, "id" | "type" | "props">;

export interface BoardState {
  rows: Array<Array<GuideItem>>;
  config: BoardConfig;
}

export interface GuideBoardRef {
  addItemToRow: (rowId: string, item: GuideItem, insertIndex?: number, fresh?: boolean) => void;
  removeItemFromRow: (rowId: string, itemId: string) => GuideItem | null;
  reorderRow: (rowId: string, oldIndex: number, newIndex: number) => void;
  /** 在两行之间原子地移动元素（拖拽过程中实时预览用，保证一次 setState 完成） */
  moveItemBetweenRows: (
    sourceRowId: string,
    targetRowId: string,
    itemId: string,
    insertIndex?: number
  ) => boolean;
  getItemIndex: (rowId: string, itemId: string) => number;
  addItemToTwoRowContainer: (containerId: string, rowIndex: number, item: GuideItem, insertIndex?: number, fresh?: boolean) => void;
  removeItemFromTwoRowContainer: (containerId: string, rowIndex: number, itemId: string) => GuideItem | null;
  reorderTwoRowContainerRow: (
    containerId: string,
    rowIndex: number,
    oldIndex: number,
    newIndex: number
  ) => void;
  getTwoRowItemIndex: (
    containerId: string,
    rowIndex: number,
    itemId: string
  ) => number;
  clearBoard: () => void;
  getState: () => BoardState;
  restoreState: (state: {
    rows: Array<Array<SavedItem>>;
    config: BoardState["config"];
  }) => void;
}

const DEFAULT_WIDTH = 512;

const FALLBACK_DIVIDER_DEFAULTS: ThemeDividerDefaults = {
  thickness: 1,
  insetX: 10,
  gapWithDivider: 4,
  gapWithoutDivider: 0,
};

function getThemeDividerDefaults(
  themeIndex: number
): Required<ThemeDividerDefaults> {
  const theme = themes[themeIndex]?.[1];
  const d = theme?.dividerDefaults;
  return {
    thickness: d?.thickness ?? FALLBACK_DIVIDER_DEFAULTS.thickness,
    insetX: d?.insetX ?? FALLBACK_DIVIDER_DEFAULTS.insetX,
    gapWithDivider:
      d?.gapWithDivider ?? FALLBACK_DIVIDER_DEFAULTS.gapWithDivider,
    gapWithoutDivider:
      d?.gapWithoutDivider ?? FALLBACK_DIVIDER_DEFAULTS.gapWithoutDivider,
    color:
      d?.color ??
      theme?.colors.colors.border ??
      theme?.colors.defaultBorder ??
      "#e5e7eb",
  };
}

function sanitizeRowStyle(raw: unknown): RowStyle {
  if (!raw || typeof raw !== "object") return {};
  const obj = raw as Record<string, unknown>;
  const out: RowStyle = {};
  if (obj.height !== undefined) {
    const h = clampNum(obj.height, MIN_ROW_HEIGHT, MAX_ROW_HEIGHT, DEFAULT_ROW_HEIGHT);
    if (h !== DEFAULT_ROW_HEIGHT) out.height = h;
  }
  if (obj.paddingX !== undefined) {
    const px = clampNum(obj.paddingX, 0, MAX_ROW_PADDING_X, 0);
    if (px !== 0) out.paddingX = px;
  }
  if (obj.paddingY !== undefined) {
    const py = clampNum(obj.paddingY, 0, MAX_ROW_PADDING_Y, 0);
    if (py !== 0) out.paddingY = py;
  }
  return out;
}

function alignRowStyles(styles: RowStyle[] | undefined, rowCount: number): RowStyle[] {
  return Array.from({ length: rowCount }, (_, i) => sanitizeRowStyle(styles?.[i]));
}

function alignRowDividers(
  dividers: boolean[] | undefined,
  rowCount: number,
  fallback: boolean
): boolean[] {
  const gapCount = Math.max(0, rowCount - 1);
  return Array.from({ length: gapCount }, (_, i) =>
    typeof dividers?.[i] === "boolean" ? dividers[i] : fallback
  );
}

export function LineEnd({
  currentTheme,
  thickness,
  insetX,
  gap,
  color,
}: {
  currentTheme: number;
  thickness?: number;
  insetX?: number;
  gap?: number;
  color?: string;
}) {
  const defaults = getThemeDividerDefaults(currentTheme);
  const h = thickness ?? defaults.thickness;
  const side = insetX ?? defaults.insetX;
  const totalGap = gap ?? defaults.gapWithDivider;
  const halfGap = totalGap / 2;
  const bg = color ?? defaults.color;
  return (
    <span
      className="box-border block shrink-0"
      style={{
        width: side > 0 ? `calc(100% - ${side * 2}px)` : "100%",
        marginLeft: side > 0 ? side : 0,
        marginRight: side > 0 ? side : 0,
        marginTop: halfGap,
        marginBottom: halfGap,
        height: h,
        backgroundColor: bg,
      }}
    />
  );
}
export function GuideBoard({
  children,
  id,
}: {
  children: React.ReactNode;
  id: string;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });

  // 判断是否有内容
  const hasContent = Children.count(children) > 0;

  return (
    <div
      ref={setNodeRef}
      data-row={id}
      className="min-h-16 overflow-hidden h-16 w-full flex align-center relative transition-colors duration-200 ease-in-out"
      style={{
        transition: "all 200ms ease",
        background: isOver ? "#e6f7ff88" : undefined, // 拖拽时高亮
        // 两个方向都 hidden：超出 64px 行的部分直接裁掉（不会出现滚动条，
        // 也不会溢到相邻行上）
        overflow: "hidden",
      }}
    >
      {hasContent ? (
        children
      ) : (
        <div
          style={{
            flex: 1,
            minHeight: 40,
            opacity: 0.3,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ()
        </div>
      )}
    </div>
  );
}

interface GuideBoardProps {
  currentTheme: number;
  zoom?: number;
  onConfigChange?: (immediate?: boolean) => void;
  /** 底板背景色覆盖（状态提升在 Editor，这里只负责按 props 渲染） */
  boardBackground?: string | null;
  /** 默认前景色覆盖（同上） */
  boardForeground?: string | null;
  /** 编辑区视口容器：用于把底部快捷条与右侧检查器按 1:1 屏幕像素挂出缩放层 */
  overlayContainerRef?: React.RefObject<HTMLDivElement | null>;
}

// 单个上板组件的渲染内容：memo 包住，props 全是 zoom 无关的稳定量。
// 缩放滑块每 tick 只会重渲染外层 DraggableItem（换算拖拽位移/热区用），
// 这里的主题 SVG 子树整棵跳过——否则每 tick 重建全树，dev 下直接卡死。
// 注意：渲染层不做任何配色覆盖，只按 item.props 原样渲染；
// 配色在落板那一刻已固化进 props（见 addItemToRow / bakeDropColors），
// 之后改底板不再回头覆盖已上板的组件。
/**
 * 容器件判定：成都双行容器 + 东京 Frame。
 * Frame 刻意复用双行容器的数据契约（外层 two-row-container / 行 two-row-container-row，
 * rowIndex 恒 0），所以从 GuideBoard / Editor 的角度两者完全一样：
 * children 在 props.children、需要 onItemClick、拖拽与删除走同一套逻辑。
 */
export const isContainerItemType = (itemType?: string) =>
  !!itemType &&
  (itemType.includes("TwoRowContainer") || itemType.includes("Frame"));

const BoardItemContent = memo(function BoardItemContent({
  item,
  selectedId,
}: {
  item: GuideItem;
  selectedId?: string;
}) {
  if (!React.isValidElement(item.element)) return item.element;
  return React.cloneElement(item.element, {
    ...item.props,
    // 双行容器内部条目被选中时让它给对应子条目盖遮罩
    ...(isContainerItemType(item.type) ? { selectedId } : {}),
  });
});
// memo：平移时 Editor 重渲染（现在手势中已不 render，落账时 render 一次），
// 画板 props 不变就整棵子树跳过
const GuideBoardCols = memo(forwardRef<GuideBoardRef, GuideBoardProps>(
  (
    {
      currentTheme,
      zoom = 1,
      onConfigChange,
      boardBackground,
      boardForeground,
      overlayContainerRef,
    },
    ref
  ) => {
    const { t } = useTranslation();
    const isCompact = useIsCompact();
    const [overlayHost, setOverlayHost] = useState<HTMLElement | null>(null);
    useEffect(() => {
      setOverlayHost(overlayContainerRef?.current ?? null);
    }, [overlayContainerRef]);
    // 动态行数组，每行是 DraggableItem[]
    const [rows, setRows] = useState<GuideItem[][]>([[]]);
    const [boardWidth, setBoardWidth] = useState(DEFAULT_WIDTH);
    // 行间分隔线默认关闭（用户 2026-11-12 要求），开关状态本身仍会存进存档
    const [showDividers, setShowDividers] = useState(false);
    // 每行独立样式（高度 / 上下左右内边距），与 rows 一一对应
    const [rowStyles, setRowStyles] = useState<RowStyle[]>([{}]);
    // 每对相邻行之间是否显示分隔线（长度 = max(0, rows.length - 1)）
    const [rowDividers, setRowDividers] = useState<boolean[]>([]);
    // 以下 5 项为 undefined 时跟随当前主题的 dividerDefaults
    const [rowGapWithDivider, setRowGapWithDivider] = useState<number | undefined>(undefined);
    const [rowGapWithoutDivider, setRowGapWithoutDivider] = useState<number | undefined>(undefined);
    const [dividerThickness, setDividerThickness] = useState<number | undefined>(undefined);
    const [dividerInsetX, setDividerInsetX] = useState<number | undefined>(undefined);
    const [dividerColor, setDividerColor] = useState<string | undefined>(undefined);
    // 全牌圆角与自定义边框（0 = 关闭）
    const [boardRadius, setBoardRadius] = useState(0);
    const [boardBorderWidth, setBoardBorderWidth] = useState(0);
    const [boardBorderColor, setBoardBorderColor] = useState<string | undefined>(undefined);
    // 右侧「牌面设置」悬浮检查器状态（纯 UI 状态，不入存档）
    const [stylePanelOpen, setStylePanelOpen] = useState(false);
    const [inspectorTab, setInspectorTab] = useState<InspectorTab>("appearance");
    // 悬浮高亮反馈：从「行布局」或画板接缝处 hover 时点亮对应行 / 接缝预览线
    const [hoveredRowIdx, setHoveredRowIdx] = useState<number | null>(null);
    const [hoveredGapIdx, setHoveredGapIdx] = useState<number | null>(null);
    const [isRestoring, setIsRestoring] = useState(false);
    const [editingItem, setEditingItem] = useState<{
      item: GuideItem;
      position: { x: number; y: number };
      /** 触发弹窗的组件矩形：定位时据此决定往左还是往右弹（position 是算出来的结果） */
      anchor?: { left: number; right: number; top: number; bottom: number };
      parentId?: string;
    } | null>(null);
    const configChangeTimeoutRef = useRef<number | null>(null);

    // ===== 递归处理双行容器内部的条目编辑/删除 =====
    // 双行容器里的元件存在容器 props.children 里，顶层行的 map / find
    // 永远匹配不到它们，所以这里递归到 children，并重建被改动条目的 element。
    const themeComponents = themes[currentTheme][1].components;
    const rebuildItemElement = (item: GuideItem): GuideItem => {
      const Comp = themeComponents.find(c => c.displayName === item.type)?.component;
      if (!Comp) return item;
      return {
        ...item,
        element: React.createElement(Comp as React.ElementType, item.props),
      };
    };
    const makeContainerItem = (
      item: GuideItem,
      children: GuideItem[][]
    ): GuideItem => {
      const Comp = themeComponents.find(c => c.displayName === item.type)?.component;
      // 存档时 element 已被剥掉，这里为每个子条目补回（否则刷新后容器内空白）
      const rebuiltChildren = children.map(row =>
        Array.isArray(row)
          ? row.map(c => rebuildItemElement(c))
          : row
      );
      const containerProps: Record<string, any> = {
        ...item.props,
        // id 必须等于容器的 GuideItem.id：TwoRowContainer 内部用它当 autoId，
        // 编辑器拖入时拿 overData.containerId 去 rows 里匹配 rowItem.id，
        // 对不上就找不到容器、东西拖不进去
        id: item.id,
        children: rebuiltChildren,
        currentTheme,
        onItemClick: (e: React.MouseEvent, clicked: GuideItem) => {
          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
          setEditingItem({
            item: clicked,
            position: { x: rect.right, y: rect.top },
            anchor: {
              left: rect.left,
              right: rect.right,
              top: rect.top,
              bottom: rect.bottom,
            },
            parentId: item.id,
          });
        },
      };
      return {
        ...item,
        props: containerProps,
        element: Comp
          ? React.createElement(Comp as React.ElementType, containerProps)
          : item.element,
      };
    };
    const mapChildrenDeep = (
      rows: GuideItem[][],
      id: string,
      updater: (it: GuideItem) => GuideItem
    ): GuideItem[][] => {
      let found = false;
      const next = rows.map(row =>
        row
          .map(item => {
            if (found) return item;
            if (item.id === id) {
              found = true;
              return updater(item);
            }
            const kids = (item.props?.children as GuideItem[][] | undefined) || null;
            if (Array.isArray(kids)) {
              let changed = false;
              const nkids = kids.map(r =>
                Array.isArray(r)
                  ? r.map(c => {
                      if (found) return c;
                      if (c.id === id) {
                        found = true;
                        changed = true;
                        return updater(c);
                      }
                      return c;
                    })
                  : r
              );
              if (changed) return makeContainerItem(item, nkids);
            }
            return item;
          })
          .filter((it): it is GuideItem => it !== null)
      );
      return next;
    };
    const removeItemDeep = (rows: GuideItem[][], id: string): GuideItem[][] => {
      return rows.map(row =>
        row
          .map(item => {
            if (item.id === id) return null;
            const kids = (item.props?.children as GuideItem[][] | undefined) || null;
            if (Array.isArray(kids)) {
              let changed = false;
              const nkids = kids.map(r =>
                Array.isArray(r)
                  ? r.filter(c => {
                      if (c.id === id) {
                        changed = true;
                        return false;
                      }
                      return true;
                    })
                  : r
              );
              if (changed) return makeContainerItem(item, nkids);
            }
            return item;
          })
          .filter((it): it is GuideItem => it !== null)
      );
    };

    // 编辑弹窗全局Delete监听，保证无论焦点在弹窗内哪个元素都能Delete删除组件
    useEffect(() => {
      if (!editingItem) return;
      const handleDelete = (e: KeyboardEvent) => {
        if (e.key === "Delete" || e.key === "Del") {
          const nextRows = removeItemDeep(rows, editingItem.item.id);
          setRows(nextRows);
          setEditingItem(null);
          if (onConfigChange && !isRestoring) {
            // 删除操作立即保存状态，避免被后续操作覆盖
            onConfigChange(true);
          }
        }
      };
      window.addEventListener("keydown", handleDelete);
      return () => {
        window.removeEventListener("keydown", handleDelete);
      };
    }, [editingItem, rows, onConfigChange, isRestoring]);

    // 防抖的配置变化通知，在恢复状态时暂停
    useEffect(() => {
      if (onConfigChange && !isRestoring) {
        // 清除之前的定时器
        if (configChangeTimeoutRef.current) {
          clearTimeout(configChangeTimeoutRef.current);
        }
        // 设置新的定时器，避免频繁调用
        configChangeTimeoutRef.current = window.setTimeout(() => {
          onConfigChange();
        }, 10);
      }
    }, [
      rows,
      boardWidth,
      showDividers,
      rowStyles,
      rowDividers,
      rowGapWithDivider,
      rowGapWithoutDivider,
      dividerThickness,
      dividerInsetX,
      dividerColor,
      boardRadius,
      boardBorderWidth,
      boardBorderColor,
      boardBackground,
      boardForeground,
      onConfigChange,
      isRestoring,
    ]);

    // ...existing code...
    const boardContentRef = useRef<HTMLDivElement>(null);
    const popupRef = useRef<HTMLDivElement>(null);

    // 处理点击外部关闭编辑框。
    // 用 mousedown 判定（和以前一致）：弹窗是自己的 DOM，点它内部不会被当成「点外部」；
    // 触屏点按后浏览器会补发一对兼容性鼠标事件，其中 mousedown 紧跟在 pointerup 之后，
    // 而菜单正是在 pointerup 里打开的 → 会被自己这次补发的 mousedown 立刻关掉。
    // 所以加一个「刚打开 400ms 内不判外部」的宽限期来挡住它，而不是改用 pointerdown
    //（pointerdown 会绕过 Semi 浮层内部只拦 mousedown 的保护，导致选下拉就把菜单关掉）。
    const POPUP_SELECTOR = [
      ".editing-popup",
      ".semi-portal",
      ".semi-popover",
      ".semi-popover-wrapper",
      ".semi-select-option-list",
      ".semi-colorPicker-popover",
      ".semi-dropdown",
      ".semi-modal",
      ".semi-tooltip-wrapper",
    ].join(",");
    const popupOpenedAtRef = useRef(0);
    useEffect(() => {
      if (editingItem) popupOpenedAtRef.current = Date.now();
    }, [editingItem?.item?.id]);
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Element | null;
        if (!editingItem || !target?.closest) return;
        // 刚打开的那一下（含触屏补发的 mousedown）不算「点外部」
        if (Date.now() - popupOpenedAtRef.current < 400) return;
        // 点在编辑弹窗、或它拉出来的任何浮层里：不算「点外部」
        if (target.closest(POPUP_SELECTOR)) return;
        setEditingItem(null);
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, [editingItem]);

    // 检查并调整编辑弹窗位置
    useEffect(() => {
      // 通知外层当前是否在编辑（用于禁用缩放等）
      try {
        const evt = new CustomEvent("guide-editing-change", {
          detail: { isEditing: !!editingItem },
        });
        window.dispatchEvent(evt);
      } catch {}

      if (editingItem && popupRef.current) {
        const popupEl = popupRef.current;
        const { width, height } = popupEl.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const margin = 16;

        let newX = editingItem.position.x;
        let newY = editingItem.position.y;
        const anchor = editingItem.anchor;

        if (anchor) {
          // 水平：优先贴在组件右侧；右边放不下就翻到左侧。
          // 以前只是把弹窗「夹」回视口，组件靠右时弹窗会被推到最右边、
          // 正好盖住组件本身（用户截图反馈过）。
          const rightX = anchor.right;
          const leftX = anchor.left - width;
          if (rightX + width <= viewportWidth - margin) {
            newX = rightX;
          } else if (leftX >= margin) {
            newX = leftX;
          } else {
            // 两侧都放不下：夹回视口内（此时只能盖住组件，聊胜于无）
            newX = Math.min(Math.max(rightX, margin), viewportWidth - width - margin);
          }

          // 垂直：和组件顶部对齐；下方溢出就整体上移，上移后还越界就贴边
          const maxY = viewportHeight - height - margin;
          if (anchor.top <= maxY) {
            newY = anchor.top;
          } else {
            newY = Math.min(anchor.bottom - height, maxY);
          }
          if (newY < margin) newY = margin;
        } else {
          // 老数据没有 anchor：沿用「夹回视口」的兜底
          if (newX + width > viewportWidth - margin) {
            newX = viewportWidth - width - margin;
          }
          if (newY + height > viewportHeight - margin) {
            newY = viewportHeight - height - margin;
          }
          if (newX < margin) {
            newX = margin;
          }
          if (newY < margin) {
            newY = margin;
          }
        }

        if (
          newX !== editingItem.position.x ||
          newY !== editingItem.position.y
        ) {
          setEditingItem(prev =>
            prev ? { ...prev, position: { x: newX, y: newY } } : null
          );
        }
      }
    }, [editingItem]);

    // imperativeHandle 相关方法
    // 落板固化共用逻辑：顶层行 / 双行容器内部落子走同一套，避免分叉，
    // 不能只改 background 漏掉 background2（北京主题上下行分色，
    // 只改一个永远只有第一行变色）。
    // 只有从侧栏新拖入的组件才固化（fresh=true）；已上板的组件搬家
    // （跨行 / 进出容器）保持原 props 不动——拖上去那一刻即定死，
    // 之后改底板配色不再回头覆盖。
    // - 背景色（含 background2）：重庆(0)/北京新(3) 固化当前底板色
    //   （未设置则保留组件自带局部默认值）；其余主题直接给透明
    // - 前景色：全主题统一，全局「默认前景色」覆盖局部默认（没设就保留）
    // - 间距/空格/分隔线（Spacing/Blank/SpecLine，全主题含重庆/北京新）：
    //   背景永远透明，落板也不固化板色——否则以后改板色，旧间距会露色块；
    //   想给它们上色自己在编辑器里改
    const isGapLike = (itemType?: string) =>
      !!itemType && /\.(Spacing|Blank|SpecLine)$/.test(itemType);
    const bakeDropColors = (
      finalProps: Record<string, any>,
      colorKeys: Set<string>,
      itemType?: string
    ) => {
      // 重庆(0)/北京新(3)/东京(5)：落板固化板色；
      // **上海(6) / 广州(7) / 中国铁路(10) 是 transparent 体系**（同成都/香港/北京旧）：落板一律 transparent，
      // 不许把板色写进组件（用户 2026-11-04 拍板：广州先改，上海跟着同档）。
      // ⚠️ 别把 10 加进 followsBoardColor。
      // 透明常量取当前主题 colors.ts（各主题定义一致），别写字面量
      const transparent = themes[currentTheme][1].colors.colors.transparent;
      const gapLike = isGapLike(itemType);
      const followsBoardColor =
        currentTheme === 0 ||
        currentTheme === 3 ||
        currentTheme === 5;
      if (colorKeys.has("background") && !gapLike) {
        if (followsBoardColor) {
          if (boardBackground) {
            finalProps.background = boardBackground;
          }
        } else {
          finalProps.background = transparent;
        }
      }
      if (colorKeys.has("background2") && !gapLike) {
        if (followsBoardColor) {
          if (boardBackground) {
            finalProps.background2 = boardBackground;
          }
        } else {
          finalProps.background2 = transparent;
        }
      }
      if (colorKeys.has("foreground") && boardForeground) {
        finalProps.foreground = boardForeground;
      }
    };

    useImperativeHandle(
      ref,
      () => ({
        clearBoard: () => {
          setRows([[]]);
          setRowStyles([{}]);
          setRowDividers([]);
          setRowGapWithDivider(undefined);
          setRowGapWithoutDivider(undefined);
          setDividerThickness(undefined);
          setDividerInsetX(undefined);
          setDividerColor(undefined);
          setBoardRadius(0);
          setBoardBorderWidth(0);
          setBoardBorderColor(undefined);
        },
        getState: () => {
          const alignedStyles = alignRowStyles(rowStyles, rows.length);
          const hasCustomRowStyles = alignedStyles.some(
            s =>
              s.height !== undefined ||
              s.paddingX !== undefined ||
              s.paddingY !== undefined
          );
          const alignedDividers = alignRowDividers(
            rowDividers,
            rows.length,
            showDividers
          );
          const hasCustomDividers =
            alignedDividers.length > 0 &&
            alignedDividers.some(d => d !== showDividers);
          return {
            rows: rows,
            config: {
              width: boardWidth,
              showSpecLine: showDividers,
              boardBackground: boardBackground ?? undefined,
              boardForeground: boardForeground ?? undefined,
              ...(hasCustomRowStyles ? { rowStyles: alignedStyles } : {}),
              ...(hasCustomDividers ? { rowDividers: alignedDividers } : {}),
              ...(rowGapWithDivider !== undefined ? { rowGapWithDivider } : {}),
              ...(rowGapWithoutDivider !== undefined
                ? { rowGapWithoutDivider }
                : {}),
              ...(dividerThickness !== undefined ? { dividerThickness } : {}),
              ...(dividerInsetX !== undefined ? { dividerInsetX } : {}),
              ...(dividerColor ? { dividerColor } : {}),
              ...(boardRadius > 0 ? { boardRadius } : {}),
              ...(boardBorderWidth > 0 ? { boardBorderWidth } : {}),
              ...(boardBorderColor ? { boardBorderColor } : {}),
            },
          };
        },
        restoreState: state => {
          
          // 设置恢复状态标志，暂停配置变化通知
          setIsRestoring(true);
          // 编辑弹窗里存的是旧组件的 props 快照：撤销/重做/切换存档后如果还开着，
          // 改一下属性就会把撤销掉的内容写回去（old props 复活）。直接关掉最安全。
          setEditingItem(null);

          const restoredRows = state.rows.map((row: SavedItem[]) => {
            return row
              .map((item: SavedItem) => {
                // 直接从当前主题中获取组件
                const Component = themes[currentTheme][1].components.find(
                  comp => comp.displayName === item.type
                )?.component;

                if (
                  !Component ||
                  (typeof Component !== "function" &&
                    typeof Component !== "object")
                ) {
                  console.warn(
                    `Component ${item.type} not found in current theme`
                  );
                  return null;
                }

                // 构造 props；TwoRowContainer 的 children 完全放在 props.children 中
                const finalProps: any = {
                  key: item.id,
                  ...item.props,
                  id: item.id,
                  currentTheme,
                };

                // 双行容器需要补 onItemClick，内部条目才能被编辑/删除
                if (isContainerItemType(item.type)) {
                  const kids = (item.props?.children as GuideItem[][]) || [
                    [],
                    [],
                  ];
                  return makeContainerItem(item as GuideItem, kids);
                }

                const restoredItem = {
                  ...item,
                  element: React.createElement(
                    Component as React.ElementType,
                    finalProps
                  ),
                } as GuideItem;
                
                return restoredItem;
              })
              .filter((item): item is GuideItem => item !== null)
          });

          setRows(restoredRows);
          // 导入/旧版本的 config 字段可能缺失或畸形（isSaveData 只查到对象级）：
          // 给兜底值，别让 undefined 流进布局计算
          const restoredWidth = Number(state.config.width);
          setBoardWidth(Number.isFinite(restoredWidth) && restoredWidth > 0 ? restoredWidth : DEFAULT_WIDTH);
          // 缺字段的旧存档按新默认（关）处理；明确存过 true 的仍沿用
          const restoredShowDividers = state.config.showSpecLine === true;
          setShowDividers(restoredShowDividers);
          setRowStyles(
            alignRowStyles(state.config.rowStyles, restoredRows.length)
          );
          setRowDividers(
            alignRowDividers(
              state.config.rowDividers,
              restoredRows.length,
              restoredShowDividers
            )
          );
          setRowGapWithDivider(
            state.config.rowGapWithDivider !== undefined
              ? clampNum(state.config.rowGapWithDivider, 0, 48, 0)
              : undefined
          );
          setRowGapWithoutDivider(
            state.config.rowGapWithoutDivider !== undefined
              ? clampNum(state.config.rowGapWithoutDivider, 0, 48, 0)
              : undefined
          );
          setDividerThickness(
            state.config.dividerThickness !== undefined
              ? clampNum(state.config.dividerThickness, 0.5, 16, 1)
              : undefined
          );
          setDividerInsetX(
            state.config.dividerInsetX !== undefined
              ? clampNum(state.config.dividerInsetX, 0, 128, 0)
              : undefined
          );
          setDividerColor(
            typeof state.config.dividerColor === "string" &&
              state.config.dividerColor
              ? state.config.dividerColor
              : undefined
          );
          setBoardRadius(
            state.config.boardRadius !== undefined
              ? clampNum(state.config.boardRadius, 0, 64, 0)
              : 0
          );
          setBoardBorderWidth(
            state.config.boardBorderWidth !== undefined
              ? clampNum(state.config.boardBorderWidth, 0, 24, 0)
              : 0
          );
          setBoardBorderColor(
            typeof state.config.boardBorderColor === "string" &&
              state.config.boardBorderColor
              ? state.config.boardBorderColor
              : undefined
          );
          // 底板背景色/默认前景色覆盖：状态提升在 Editor（applySaveData /
          // applyHistorySnapshot 会 set），这里不再持有内部副本

          // 恢复完成后重新启用配置变化通知
          setTimeout(() => {
            setIsRestoring(false);
          }, 50);
        },
        addItemToRow: (
          rowId: string,
          item: GuideItem,
          insertIndex?: number,
          fresh?: boolean
        ) => {
          // 统一用主题里的组件重建 element，确保 id/currentTheme/children 正确
          setRows(prev => {
            const idx = Number(rowId.replace("row", "")) - 1;
            if (idx < 0 || idx >= prev.length) return prev;
            const newRows = prev.map(arr => [...arr]);

            const Component = themes[currentTheme][1].components.find(
              comp => comp.displayName === item.type
            )?.component;

            const finalProps: any = {
              ...(item.props || {}),
              id: item.id,
              currentTheme,
            };

            // 落板固化：只有从侧栏新拖入的组件才固化（fresh=true），
            // 板内搬家保持原 props 不动——拖上去那一刻即定死
            if (Component && fresh) {
              const forms =
                (Component as any).getEditorConfig?.(t)?.forms ?? [];
              const colorKeys = new Set<string>(
                forms.map((f: { key: string }) => f.key)
              );
              bakeDropColors(finalProps, colorKeys, item.type);
            }

            // 双行容器：children 在 props.children，且要补 onItemClick，
            // 内部条目才能打开编辑/被删除
            const rebuilt: GuideItem =
              isContainerItemType(item.type)
                ? makeContainerItem(
                    item,
                    (item.props?.children as GuideItem[][]) || [[], []]
                  )
                : Component
                  ? {
                      ...item,
                      element: React.createElement(
                        Component as React.ElementType,
                        finalProps
                      ),
                      // 同步 props 里也带上 children，避免后续丢失
                      props: { ...finalProps },
                    }
                  : item;

            if (insertIndex !== undefined) {
              newRows[idx].splice(insertIndex, 0, rebuilt);
            } else {
              newRows[idx].push(rebuilt);
            }
            // console.log('addItemToRow 完成，新的 rows:', newRows); // 调试完成
            return newRows;
          });
        },
        removeItemFromRow: (rowId, itemId) => {
          let removed: GuideItem | null = null;
          setRows(prev => {
            const idx = Number(rowId.replace("row", "")) - 1;
            if (idx < 0 || idx >= prev.length) return prev;
            const newRows = prev.map(arr => [...arr]);
            // 额外检查确保 newRows[idx] 存在
            if (!newRows[idx]) {
              console.error(`removeItemFromRow: newRows[${idx}] is undefined, rowId: ${rowId}, prev.length: ${prev.length}`);
              return prev;
            }
            const itemIdx = newRows[idx].findIndex(i => i.id === itemId);
            if (itemIdx !== -1) {
              removed = { ...newRows[idx][itemIdx] };
              newRows[idx].splice(itemIdx, 1);
            }
            return newRows;
          });
          return removed;
        },
        reorderRow: (rowId, oldIndex, newIndex) => {
          setRows(prev => {
            const idx = Number(rowId.replace("row", "")) - 1;
            if (idx < 0 || idx >= prev.length) return prev;
            if (oldIndex === newIndex) return prev;
            const newRows = [...prev];
            newRows[idx] = arrayMove(newRows[idx], oldIndex, newIndex);

            return newRows;
          });
        },
        moveItemBetweenRows: (
          sourceRowId,
          targetRowId,
          itemId,
          insertIndex
        ) => {
          const fromIdx = Number(sourceRowId.replace("row", "")) - 1;
          const toIdx = Number(targetRowId.replace("row", "")) - 1;
          if (
            Number.isNaN(fromIdx) ||
            Number.isNaN(toIdx) ||
            fromIdx < 0 ||
            toIdx < 0 ||
            fromIdx >= rows.length ||
            toIdx >= rows.length ||
            fromIdx === toIdx ||
            rows[fromIdx].findIndex(i => i.id === itemId) === -1
          ) {
            return false;
          }
          // 一次 setState 内完成“移除 + 插入”，避免中间态导致的闪烁/丢失
          setRows(prev => {
            if (fromIdx >= prev.length || toIdx >= prev.length) return prev;
            const itemIdx = prev[fromIdx].findIndex(i => i.id === itemId);
            if (itemIdx === -1) return prev;
            const newRows = prev.map(arr => [...arr]);
            const [moved] = newRows[fromIdx].splice(itemIdx, 1);
            const target = newRows[toIdx];
            const at =
              insertIndex === undefined
                ? target.length
                : Math.max(0, Math.min(insertIndex, target.length));
            target.splice(at, 0, moved);
            return newRows;
          });
          return true;
        },
        getItemIndex: (rowId, itemId) => {
          const idx = Number(rowId.replace("row", "")) - 1;
          if (idx < 0 || idx >= rows.length) return -1;
          return rows[idx].findIndex(i => i.id === itemId);
        },
        addItemToTwoRowContainer: (containerId: string, rowIndex: number, item: GuideItem, insertIndex?: number, fresh?: boolean) => {
          setRows(prev => {
            const newRows = prev.map(row => row.map(rowItem => {
              if (rowItem.id === containerId && isContainerItemType(rowItem.type)) {
                // Frame 里不允许放「间距」：框宽由内容决定，间距没有剩余空间可分，
                // 放进去只会是 0 宽的死件（用户拍板：干脆不让拖进去）
                if (
                  rowItem.type?.includes("Frame") &&
                  typeof item.type === "string" &&
                  item.type.includes("Spacing")
                ) {
                  return rowItem;
                }
                // 找到目标容器，更新其 children
                const currentChildren = (rowItem.props?.children as GuideItem[][]) || [[], []];
                const newChildren = [...currentChildren];
                
                // 确保 rowIndex 在范围内
                if (rowIndex >= 0 && rowIndex < newChildren.length) {
                  const targetRow = [...newChildren[rowIndex]];
                  
                  // 重建 item 的 element
                  const Component = themes[currentTheme][1].components.find(
                    comp => comp.displayName === item.type
                  )?.component;
                  
                  const finalProps: any = {
                    ...(item.props || {}),
                    id: item.id,
                    currentTheme,
                  };
                  if (fresh && Component) {
                    const colorKeys = new Set<string>(
                      ((Component as any).getEditorConfig?.(t)?.forms ?? []).map(
                        (f: { key: string }) => f.key
                      )
                    );
                    bakeDropColors(finalProps, colorKeys, item.type);
                  }
                  
                  const rebuiltItem: GuideItem = Component
                    ? {
                        ...item,
                        element: React.createElement(
                          Component as React.ElementType,
                          finalProps
                        ),
                        props: { ...finalProps },
                      }
                    : item;
                  
                  if (insertIndex !== undefined && insertIndex >= 0 && insertIndex <= targetRow.length) {
                    targetRow.splice(insertIndex, 0, rebuiltItem);
                  } else {
                    targetRow.push(rebuiltItem);
                  }
                  
                  newChildren[rowIndex] = targetRow;
                  
                  // 重建容器的 element
                  const ContainerComponent = themes[currentTheme][1].components.find(
                    comp => comp.displayName === rowItem.type
                  )?.component;
                  
                  const containerProps = {
                    ...rowItem.props,
                    children: newChildren,
                    currentTheme,
                    onItemClick: (e: React.MouseEvent, clickedItem: GuideItem) => {
                      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                      setEditingItem({
                        item: clickedItem,
                        position: { x: rect.right, y: rect.top },
                        anchor: {
                          left: rect.left,
                          right: rect.right,
                          top: rect.top,
                          bottom: rect.bottom,
                        },
                        parentId: containerId,
                      });
                    },
                  };
                  
                  return {
                    ...rowItem,
                    props: containerProps,
                    element: ContainerComponent
                      ? React.createElement(ContainerComponent as React.ElementType, containerProps)
                      : rowItem.element,
                  };
                }
              }
              return rowItem;
            }));
            return newRows;
          });
        },
        removeItemFromTwoRowContainer: (containerId: string, rowIndex: number, itemId: string) => {
          let removed: GuideItem | null = null;
          setRows(prev => {
            const newRows = prev.map(row => row.map(rowItem => {
              if (rowItem.id === containerId && isContainerItemType(rowItem.type)) {
                const currentChildren = (rowItem.props?.children as GuideItem[][]) || [[], []];
                const newChildren = [...currentChildren];
                
                if (rowIndex >= 0 && rowIndex < newChildren.length) {
                  const targetRow = [...newChildren[rowIndex]];
                  const itemIndex = targetRow.findIndex(i => i.id === itemId);
                  
                  if (itemIndex !== -1) {
                    removed = { ...targetRow[itemIndex] };
                    targetRow.splice(itemIndex, 1);
                    newChildren[rowIndex] = targetRow;
                    
                    // 重建容器的 element
                    const ContainerComponent = themes[currentTheme][1].components.find(
                      comp => comp.displayName === rowItem.type
                    )?.component;
                    
                    const containerProps = {
                      ...rowItem.props,
                      children: newChildren,
                      currentTheme,
                      onItemClick: (e: React.MouseEvent, clickedItem: GuideItem) => {
                        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                        setEditingItem({
                          item: clickedItem,
                          position: { x: rect.right, y: rect.top },
                          anchor: {
                            left: rect.left,
                            right: rect.right,
                            top: rect.top,
                            bottom: rect.bottom,
                          },
                          parentId: containerId,
                        });
                      },
                    };
                    
                    return {
                      ...rowItem,
                      props: containerProps,
                      element: ContainerComponent
                        ? React.createElement(ContainerComponent as React.ElementType, containerProps)
                        : rowItem.element,
                    };
                  }
                }
              }
              return rowItem;
            }));
            return newRows;
          });
          return removed;
        },
        getTwoRowItemIndex: (containerId, rowIndex, itemId) => {
          for (const row of rows) {
            const container = row.find(i => i.id === containerId);
            if (!container) continue;
            const children = (container.props?.children as GuideItem[][]) || [];
            return (children[rowIndex] || []).findIndex(i => i.id === itemId);
          }
          return -1;
        },
        reorderTwoRowContainerRow: (
          containerId,
          rowIndex,
          oldIndex,
          newIndex
        ) => {
          if (oldIndex === newIndex || oldIndex < 0 || newIndex < 0) return;
          setRows(prev =>
            prev.map(row =>
              row.map(rowItem => {
                if (
                  rowItem.id !== containerId ||
                  !isContainerItemType(rowItem.type)
                ) {
                  return rowItem;
                }
                const currentChildren =
                  (rowItem.props?.children as GuideItem[][]) || [[], []];
                if (rowIndex < 0 || rowIndex >= currentChildren.length) {
                  return rowItem;
                }
                const targetRow = currentChildren[rowIndex];
                if (
                  oldIndex >= targetRow.length ||
                  newIndex >= targetRow.length
                ) {
                  return rowItem;
                }
                const newChildren = [...currentChildren];
                newChildren[rowIndex] = arrayMove(targetRow, oldIndex, newIndex);

                const ContainerComponent = themes[
                  currentTheme
                ][1].components.find(
                  comp => comp.displayName === rowItem.type
                )?.component;

                const containerProps = {
                  ...rowItem.props,
                  children: newChildren,
                  currentTheme,
                  onItemClick: (e: React.MouseEvent, clickedItem: GuideItem) => {
                    const rect = (
                      e.currentTarget as HTMLElement
                    ).getBoundingClientRect();
                    setEditingItem({
                      item: clickedItem,
                      position: { x: rect.right, y: rect.top },
                      anchor: {
                        left: rect.left,
                        right: rect.right,
                        top: rect.top,
                        bottom: rect.bottom,
                      },
                      parentId: containerId,
                    });
                  },
                };

                return {
                  ...rowItem,
                  props: containerProps,
                  element: ContainerComponent
                    ? React.createElement(
                        ContainerComponent as React.ElementType,
                        containerProps
                      )
                    : rowItem.element,
                };
              })
            )
          );
        },
      }),
      [
        rows,
        boardWidth,
        showDividers,
        rowStyles,
        rowDividers,
        rowGapWithDivider,
        rowGapWithoutDivider,
        dividerThickness,
        dividerInsetX,
        dividerColor,
        boardRadius,
        boardBorderWidth,
        boardBorderColor,
        boardBackground,
        boardForeground,
        currentTheme,
      ]
    );

    // 更新单行样式（高度 / 内边距）
    const updateRowStyle = (idx: number, patch: Partial<RowStyle>) => {
      setRowStyles(prev => {
        const next = alignRowStyles(prev, rows.length);
        next[idx] = sanitizeRowStyle({ ...next[idx], ...patch });
        return next;
      });
    };

    // 把某行的高度/内边距一键同步到所有行
    const applyRowStyleToAll = (style: RowStyle) => {
      const clean = sanitizeRowStyle(style);
      setRowStyles(Array.from({ length: rows.length }, () => ({ ...clean })));
      if (onConfigChange && !isRestoring) onConfigChange(true);
    };

    // 全部行样式恢复默认
    const resetAllRowStyles = () => {
      setRowStyles(Array.from({ length: rows.length }, () => ({})));
      if (onConfigChange && !isRestoring) onConfigChange(true);
    };

    // 切换某一行与下一行之间的独立分隔线
    const toggleGapDivider = (gapIdx: number) => {
      const aligned = alignRowDividers(rowDividers, rows.length, showDividers);
      if (gapIdx < 0 || gapIdx >= aligned.length) return;
      aligned[gapIdx] = !aligned[gapIdx];
      setRowDividers(aligned);
      // 同步主开关：只要还有任意一条分隔线开着，主开关保持开启（全部关掉时主开关归关）
      setShowDividers(aligned.some(Boolean));
      if (onConfigChange && !isRestoring) {
        onConfigChange(true);
      }
    };

    // 添加一行
    const handleAddRow = (idx: number) => {
      setRows(prev => {
        const newRows = [...prev];
        newRows.splice(idx + 1, 0, []);
        return newRows;
      });
      setRowStyles(prev => {
        const next = alignRowStyles(prev, rows.length);
        next.splice(idx + 1, 0, {});
        return next;
      });
      setRowDividers(prev => {
        const next = alignRowDividers(prev, rows.length, showDividers);
        // 新插入行与上方行之间默认沿用全局开关状态
        next.splice(idx, 0, showDividers);
        return next;
      });
      // 触发配置变化通知（包含撤销历史保存）
      if (onConfigChange && !isRestoring) {
        // 添加/删除行操作立即保存状态
        onConfigChange(true);
      }
    };

    // 删除某一行
    const handleRemoveRow = (idx: number) => {
      const removeRow = () => {
        setRows(prev =>
          prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev
        );
        setRowStyles(prev => {
          const next = alignRowStyles(prev, rows.length);
          return next.length > 1 ? next.filter((_, i) => i !== idx) : next;
        });
        setRowDividers(prev => {
          const next = alignRowDividers(prev, rows.length, showDividers);
          if (next.length === 0) return next;
          // 删首行时去掉首条行间缝，删其余行时去掉它上方那条缝
          const removeGapIdx = idx === 0 ? 0 : idx - 1;
          return next.filter((_, i) => i !== removeGapIdx);
        });
        // 触发配置变化通知（包含撤销历史保存）
        if (onConfigChange && !isRestoring) {
          // 添加/删除行操作立即保存状态
          onConfigChange(true);
        }
      };

      // 空行直接删；行里还有组件时先确认，避免手滑把一整行内容清掉
      if ((rows[idx] ?? []).length === 0) {
        removeRow();
        return;
      }
      Modal.confirm({
        title: t("board.removeRow.title"),
        content: t("board.removeRow.confirm"),
        okText: t("board.removeRow.ok"),
        cancelText: t("board.removeRow.cancel"),
        okButtonProps: { type: "danger" },
        onOk: removeRow,
      });
    };

    // ===== 行把手：拖左侧把手上下移动，实时换行序 =====
    // 行序就是存档里的 rows 数组顺序，所以换序只动 state，
    // 落盘 / 撤销历史统一走 onConfigChange（拖动过程中不落盘，松手才提交一次）。
    //
    // 动画走「让位」模型（和 dnd-kit 同一个思路）：
    //  · 被拖的那一行跟着指针走（transform，不参与布局，也不带过渡）；
    //  · 其它行按目标位整体上下平移一格（transform + 过渡），实时把空位让出来；
    //  · 松手时才真正 arrayMove，此时各行的布局位移与撤销掉的 transform 刚好抵消，
    //    只有被拖行从浮空位置「落」回槽位，走一次 200ms 过渡。
    // 位置判定一律用 offsetTop/offsetHeight（局部坐标、不含 transform），
    // 否则行之间的过渡动画会被当成真实位置，目标位会抖。
    const rowDragRef = useRef<{
      from: number;
      to: number;
      startY: number;
      /** 被拖行中线在画板局部坐标里的起点 */
      startCenter: number;
      /** 跟手位移（局部 px，已按缩放折算） */
      dy: number;
      pointerId: number;
    } | null>(null);
    const [rowDrag, setRowDrag] = useState<{
      from: number;
      to: number;
      /** 跟手位移（画板局部 px） */
      dy: number;
      /** 被拖行的整块高度（含分隔线），其它行让位就挪这么多 */
      pitch: number;
    } | null>(null);
    // 落位动画：松手那一帧先给被拖行一个「浮空偏移」，下一帧清掉让它过渡回 0
    const [rowDrop, setRowDrop] = useState<{
      index: number;
      offset: number;
    } | null>(null);
    const [rowDropSettling, setRowDropSettling] = useState(false);

    /** 行块（含分隔线）元素，下标即当前行序 */
    const rowWrapEls = () =>
      Array.from(
        boardContentRef.current?.querySelectorAll<HTMLElement>(
          "[data-row-wrap]"
        ) ?? []
      );

    const handleRowDragStart =
      (index: number) => (event: React.PointerEvent<HTMLButtonElement>) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        // 别让浏览器开始选字 / 原生拖拽，也别把事件漏给画布平移
        event.preventDefault();
        event.stopPropagation();
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // 拿不到指针捕获的环境退化成普通 move 监听
        }
        const el = rowWrapEls()[index];
        rowDragRef.current = {
          from: index,
          to: index,
          startY: event.clientY,
          startCenter: el ? el.offsetTop + el.offsetHeight / 2 : 0,
          dy: 0,
          pointerId: event.pointerId,
        };
        setRowDrag({
          from: index,
          to: index,
          dy: 0,
          pitch: el?.offsetHeight ?? 64,
        });
      };

    const handleRowDragMove = (event: React.PointerEvent<HTMLButtonElement>) => {
      const drag = rowDragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const els = rowWrapEls();
      if (!els[drag.from]) return;
      const dy = (event.clientY - drag.startY) / (zoom || 1);
      // 目标位 = 被拖行中线越过了多少「其它行」的中线。
      // 自身不计入，所以上下两个方向手感对称（不会差一格）。
      const center = drag.startCenter + dy;
      let to = 0;
      els.forEach((el, i) => {
        if (i === drag.from) return;
        if (center > el.offsetTop + el.offsetHeight / 2) to += 1;
      });
      drag.to = to;
      drag.dy = dy;
      setRowDrag({
        from: drag.from,
        to,
        dy,
        pitch: els[drag.from].offsetHeight,
      });
    };

    const finishRowDrag = (event?: React.PointerEvent<HTMLButtonElement>) => {
      const drag = rowDragRef.current;
      if (!drag) return;
      if (event && drag.pointerId !== event.pointerId) return;
      rowDragRef.current = null;
      const { from, to, dy } = drag;
      setRowDrag(null);
      if (to === from) return;
      // 落位动画的起始偏移 = 浮空位置 − 该行在新顺序里的真实位置
      const els = rowWrapEls();
      const heights = els.map(el => el.offsetHeight);
      const order = els.map((_, i) => i);
      order.splice(to, 0, ...order.splice(from, 1));
      const newTop = order.slice(0, to).reduce((sum, i) => sum + heights[i], 0);
      const floatingTop = (els[from]?.offsetTop ?? 0) + dy;
      setRowDrop({ index: to, offset: floatingTop - newTop });
      setRowDropSettling(false);
      setRows(prev => (to < prev.length ? arrayMove(prev, from, to) : prev));
      setRowStyles(prev => {
        const aligned = alignRowStyles(prev, rows.length);
        return to < aligned.length ? arrayMove(aligned, from, to) : aligned;
      });
      // 只有真的换了序才落盘 + 记一次撤销（拖动中间态不进历史）
      if (onConfigChange && !isRestoring) onConfigChange(true);
    };

    // 落位动画：第一帧保持浮空偏移（无过渡）→ 下一帧过渡回 0
    useEffect(() => {
      if (!rowDrop) return;
      const raf = requestAnimationFrame(() => setRowDropSettling(true));
      const timer = window.setTimeout(() => {
        setRowDrop(null);
        setRowDropSettling(false);
      }, 260);
      return () => {
        cancelAnimationFrame(raf);
        window.clearTimeout(timer);
      };
    }, [rowDrop]);

    const themeDivDefaults = getThemeDividerDefaults(currentTheme);
    const effectiveGapWithDivider =
      rowGapWithDivider ?? themeDivDefaults.gapWithDivider;
    const effectiveGapWithoutDivider =
      rowGapWithoutDivider ?? themeDivDefaults.gapWithoutDivider;
    const effectiveDividerThickness =
      dividerThickness ?? themeDivDefaults.thickness;
    const effectiveDividerInsetX = dividerInsetX ?? themeDivDefaults.insetX;
    const effectiveDividerColor = dividerColor ?? themeDivDefaults.color;
    const effectiveBoardBorderColor =
      boardBorderColor ?? themes[currentTheme][1].colors.defaultBorder;
    const innerBoardRadius = Math.max(0, boardRadius - boardBorderWidth);
    const hasBoardStyleOverrides =
      rowGapWithDivider !== undefined ||
      rowGapWithoutDivider !== undefined ||
      dividerThickness !== undefined ||
      dividerInsetX !== undefined ||
      dividerColor !== undefined ||
      boardRadius > 0 ||
      boardBorderWidth > 0 ||
      boardBorderColor !== undefined;

    const resetBoardStyles = () => {
      setRowGapWithDivider(undefined);
      setRowGapWithoutDivider(undefined);
      setDividerThickness(undefined);
      setDividerInsetX(undefined);
      setDividerColor(undefined);
      setBoardRadius(0);
      setBoardBorderWidth(0);
      setBoardBorderColor(undefined);
      if (onConfigChange && !isRestoring) onConfigChange(true);
    };

    return (
      <div className="flex flex-col items-center">
        {/* GuideBoard 区域 */}
        <div
          className="border-2 border-solid flex flex-col guide-board select-none"
          data-board-radius={boardRadius > 0 ? boardRadius : undefined}
          // 以前这里还有 pl-px pr-px：那 1px 内边距会在左右各露出一条底板背景色，
          // 组件自己设了别的背景色时特别明显（用户反馈「左右各有一条很小的缝」）。
          // 行内的接缝靠组件自身 -1px 负边距压住，画板不需要再留这 1px。
          ref={boardContentRef}
          style={{
            width: boardWidth,
            // 深色模式画布很暗，主题自带的深色边框会看不清：
            // 用变量包一层，global.css 里 html.dark 覆盖（不用 !important，
            // 否则会盖过导出时内联的 border:none，把边框漏进导出图）
            borderColor: `var(--guide-board-border-override, ${
              themes[currentTheme][1].colors.defaultBorder
            })`,
            backgroundColor:
              boardBackground ??
              themes[currentTheme][1].colors.defaultBackground,
            color:
              boardForeground ??
              themes[currentTheme][1].colors.defaultForeground,
            fontFamily: themes[currentTheme][1].fontFamily,
            // 外层有 2px 编辑辅助边框，圆角补 +2 才能让内层 padding-box 圆角恰好等于 boardRadius，
            // 与 data-board-real-border 严丝合缝不漏底色角
            borderRadius: boardRadius > 0 ? boardRadius + 2 : undefined,
            // 自定义牌面边框占内留白，由下方 data-board-real-border 覆盖层绘制，
            // 既不侵占行内容，也不会在导出去掉 2px 编辑辅助线时一并丢失
            padding: boardBorderWidth > 0 ? boardBorderWidth : undefined,
            transition: "width 0.2s cubic-bezier(0.4,0,0.2,1)",
            // 行把手 / 行的动画都相对画板定位（padding box）
            position: "relative",
          }}
        >
          {/* 全牌自定义边框（导出保留，与外层 2px 编辑辅助线完全独立） */}
          {boardBorderWidth > 0 && (
            <div
              data-board-real-border="true"
              style={{
                position: "absolute",
                inset: 0,
                border: `${boardBorderWidth}px solid ${effectiveBoardBorderColor}`,
                borderRadius: boardRadius > 0 ? boardRadius : undefined,
                pointerEvents: "none",
                zIndex: 35,
                boxSizing: "border-box",
              }}
            />
          )}
          {rows.map((row, idx) => {
            const isDraggingRow = rowDrag?.from === idx;
            const rs = rowStyles[idx] ?? {};
            const rowHeight = rs.height ?? DEFAULT_ROW_HEIGHT;
            const padX = rs.paddingX ?? 0;
            const padY = rs.paddingY ?? 0;
            const rowScale = rowHeight / DEFAULT_ROW_HEIGHT;
            const hasRowCustomStyle =
              rowHeight !== DEFAULT_ROW_HEIGHT || padX !== 0 || padY !== 0;
            const isFirstRow = idx === 0;
            const isLastRow = idx === rows.length - 1;
            const hasGapDivider = !isLastRow && (rowDividers[idx] ?? showDividers);
            // 让位：被拖行要落到的位置之外，夹在中间的行整体挪一格
            const shift = (() => {
              if (!rowDrag || isDraggingRow) return 0;
              const { from, to, pitch } = rowDrag;
              if (to > from && idx > from && idx <= to) return -pitch;
              if (to < from && idx >= to && idx < from) return pitch;
              return 0;
            })();
            // 落位：松手后这一行先停在浮空位置，下一帧再过渡回槽位
            const isDropping = rowDrop?.index === idx && !isDraggingRow;
            const offset = isDraggingRow
              ? (rowDrag?.dy ?? 0)
              : isDropping
                ? rowDropSettling
                  ? 0
                  : rowDrop.offset
                : shift;
            return (
              <React.Fragment key={`row-wrap-${idx}`}>
                <div
                  data-row-wrap={idx}
                  style={{
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    transform: offset ? `translateY(${offset}px)` : undefined,
                    // 悬浮行必须压在所有行之上：行里的组件带 z-index（hover 的
                    // .guide-item-frame 是 40、小元件热区 .guide-item-hit-expand 是 50），
                    // 它们没有中间的层叠上下文，所以按 40/50 直接和这一层比大小；
                    // 用 30 会被下面的行反盖住（用户反馈过「下面的却盖住了悬浮行」）
                    zIndex: isDraggingRow || isDropping ? 200 : undefined,
                    // 跟手的行不能带过渡（否则追不上指针）；
                    // 让位 / 落位才有过渡；平时不设，避免无谓动画
                    transition: isDraggingRow
                      ? "none"
                      : isDropping
                        ? rowDropSettling
                          ? "transform 200ms cubic-bezier(0.2, 0, 0, 1)"
                          : "none"
                        : rowDrag
                          ? "transform 160ms cubic-bezier(0.2, 0, 0, 1)"
                          : undefined,
                    boxShadow: isDraggingRow
                      ? "0 6px 18px rgba(0, 0, 0, 0.35)"
                      : undefined,
                    borderRadius: isDraggingRow ? 2 : undefined,
                    // 悬浮起来的那一行铺上「当前底板色」：行里组件多半背景透明，
                    // 不铺底衬的话拖出画板边缘（或压到别的行上）会透出灰底，
                    // 看着像一块跟画板对不上的幽灵
                    backgroundColor:
                      isDraggingRow || isDropping
                        ? (boardBackground ??
                          themes[currentTheme][1].colors.defaultBackground)
                        : undefined,
                  }}
                >
                  <div className="flex items-center relative">
                    {rows.length > 1 && (
                      // 行把手：挂在画板左侧（absolute，不占行内布局，不会挪动组件）。
                      // guide-item-hint 会被导出流程过滤掉，不会烘进导出图。
                      <button
                        type="button"
                        className="row-drag-handle guide-item-hint"
                        aria-label={t("board.dragRow")}
                        title={t("board.dragRow")}
                        onPointerDown={handleRowDragStart(idx)}
                        onPointerMove={handleRowDragMove}
                        onPointerUp={finishRowDrag}
                        onPointerCancel={() => finishRowDrag()}
                        // 指针捕获被系统收走（切窗口 / 手势被接管）时也要落位，
                        // 否则会卡在「一直是拖动中」
                        onLostPointerCapture={() => finishRowDrag()}
                        onContextMenu={event => event.preventDefault()}
                        style={{
                          cursor: rowDrag ? "grabbing" : "grab",
                          opacity: rowDrag?.from === idx ? 1 : undefined,
                          height: Math.min(40, Math.max(20, rowHeight - 8)),
                          marginRight: 6 + boardBorderWidth,
                        }}
                      >
                        <svg
                          width="8"
                          height="16"
                          viewBox="0 0 8 16"
                          aria-hidden="true"
                          focusable="false"
                        >
                          {[2, 8, 14].map(cy => (
                            <g key={cy}>
                              <circle cx="2" cy={cy} r="1.2" fill="currentColor" />
                              <circle cx="6" cy={cy} r="1.2" fill="currentColor" />
                            </g>
                          ))}
                        </svg>
                      </button>
                    )}
                    <div
                      className="w-full overflow-hidden box-border"
                      style={{
                        padding:
                          padX > 0 || padY > 0
                            ? `${padY}px ${padX}px`
                            : undefined,
                        borderTopLeftRadius:
                          isFirstRow && innerBoardRadius > 0
                            ? innerBoardRadius
                            : undefined,
                        borderTopRightRadius:
                          isFirstRow && innerBoardRadius > 0
                            ? innerBoardRadius
                            : undefined,
                        borderBottomLeftRadius:
                          isLastRow && innerBoardRadius > 0
                            ? innerBoardRadius
                            : undefined,
                        borderBottomRightRadius:
                          isLastRow && innerBoardRadius > 0
                            ? innerBoardRadius
                            : undefined,
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          height: rowHeight,
                          overflow: "hidden",
                          position: "relative",
                        }}
                      >
                        <div
                          style={
                            rowScale === 1
                              ? { width: "100%", height: DEFAULT_ROW_HEIGHT }
                              : {
                                  width: `${100 / rowScale}%`,
                                  height: DEFAULT_ROW_HEIGHT,
                                  transform: `scale(${rowScale})`,
                                  transformOrigin: "top left",
                                }
                          }
                        >
                          <SortableContext
                            id={`row${idx + 1}`}
                            items={row.map(i => i.id)}
                            strategy={horizontalListSortingStrategy}
                          >
                            <GuideBoard id={`row${idx + 1}`}>
                              {row.length > 0 ? (
                                row.map((item, itemIndex) => (
                                  <DraggableItem
                                    key={item.id}
                                    id={item.id}
                                    zoom={zoom * rowScale}
                                    // 行首/行尾取消那侧的 -1px 负边距：
                                    // 否则它会被行容器的 overflow:hidden 裁掉 1px，
                                    // 组件背景与底板不同色时就会在边上露出底板色
                                    flushLeft={itemIndex === 0}
                                    flushRight={itemIndex === row.length - 1}
                                    selected={editingItem?.item.id === item.id}
                                    data={{
                                      type: "guide-item",
                                      rowId: `row${idx + 1}`,
                                      // 供 DragOverlay 渲染拖拽副本（不能叫 item，
                                      // 那是「从组件列表拖入」的标记字段）
                                      boardItem: item,
                                    }}
                                    onClick={e => {
                                      const rect = (
                                        e.currentTarget as HTMLElement
                                      ).getBoundingClientRect();
                                      setEditingItem({
                                        item,
                                        position: {
                                          x: rect.right,
                                          y: rect.top,
                                        },
                                        anchor: {
                                          left: rect.left,
                                          right: rect.right,
                                          top: rect.top,
                                          bottom: rect.bottom,
                                        },
                                      });
                                    }}
                                  >
                                    {/* 主题内容 memo 化：zoom 只影响外层 DraggableItem，
                                        这里 props 不变就不重建（见 BoardItemContent） */}
                                    <BoardItemContent
                                      item={item}
                                      selectedId={editingItem?.item.id}
                                    />
                                  </DraggableItem>
                                ))
                              ) : (
                                // 虚拟占位项
                                <div
                                  key={`empty-${idx}`}
                                  id={`empty-${idx}`}
                                  style={{
                                    flex: 1,
                                    minHeight: 40,
                                    opacity: 0.6,
                                    color:
                                      boardForeground ??
                                      themes[currentTheme][1].colors
                                        .defaultForeground,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    pointerEvents: "none", // 不影响拖拽
                                  }}
                                >
                                  {t("board.emptyRowHint")}
                                </div>
                              )}
                            </GuideBoard>
                          </SortableContext>
                        </div>
                      </div>
                    </div>
                    {/* 从「行布局」列表悬浮某行时的定位高亮（导出自动过滤） */}
                    {hoveredRowIdx === idx && (
                      <div
                        className="guide-item-hint"
                        style={{
                          position: "absolute",
                          inset: 0,
                          border: "2px solid rgba(59, 130, 246, 0.78)",
                          backgroundColor: "rgba(59, 130, 246, 0.08)",
                          pointerEvents: "none",
                          zIndex: 32,
                        }}
                      />
                    )}
                    {/* 行右侧操作区（Semi 原生小按钮组，绝对定位在画板外侧，导出自动过滤） */}
                    <div
                      className="operation-btn guide-item-hint row-action-pill font-sans"
                      style={{
                        position: "absolute",
                        left: "100%",
                        top: "50%",
                        transform: "translateY(-50%)",
                        marginLeft: 8 + boardBorderWidth,
                        zIndex: 24,
                      }}
                    >
                      <Popover
                        trigger="click"
                        position="right"
                        showArrow
                        content={
                          <RowStyleEditorContent
                            compact
                            rowIndex={idx}
                            rowCount={rows.length}
                            rowHeight={rowHeight}
                            padX={padX}
                            padY={padY}
                            onChange={patch => updateRowStyle(idx, patch)}
                            onApplyToAll={() =>
                              applyRowStyleToAll({
                                height: rowHeight,
                                paddingX: padX,
                                paddingY: padY,
                              })
                            }
                          />
                        }
                      >
                        <Button
                          size="small"
                          type={hasRowCustomStyle ? "primary" : "tertiary"}
                          theme={hasRowCustomStyle ? "light" : "borderless"}
                          icon={<IconSetting size="small" />}
                          className="operation-btn font-sans"
                          title={t("board.rowSettings.rowTitle", {
                            index: idx + 1,
                          })}
                          aria-label={t("board.rowSettings.rowTitle", {
                            index: idx + 1,
                          })}
                        >
                          {hasRowCustomStyle ? `${rowHeight}` : null}
                        </Button>
                      </Popover>
                      <Button
                        size="small"
                        type="tertiary"
                        theme="borderless"
                        icon={<IconPlus size="small" />}
                        className="operation-btn"
                        title={t("board.addRowBelow")}
                        aria-label={t("board.addRowBelow")}
                        onClick={() => handleAddRow(idx)}
                      />
                      {/* 只要不是只剩一行，每行（含第一行）都能删 */}
                      {rows.length > 1 && (
                        <Button
                          size="small"
                          type="danger"
                          theme="borderless"
                          icon={<IconMinus size="small" />}
                          className="operation-btn"
                          title={t("board.removeRow.title")}
                          aria-label={t("board.removeRow.title")}
                          onClick={() => handleRemoveRow(idx)}
                        />
                      )}
                    </div>
                  </div>
                  {/* 行间分隔线 / 无分隔线行距 + 单行间分隔线快捷标签 */}
                  {!isLastRow && (
                    <div style={{ position: "relative", width: "100%" }}>
                      {hasGapDivider ? (
                        <LineEnd
                          currentTheme={currentTheme}
                          thickness={effectiveDividerThickness}
                          insetX={effectiveDividerInsetX}
                          gap={effectiveGapWithDivider}
                          color={effectiveDividerColor}
                        />
                      ) : effectiveGapWithoutDivider > 0 ? (
                        <span
                          className="block w-full shrink-0"
                          style={{ height: effectiveGapWithoutDivider }}
                        />
                      ) : null}
                      {/* 悬浮该接缝开关（或在右侧「行布局」悬浮该缝）时展示整行预览参考线 */}
                      {hoveredGapIdx === idx && (
                        <span
                          className="guide-item-hint"
                          style={{
                            position: "absolute",
                            left: effectiveDividerInsetX,
                            right: effectiveDividerInsetX,
                            top: "50%",
                            transform: "translateY(-50%)",
                            height: 0,
                            borderTop: hasGapDivider
                              ? "2px solid rgba(59, 130, 246, 0.9)"
                              : "2px dashed rgba(59, 130, 246, 0.85)",
                            pointerEvents: "none",
                            zIndex: 33,
                          }}
                        />
                      )}
                      <button
                        type="button"
                        className="operation-btn guide-item-hint row-seam-toggle font-sans"
                        data-active={hasGapDivider ? "true" : "false"}
                        title={t("board.toggleRowDivider")}
                        aria-label={t("board.toggleRowDivider")}
                        onClick={() => toggleGapDivider(idx)}
                        onMouseEnter={() => setHoveredGapIdx(idx)}
                        onMouseLeave={() =>
                          setHoveredGapIdx(prev => (prev === idx ? null : prev))
                        }
                        style={{
                          position: "absolute",
                          left: "100%",
                          top: "50%",
                          transform: "translateY(-50%)",
                          marginLeft: 8 + boardBorderWidth,
                        }}
                      >
                        <span className="row-seam-toggle-line" />
                        <span>{t("board.dividerChip")}</span>
                      </button>
                    </div>
                  )}
                </div>
              </React.Fragment>
            );
          })}
        </div>
        {/* 底部悬浮快捷条 & 右侧「牌面与行设置」检查器：挂载到画布视口容器，恒定 1:1 像素不随缩放变形 */}
        {overlayHost &&
          createPortal(
            <>
              <BoardBottomDock
                boardWidth={boardWidth}
                onBoardWidthChange={setBoardWidth}
                inspectorOpen={stylePanelOpen}
                onToggleInspector={() => setStylePanelOpen(v => !v)}
                hasCustomStyles={
                  hasBoardStyleOverrides ||
                  rowStyles.some(
                    s =>
                      (s?.height !== undefined &&
                        s.height !== DEFAULT_ROW_HEIGHT) ||
                      (s?.paddingX ?? 0) > 0 ||
                      (s?.paddingY ?? 0) > 0
                  )
                }
              />
              <BoardInspectorDrawer
                open={stylePanelOpen}
                activeTab={inspectorTab}
                onTabChange={setInspectorTab}
                onClose={() => {
                  setStylePanelOpen(false);
                  setHoveredRowIdx(null);
                  setHoveredGapIdx(null);
                }}
                currentTheme={currentTheme}
                isCompact={isCompact}
                boardBackground={boardBackground}
                boardForeground={boardForeground}
                rowCount={rows.length}
                rowStyles={rowStyles}
                rowDividers={rowDividers}
                showDividers={showDividers}
                onUpdateRowStyle={updateRowStyle}
                onApplyRowStyleToAll={applyRowStyleToAll}
                onResetAllRowStyles={resetAllRowStyles}
                onToggleGapDivider={toggleGapDivider}
                onAddRow={handleAddRow}
                onRemoveRow={handleRemoveRow}
                onHoverRow={setHoveredRowIdx}
                onHoverGap={setHoveredGapIdx}
                themeDefaults={themeDivDefaults}
                effectiveGapWithDivider={effectiveGapWithDivider}
                effectiveGapWithoutDivider={effectiveGapWithoutDivider}
                effectiveDividerThickness={effectiveDividerThickness}
                effectiveDividerInsetX={effectiveDividerInsetX}
                effectiveDividerColor={effectiveDividerColor}
                dividerColor={dividerColor}
                boardRadius={boardRadius}
                boardBorderWidth={boardBorderWidth}
                boardBorderColor={boardBorderColor}
                effectiveBoardBorderColor={effectiveBoardBorderColor}
                hasBoardStyleOverrides={hasBoardStyleOverrides}
                onChangeGapWithDivider={setRowGapWithDivider}
                onChangeGapWithoutDivider={setRowGapWithoutDivider}
                onChangeDividerThickness={setDividerThickness}
                onChangeDividerInsetX={setDividerInsetX}
                onChangeDividerColor={setDividerColor}
                onChangeBoardRadius={setBoardRadius}
                onChangeBoardBorderWidth={setBoardBorderWidth}
                onChangeBoardBorderColor={setBoardBorderColor}
                onResetBoardStyles={resetBoardStyles}
              />
            </>,
            overlayHost
          )}
        {/* 编辑悬浮框 */}
        {editingItem &&
          createPortal(
            <div
              className="editing-popup bg-white dark:bg-[#232429]"
              onClick={e => e.stopPropagation()}
              ref={el => {
                //@ts-ignore
                popupRef.current = el;
              }}
              tabIndex={-1}
              style={{
                position: "fixed",
                left: editingItem.position.x,
                top: editingItem.position.y,
                zIndex: 114,
                padding: "16px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                borderRadius: "16px",
                width: 250,
                // 弹窗内容可能比视口还高（如站点编号的卡片列表），
                // 翻转/贴边都救不了「本身放不下」的情况：封顶后内部滚动。
                // 用 dvh 跟随移动端地址栏收放（与项目其它地方一致）。
                maxHeight: "calc(100dvh - 32px)",
                overflowY: "auto",
                fontFamily: themes[currentTheme][1].fontFamily,
              }}
            >
              <Typography.Title heading={6}>
                {t("editor.title")}
              </Typography.Title>
              {(() => {
                // 从主题组件注册表中获取组件
                const ComponentClass = themes[currentTheme][1].components.find(
                  item => item.displayName === editingItem.item.type
                )?.component;
                if (!(ComponentClass as any).getEditorConfig) return null;

                // 每次渲染时重新生成配置，以确保使用最新的props值
                const config = (ComponentClass as any).getEditorConfig(t);

                return (
                  // 把当前组件的 props 下发给表单，供预览类元素跟随实时配色
                  <EditingPropsContext.Provider
                    value={editingItem.item.props || {}}
                  >
                    {config.forms
                      .filter(
                        (form: PropForm) =>
                          !form.visible || form.visible(editingItem.item.props || {})
                      )
                      .map((form: PropForm, index: number) => (
                      <div key={index} className="flex flex-col gap-1">
                        <Typography.Text
                          type="tertiary"
                          size="small"
                          className="mt-1.25"
                        >
                          {t(form.label)}
                        </Typography.Text>
                        {React.cloneElement(form.element as any, {
                          checked: editingItem.item.props[form.key],
                          value: (() => {
                            const v = editingItem.item.props[form.key];
                            if (v != null) return v;
                            // 配色属性留空 = 跟随主题默认：
                            // 传 null 让取色器显示「留空」占位而不是误显示白色，
                            // 色块由 fallbackColor 显示实际生效的主题默认色
                            if (
                              form.key === "foreground" ||
                              form.key === "background"
                            ) {
                              return null;
                            }
                            return v;
                          })(),
                          ...(form.element.type === CustomColorPicker
                            ? {
                                // 背景色不列「xx前景色」常量，前景色不列「xx背景色」
                                excludeKeys: excludeColorKeysFor(
                                  themes[currentTheme][1].colors.colors,
                                  form.key
                                ),
                                fallbackColor:
                                  form.key === "foreground"
                                    ? themes[currentTheme][1].colors
                                        .defaultForeground
                                    : themes[currentTheme][1].colors
                                        .defaultBackground,
                                placeholder: t("editor.followTheme"),
                              }
                            : {}),
                          onChange: (value: any) => {
                            const patch =
                              form.batch && value && typeof value === "object"
                                ? (value as Record<string, any>)
                                : { [form.key]: value };
                            setEditingItem({
                              ...editingItem,
                              item: {
                                ...editingItem.item,
                                props: {
                                  ...editingItem.item.props,
                                  ...patch,
                                },
                              },
                            });
                            setRows(prev =>
                              mapChildrenDeep(
                                prev,
                                editingItem.item.id,
                                it =>
                                  rebuildItemElement({
                                    ...it,
                                    props: {
                                      ...it.props,
                                      ...patch,
                                    },
                                  })
                              )
                            );
                            // 触发配置变化通知（包含撤销历史保存）
                            if (onConfigChange && !isRestoring) {
                              setTimeout(() => onConfigChange(), 50);
                            }
                          },
                        })}
                      </div>
                    ))}
                    {/* 添加删除按钮 */}
                    <div className="mt-4 pt-4 border-t border-solid border-gray-200 dark:border-[#2e2e35]">
                      <Button
                        type="danger"
                        theme="outline"
                        onClick={() => {
                          setRows(prev =>
                            removeItemDeep(prev, editingItem.item.id)
                          );
                          // 关闭编辑框
                          setEditingItem(null);
                          // 触发配置变化通知（包含撤销历史保存）
                          if (onConfigChange && !isRestoring) {
                            // 删除操作立即保存状态，避免被后续操作覆盖
                            onConfigChange(true);
                          }
                        }}
                        block
                      >
                        {t("editor.delete")}
                      </Button>
                    </div>
                  </EditingPropsContext.Provider>
                );
              })()}
            </div>,
            document.body
          )}
      </div>
    );
  }
));

export default GuideBoardCols;
