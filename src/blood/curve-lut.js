import * as THREE from 'three';
import { theme } from '../theme.js';

const RED = new THREE.Color(theme.blood.oxygenated);
const BLUE = new THREE.Color(theme.blood.deoxygenated);
const TRANSITION = new THREE.Color(theme.blood.transition);

/**
 * Colour stops along a loop. Blood leaves the heart oxygenated (red) on the
 * systemic side and returns deoxygenated (blue); pulmonary loops are inverted.
 * The last stop jumps back inside the heart, where the seam is hidden.
 */
export function buildStops(kind, swap = 0.52) {
  const outbound = kind === 'pulmonary' ? BLUE : RED;
  const inbound = kind === 'pulmonary' ? RED : BLUE;
  return [
    { t: 0, color: outbound.clone() },
    { t: Math.max(0.05, swap - 0.08), color: outbound.clone() },
    { t: swap, color: TRANSITION.clone() },
    { t: Math.min(0.9, swap + 0.2), color: inbound.clone() },
    { t: 0.985, color: inbound.clone() },
    { t: 1, color: outbound.clone() },
  ];
}

export function sampleStops(stops, t, target) {
  const clamped = Math.min(1, Math.max(0, t));
  let index = 0;
  while (index < stops.length - 2 && clamped > stops[index + 1].t) index += 1;
  const a = stops[index];
  const b = stops[index + 1];
  const span = Math.max(1e-5, b.t - a.t);
  const f = Math.min(1, Math.max(0, (clamped - a.t) / span));
  target.copy(a.color).lerp(b.color, f);
  return target;
}

function makeTexture(data, width) {
  // Half-float is texture-filterable in WebGL2. RGBA32F would need
  // OES_texture_float_linear, which some mobile GPUs do not expose.
  const texture = new THREE.DataTexture(
    data,
    width,
    1,
    THREE.RGBAFormat,
    THREE.HalfFloatType,
  );
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Samples a curve into two 1D float textures: world position and colour.
 * The last texel repeats the first so linear filtering wraps cleanly.
 * When `splayedCurve` is supplied, its positions are baked into a second
 * texture so the shader can cross-fade to the exploded layout.
 */
export function bakeCurve(curve, stops, samples = 384, splayedCurve = null) {
  const width = samples + 1;
  const positions = new Uint16Array(width * 4);
  const splayedPositions = splayedCurve ? new Uint16Array(width * 4) : null;
  const colors = new Uint16Array(width * 4);
  const point = new THREE.Vector3();
  const color = new THREE.Color();
  const half = THREE.DataUtils.toHalfFloat;

  for (let i = 0; i < width; i += 1) {
    const t = (i % samples) / samples;
    curve.getPointAt(t, point);
    positions[i * 4] = half(point.x);
    positions[i * 4 + 1] = half(point.y);
    positions[i * 4 + 2] = half(point.z);
    positions[i * 4 + 3] = half(1);

    if (splayedCurve) {
      splayedCurve.getPointAt(t, point);
      splayedPositions[i * 4] = half(point.x);
      splayedPositions[i * 4 + 1] = half(point.y);
      splayedPositions[i * 4 + 2] = half(point.z);
      splayedPositions[i * 4 + 3] = half(1);
    }

    sampleStops(stops, t, color);
    colors[i * 4] = half(color.r);
    colors[i * 4 + 1] = half(color.g);
    colors[i * 4 + 2] = half(color.b);
    colors[i * 4 + 3] = half(1);
  }

  return {
    positionTexture: makeTexture(positions, width),
    splayedTexture: splayedPositions ? makeTexture(splayedPositions, width) : null,
    colorTexture: makeTexture(colors, width),
    width,
  };
}
