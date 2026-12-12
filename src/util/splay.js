/**
 * Exploded-view ("splay") maths. Pure helpers shared by the anatomy meshes and
 * the blood circuits so veins stay attached to the organs as they separate.
 *
 * No imports, no three.js: everything works on plain [x, y, z] arrays.
 */

export const SPLAY_CENTER = [0, 1.15, 0];

/**
 * Splay camera distance. The exploded organs are about as wide as they are
 * tall, so portrait screens need to pull back farther to keep the outer
 * organs (gallbladder, spleen, intestines) in frame.
 */
export function splayDistanceFor(
  aspect,
  { fov = 38, fitWidth = 1.25, fitHeight = 1.35, min = 3.05 } = {},
) {
  const halfFov = Math.tan((fov * Math.PI) / 360);
  const widthDistance = fitWidth / (2 * halfFov * Math.max(aspect, 1e-3));
  const heightDistance = fitHeight / (2 * halfFov);
  return Math.max(min, widthDistance, heightDistance);
}

const clamp01 = (value) => Math.min(1, Math.max(0, value));

const smooth = (edge0, edge1, value) => {
  const span = Math.max(1e-6, edge1 - edge0);
  const t = clamp01((value - edge0) / span);
  return t * t * (3 - 2 * t);
};

/**
 * Offset applied to an organ centre at full splay. Authored absolute
 * `splayPosition` coordinates are preferred; legacy relative `splay` offsets
 * still work, and anything new gets a radial fallback so it still separates.
 */
export function splayOffset(def = {}) {
  if (Array.isArray(def.splayPosition) && Array.isArray(def.position)) {
    return [
      def.splayPosition[0] - def.position[0],
      def.splayPosition[1] - def.position[1],
      def.splayPosition[2] - def.position[2],
    ];
  }
  if (Array.isArray(def.splay)) return [...def.splay];
  const base = Array.isArray(def.position) ? def.position : SPLAY_CENTER;
  const dx = base[0] - SPLAY_CENTER[0];
  const dz = base[2] - SPLAY_CENTER[2];
  const spread = Math.hypot(dx, dz);
  if (spread < 1e-4) return [0, 0, 0.18];
  return [(dx / spread) * 0.2, 0, (dz / spread) * 0.2 + 0.06];
}

export function buildSplayMap(defs = []) {
  const map = new Map();
  for (const def of defs) map.set(def.id, splayOffset(def));
  return map;
}

export function splayedPosition(position, offset, amount) {
  const t = clamp01(amount);
  return [
    position[0] + offset[0] * t,
    position[1] + offset[1] * t,
    position[2] + offset[2] * t,
  ];
}

/**
 * How strongly a point along a closed heart→organ→heart loop follows the
 * organ instead of the heart. 0 at both heart endpoints, 1 across the organ
 * plateau. `swap` is the loop t where the capillary transition happens.
 */
export function loopWeight(t, swap = 0.52) {
  const u = clamp01(t);
  const riseStart = Math.max(0.01, swap - 0.42);
  const riseEnd = Math.max(riseStart + 0.04, swap - 0.2);
  const fallStart = Math.min(0.96, swap + 0.2);
  const fallEnd = Math.max(fallStart + 0.03, Math.min(1, swap + 0.42));
  return smooth(riseStart, riseEnd, u) * (1 - smooth(fallStart, fallEnd, u));
}

/** Blends a loop control point between the heart's and organ's splay offsets. */
export function splayPoint(point, heartOffset, organOffset, weight) {
  const w = clamp01(weight);
  const inverse = 1 - w;
  return [
    point[0] + heartOffset[0] * inverse + organOffset[0] * w,
    point[1] + heartOffset[1] * inverse + organOffset[1] * w,
    point[2] + heartOffset[2] * inverse + organOffset[2] * w,
  ];
}
