/**
 * 深圳箭头几何（方案 §3.3，**参数化 path，勿手改坐标**）。
 *
 * 归一化到「高 = 1」，基础方向为右（尖端 (L, 0.5)），其余方向绕中心旋转：
 *
 * | 量 | 值 | 出处 |
 * |---|---|---|
 * | 总长 L | 1.00（方形 viewBox） | 实测右箭头 99×105（L/H = 0.943）、左箭头 113×112（1.009），取 1.0 |
 * | 线宽 w（等线宽） | 0.14 | 实测杆厚 15px / H 105 = 0.143；臂的垂直于臂厚度 21/√2 = 14.8px ≈ 杆宽 |
 * | 臂的垂直厚度 v | w√2 = 0.198 | 实测逐列竖向游程 21px / 105 = 0.200 |
 * | 人字臂角 | 45° | 实测外缘斜率 52/50 ≈ 1.04 |
 * | 臂外角点距尖端 e | 0.48 H | 实测 50px：= 0.505 L = **0.476 H**。⚠️ 别按 L 口径改成 0.50 —— 本实现 L = H，方形 viewBox 下 E = 48 就是 0.48 H |
 * | 臂端切法 | 垂直于臂平切（切面长 = w） | 实测切面 (1291,177) → (1280.5,187.5)，长 ≈ 14 |
 * | 杆范围 | x ∈ [0, L − v]，y ∈ [0.5 − w/2, 0.5 + w/2] | 实测凹点距尖端 20.6px / 105 = 0.196（= v），杆从尾端伸到凹点 |
 *
 * 顶点（右向）：尖端 A = (L, 0.5)；上臂外角点 B = (L − e, 0.5 − e)；
 * 臂端切面垂直于臂 → 内角点 C = B + w·(−1, 1)/√2；内缘沿 45° 回到轴线凹点 N = (L − v, 0.5)
 * （与「杆伸到距尖端 v」交叉校验一致）。下臂为 y = 0.5 镜像。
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

/** 基础方向为右；CSS rotate 为顺时针 */
const BASE_ROTATION: Record<ArrowDirection, number> = {
  right: 0,
  "down-right": 45,
  down: 90,
  "down-left": 135,
  left: 180,
  "up-left": 225,
  up: 270,
  "up-right": 315,
};

// viewBox 用 100 单位（高 = 100），避免 1 单位坐标系下的精度问题
const L = 100;
/** 等线宽 0.14 H */
const W = 14;
/** 臂外角点距尖端 0.48 L（轴向距离） */
const E = 48;
const HALF_W = W / Math.SQRT2;
/** 臂的垂直厚度 v = w√2 */
const V = W * Math.SQRT2;

const TIP_X = L;
const TIP_Y = L / 2;
const OUTER_X = L - E;
const OUTER_Y = E;
const INNER_X = OUTER_X - HALF_W;
const INNER_Y = OUTER_Y - HALF_W;
const NOTCH_X = L - V;
const STEM_TOP = L / 2 - W / 2;
const STEM_BOTTOM = L / 2 + W / 2;

export default function ArrowIcon({ type }: { type: ArrowDirection }) {
  const rotation = BASE_ROTATION[type] ?? 0;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${L} ${L}`}
      // 尺寸走内联样式（Tailwind preflight 的 height:auto 会盖掉 height 属性）
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        transform: `rotate(${rotation}deg)`,
      }}
    >
      {/* 上臂：尖端 → 外角点 → 臂端切面 → 内缘凹点 */}
      <path
        d={`M${TIP_X} ${TIP_Y}L${OUTER_X} ${TIP_Y - OUTER_Y}L${INNER_X} ${TIP_Y - INNER_Y}L${NOTCH_X} ${TIP_Y}z`}
        fill="currentColor"
      />
      {/* 下臂：关于 y = 0.5 镜像 */}
      <path
        d={`M${TIP_X} ${TIP_Y}L${OUTER_X} ${TIP_Y + OUTER_Y}L${INNER_X} ${TIP_Y + INNER_Y}L${NOTCH_X} ${TIP_Y}z`}
        fill="currentColor"
      />
      {/* 杆：从尾端伸到人字臂内缘交点（距尖端 v） */}
      <path
        d={`M0 ${STEM_TOP}L${NOTCH_X} ${STEM_TOP}L${NOTCH_X} ${STEM_BOTTOM}L0 ${STEM_BOTTOM}z`}
        fill="currentColor"
      />
    </svg>
  );
}
