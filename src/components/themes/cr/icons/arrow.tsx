/**
 * 中国铁路方向符号（箭头）几何 —— **参数化 path，勿手改坐标**。
 *
 * 唯一来源：中国国家铁路集团《铁路客运车站标识系统暂行技术条件》§4.3「方向符号」，
 * 标准 p18 图例（`docs/cr/raw/std/imgs/im-018-019.png`，138×138 位图 / ~220dpi，
 * 角标框内箭头本体 bbox **60 × 96**）。逐行扫描 + 亚像素拟合 + 网格优化得到下面的常量。
 *
 * ## 造型（与所有地铁主题都不同，务必看清）
 *
 * **不是**深圳/重庆的「人字臂 + 矩形杆」，也**不是**上海的 V 形人字臂。
 * 中国铁路箭头是「**实心三角头 + 内凹燕尾肩 + 独立矩形杆**」，杆与肩之间留一道**真实的缝**。
 *
 * 以「向下行进」为例，逐行轮廓（列 = x，60 宽）：
 * ```
 * y=0      尖端（实测宽 2：x 29–30；真尖拟合在 y=-1）
 * y=1..32  实心三角，两侧以 tan=0.909（半角 42.27°）线性展开
 * y=33     头底边，已满宽 60
 * y=34     肩与杆的「缝顶」（1px 横边）
 * y=35..55 两侧燕尾肩：外缘竖直（x=0 / x=59），内缘斜向收到肩尖；
 *          中间 x 21–38 是杆；x 19–20 与 39–40 是**缝**（灰度 254–255 纯白，非抗锯齿）
 * y=56..95 只有杆（宽 18）
 * ```
 *
 * ## 拟合验证
 *
 * 把下面的 path 渲染成 60×96 位图，与标准图例逐行比对：**IoU = 0.9841**，
 * 墨迹面积差 < 1%；y=40 / 45 / 50 三行的三个 run
 * （`[0..14][21..38][45..59]` / `[0..9][21..38][50..59]` / `[0..5][21..38][54..59]`）
 * **逐像素完全一致**。参数对 `APEX_Y`（−1.5…−0.75）与 `HEAD_BASE_Y`（33…33.5）不敏感
 * （IoU 波动 < 0.002），说明拟合稳定、不是过拟合。
 *
 * ## 归一化比例（÷ 箭头高 H=96）
 *
 * | 量 | px | ÷H |
 * |---|---|---|
 * | 总高 H | 96 | 1.000 |
 * | 头宽 W | 60 | 0.625 |
 * | 头底边 y | 33 | 0.344 |
 * | 肩尖 y | 56 | 0.583 |
 * | 杆宽 | 18 | 0.1875 |
 * | 杆与肩的缝 | 2 | 0.0208 |
 *
 * ## 斜向箭头
 *
 * 标准 p18 的斜向图例 bbox 是 74×74 ≈ 0.77 × 直向的 96 —— 这**不是**「斜向箭头更小」，
 * 而是**同一个 60×96 箭头绕中心转 45° 后的外接框**。所以斜向与直向共用同一套几何、
 * 同一 `size` 语义（= 沿轴向的高度），只是 CSS `rotate(45°)`。
 * 旋转后外接 ≈ size × 74/96 ≈ 0.77 × size，**不会超出 64px 行高**（默认 40 → 30.8）。
 */
export type ArrowDirection =
  | "up"
  | "down"
  | "left"
  | "right"
  | "up-left"
  | "up-right"
  | "down-left"
  | "down-right";

/**
 * 基础方向画 **up**（尖端在上：`APEX_Y = -1` 在 viewBox 顶边之上，杆尾 `STEM_END_Y = 96` 在底边）。
 * 其余方向绕 viewBox 中心 (30, 48) 旋转；CSS `rotate` 为顺时针（y 轴向下），
 * 所以「向上」顺时针 45° = 右上、90° = 右、135° = 右下、180° = 下、225° = 左下、270° = 左、315° = 左上。
 *
 * ⚠️ 方向表已用标准 p18 的 8 张图例逐一比对验证（渲染本 path 的 8 个方向，与
 * `im-018-018..025.png` 求 IoU，最佳匹配即该图例的真实方位），**改这张表前请重跑那个脚本**。
 */
const BASE_ROTATION: Record<ArrowDirection, number> = {
  up: 0,
  "up-right": 45,
  right: 90,
  "down-right": 135,
  down: 180,
  "down-left": 225,
  left: 270,
  "up-left": 315,
};

// viewBox 用实测像素坐标（60 × 96），不做二次归一化，避免精度损失
/** 总高 */
const H = 96;
/** 头宽 */
const W = 60;
/** 轴线 x */
const CX = W / 2;
/**
 * 尖端 y。位图里尖端被 220dpi 栅格化抹平成 2px 宽，拟合得真尖在 y = −1
 * （斜率 30/34 = 0.882 vs 实测 0.909，差 3%）。
 */
const APEX_Y = -1;
/** 头底边 y（此处已满宽） */
const HEAD_BASE_Y = 33;
/** 肩尖 y（燕尾尖；实测 y=55 含 1px 尖，取 56 覆盖） */
const SHOULDER_TIP_Y = 56;
/** 左肩内缘 x（在 y = HEAD_BASE_Y + 1 处） */
const SHOULDER_IN_L = 19;
/** 右肩内缘 x */
const SHOULDER_IN_R = 39;
/** 杆左缘（杆宽 18 = 0.1875 H） */
const STEM_X0 = 21;
/** 杆右缘 */
const STEM_X1 = 38;
/** 杆尾端 y */
const STEM_END_Y = H;
/** 缝顶所在的 y（肩与杆之间那 1px 横边） */
const SEAM_Y = HEAD_BASE_Y + 1;

/**
 * 单 path：头 + 平台 + 双肩 + 杆连成一片。
 *
 * ⚠️ **刻意做成一个 path**（不是头/肩/杆三个 path 拼）：两个近切边的抗锯齿会在交界处
 * 留一道细缝（广州主题踩过，AGENTS §13.3）。
 *
 * 缝怎么形成：杆只占 x ∈ [21, 38]，左肩只占 [0, 19]，右肩只占 [39, 60]；
 * 在 y > 34 的区域里 x ∈ (19, 21) 与 (38, 39) 是**空的** —— 正是实测形态。
 * 缝在 y=34 处被 `L 39 34 → L 38 34` 与 `L 21 34 → L 19 34` 两段 1px 横边封顶。
 */
const PATH = [
  `M ${CX} ${APEX_Y}`,
  `L ${W} ${HEAD_BASE_Y}`,
  `L ${W} ${SHOULDER_TIP_Y}`,
  `L ${SHOULDER_IN_R} ${SEAM_Y}`,
  `L ${STEM_X1} ${SEAM_Y}`,
  `L ${STEM_X1} ${STEM_END_Y}`,
  `L ${STEM_X0} ${STEM_END_Y}`,
  `L ${STEM_X0} ${SEAM_Y}`,
  `L ${SHOULDER_IN_L} ${SEAM_Y}`,
  `L 0 ${SHOULDER_TIP_Y}`,
  `L 0 ${HEAD_BASE_Y}`,
  "Z",
].join(" ");

export default function ArrowIcon({ type }: { type: ArrowDirection }) {
  const rotation = BASE_ROTATION[type] ?? 0;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${W} ${H}`}
      // 尺寸走内联样式（Tailwind preflight 的 height:auto 会盖掉 height 属性）
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        transform: `rotate(${rotation}deg)`,
      }}
      aria-hidden
    >
      <path d={PATH} fill="currentColor" />
    </svg>
  );
}
