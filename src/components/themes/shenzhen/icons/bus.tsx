/**
 * 「巴士」图符 —— **实拍复刻，不是 GB/T 10001.1 图记**。
 *
 * 来源：荔湾门 A 口公交接驳板实拍 docs/shenzhen/raw/ref/exit-liyumen-A.jpg
 * （绿面板 + 白色圆角方框 + 白色巴士）。GB/T 10001.1-2012 的 116 个图记里没有巴士，
 * 按「不是 GB 就复刻」的口径从实拍量出来，**坐标是量出来的，不要手改**。
 *
 * 归一化到「图形宽 = 100」（实拍图形墨迹 187 × 85.5 px → 高 = 46.3）：
 *
 * | 量 | 值 | 出处 |
 * |---|---|---|
 * | 车身 | x 0..100，y 0..39.6；上方两角 r = 4.0，下方直角 | 逐像素游程 |
 * | 车窗 ×4 | y 5.35..17.65（高 12.3），左缘 4.6 / 28.45 / 52.3 / 76.15，宽 19.25 | 最后一格右缘 95.4 = 100 − 4.6 |
 * | 车轮 ×2 | 圆心 (16.3, 39.04) / (83.7, 39.04)，r = 7.33，实心（无轮毂孔） | 实拍无孔 |
 * | 车轮挖空环 | r = 9.63，从车身挖掉 → 车轮与车身之间的一圈暗缝 | 亮环外缘 9.63 |
 */

/** 车身：宽 100，高 39.6，上两角圆角 4.0，下两角直角 */
const BODY_W = 100;
const BODY_H = 39.6;
const CORNER_R = 4.0;

/** 车窗：4 个，等宽，从车身挖空 */
const WIN_TOP = 5.35;
const WIN_BOTTOM = 17.65;
const WIN_W = 19.25;
const WIN_XS = [4.6, 28.45, 52.3, 76.15];

/** 车轮：实心圆盘 + 一圈挖空环 */
const WHEEL_Y = 39.04;
const WHEEL_R = 7.33;
const RING_R = 9.63;

/** 圆 → 两条 arc 的 path 子路径（evenodd 下即挖空） */
const circlePath = (cx: number, cy: number, r: number) =>
  `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${r * 2} 0 a ${r} ${r} 0 1 0 ${-r * 2} 0 Z`;

/** 车身外形（圆角方框，用作裁切，防止挖空环在车身外被 evenodd 填成白弧） */
const BODY_SILHOUETTE = `M ${CORNER_R} 0 H ${BODY_W - CORNER_R} A ${CORNER_R} ${CORNER_R} 0 0 1 ${BODY_W} ${CORNER_R} V ${BODY_H} H 0 V ${CORNER_R} A ${CORNER_R} ${CORNER_R} 0 0 1 ${CORNER_R} 0 Z`;

/** 车身外形 + 4 车窗 + 2 挖空环（靠 evenodd 挖空） */
const BODY_PATH = [
  BODY_SILHOUETTE,
  ...WIN_XS.map(
    x => `M ${x} ${WIN_TOP} H ${x + WIN_W} V ${WIN_BOTTOM} H ${x} Z`,
  ),
  circlePath(16.3, WHEEL_Y, RING_R),
  circlePath(83.7, WHEEL_Y, RING_R),
].join(" ");

/** 裁切用 id（同字形各实例共用同一几何，取文档里第一个即可） */
const BODY_CLIP_ID = "sz-bus-body-clip";

export interface BusGlyphProps {
  color?: string;
}

function BusGlyph({ color = "currentColor" }: BusGlyphProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${BODY_W} 46.3`}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      style={{ display: "block", color }}
      aria-hidden
    >
      <defs>
        <clipPath id={BODY_CLIP_ID}>
          <path d={BODY_SILHOUETTE} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${BODY_CLIP_ID})`}>
        <path fill="currentColor" fillRule="evenodd" d={BODY_PATH} />
      </g>
      <circle cx="16.3" cy={WHEEL_Y} r={WHEEL_R} fill="currentColor" />
      <circle cx="83.7" cy={WHEEL_Y} r={WHEEL_R} fill="currentColor" />
    </svg>
  );
}

export { BusGlyph };
export default BusGlyph;
