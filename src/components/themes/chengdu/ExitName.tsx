import { useRef, useState, useEffect } from "react";
import colors from "./define/colors";
import type { EditorConfig } from "../../../interfaces/editor";
import { Input, Select } from "@douyinfe/semi-ui";
import CustomColorPicker from "../../CustomColorPicker";
import { normalizeSvgLine } from "../../../utils/svgText";

export interface ExitNameProps {
  line1chinese: string;
  line1english: string;
  line2chinese: string;
  line2english: string;
  align?: "left" | "center" | "right";
  foreground?: string;
  background?: string;
}
export const exitNameDefaultProps: ExitNameProps = {
  align: "left",
  line1chinese: "武陵区息壤项目办公室",
  line1english: "Wuling District Xinrang-Project Office",
  line2chinese: "宏山科学院材料研究所",
  line2english: "Institute of Materials Science, Hongshan Academy",
  foreground: colors.exitforeground,
  background: colors.transparent,
};

export const exitNameEditorConfig = (
  t: (key: string) => string
): EditorConfig => ({
  forms: [
    {
      key: "line1chinese",
      label: "themes.chengdu.components.ExitName.props.line1chinese",
      element: <Input />,
    },
    {
      key: "line1english",
      label: "themes.chengdu.components.ExitName.props.line1english",
      element: <Input />,
    },
    {
      key: "line2chinese",
      label: "themes.chengdu.components.ExitName.props.line2chinese",
      element: <Input />,
    },
    {
      key: "line2english",
      label: "themes.chengdu.components.ExitName.props.line2english",
      element: <Input />,
    },
    {
      key: "align",
      label: "themes.chengdu.components.ExitName.props.align.displayName",
      element: (
        <Select>
          <Select.Option value="left">
            {t("themes.chengdu.components.ExitName.props.align.left")}
          </Select.Option>
          <Select.Option value="center">
            {t("themes.chengdu.components.ExitName.props.align.center")}
          </Select.Option>
          <Select.Option value="right">
            {t("themes.chengdu.components.ExitName.props.align.right")}
          </Select.Option>
        </Select>
      ),
    },
    {
      key: "foreground",
      label: "themes.chengdu.components.ExitName.props.foreground",
      element: <CustomColorPicker currentTheme={1} />,
    },
    {
      key: "background",
      label: "themes.chengdu.components.ExitName.props.background",
      element: <CustomColorPicker currentTheme={1} />,
    },
  ],
});

export default function ExitName({
  line1chinese = exitNameDefaultProps.line1chinese,
  line1english = exitNameDefaultProps.line1english,
  line2chinese = exitNameDefaultProps.line2chinese,
  line2english = exitNameDefaultProps.line2english,
  align = exitNameDefaultProps.align,
  foreground = exitNameDefaultProps.foreground,
  background = exitNameDefaultProps.background,
}: ExitNameProps) {
  const exitNameGroupRef = useRef<SVGGElement>(null);
  const [svgWidth, setSvgWidth] = useState(0);
  // 只把制表/换行换成空格（首尾、中间的空格全部保留），渲染侧配 xmlSpace="preserve"
  // 量宽和渲染必须用同一个串，否则空格数对不上（多空格被折叠/被丢掉的老毛病）
  const l1zh = normalizeSvgLine(line1chinese);
  const l1en = normalizeSvgLine(line1english);
  const l2zh = normalizeSvgLine(line2chinese);
  const l2en = normalizeSvgLine(line2english);

  useEffect(() => {
    let mounted = true;

    const measure = () => {
      if (!mounted || !exitNameGroupRef.current) return;
      const bbox = exitNameGroupRef.current.getBBox();
      // 只在真的变了才 set，避免 ResizeObserver / 定时器反复触发多余渲染
      setSvgWidth(prev => (Math.abs(prev - bbox.width) < 0.4 ? prev : bbox.width));
    };

    // 先量一次（此时可能还是回退字体），字体就绪后再量、字体后续加载完再量。
    // 只 await 一次 fonts.ready 的老写法有个坑：中文字体是 fonts.loli.net 的远程字体，
    // 若它在这之后才真正加载完，量到的就一直是回退字体的宽度 —— 盒子比文字宽一截，
    // 放在双行容器里就表现为「右边空一块、没贴紧」（用户反馈过）。
    measure();
    const fonts = document.fonts;
    const onLoadingDone = () => measure();
    fonts?.addEventListener?.("loadingdone", onLoadingDone);
    fonts?.ready.then(measure).catch(() => {});
    const timers = [60, 240, 800].map(ms => window.setTimeout(measure, ms));

    return () => {
      mounted = false;
      fonts?.removeEventListener?.("loadingdone", onLoadingDone);
      timers.forEach(t => {
        window.clearTimeout(t);
      });
    };
  }, [l1zh, l1en, l2zh, l2en]);

  // 对齐时的起始 x 坐标
  let groupX = 0;
  if (align === "center") groupX = svgWidth / 2;
  if (align === "right") groupX = svgWidth;

  return (
    <div style={{ backgroundColor: background }}>
      <div className="h-16 ml-1.25 mr-1.25" style={{ width: svgWidth }}>
        <svg className="h-full" width={svgWidth} height={64}>
          <g
            ref={exitNameGroupRef}
            transform={`translate(${groupX}, 0)`}
            textAnchor={
              align === "center"
                ? "middle"
                : align === "right"
                  ? "end"
                  : "start"
            }
          >
            <text x={0} y={20} fontSize={14} fill={foreground} xmlSpace="preserve">
              {l1zh}
            </text>
            <text x={0} y={29} fontSize={7} fill={foreground} xmlSpace="preserve">
              {l1en}
            </text>
            <text x={0} y={47} fontSize={14} fill={foreground} xmlSpace="preserve">
              {l2zh}
            </text>
            <text x={0} y={56} fontSize={7} fill={foreground} xmlSpace="preserve">
              {l2en}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

// 添加静态方法
ExitName.getEditorConfig = (t: (key: string) => string) =>
  exitNameEditorConfig(t);
