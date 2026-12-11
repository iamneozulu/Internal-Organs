import * as THREE from 'three';
import { damp } from '../util/math.js';

/** Multiplicative tints so textures and flat fills both respond to state. */
const TINTS = {
  none: new THREE.Color(1, 1, 1),
  mild: new THREE.Color(1, 0.93, 0.8),
  moderate: new THREE.Color(1, 0.81, 0.48),
  severe: new THREE.Color(1, 0.57, 0.32),
  critical: new THREE.Color(1, 0.31, 0.33),
  failed: new THREE.Color(0.62, 0.22, 0.24),
  off: new THREE.Color(0.4, 0.43, 0.46),
};

const WHITE = new THREE.Color(1, 1, 1);

/**
 * Drives the colour of one organ (all its materials) from a severity state.
 * Healthy = untouched base colour; off = cold grey; critical pulses.
 */
export function createStateController({ bindings }) {
  const tint = new THREE.Color(1, 1, 1);
  const targetTint = new THREE.Color(1, 1, 1);
  const scratch = new THREE.Color();
  let status = 'none';
  let off = false;
  let hovered = false;
  let selected = false;
  let dimmed = false;
  let pulse = 0;

  function recompute() {
    targetTint.copy(off ? TINTS.off : TINTS[status] ?? TINTS.none);
  }

  function setState(nextStatus, nextOff) {
    if (nextStatus === status && nextOff === off) return;
    status = nextStatus;
    off = nextOff;
    recompute();
  }

  function setHovered(next) {
    hovered = next;
  }

  function setSelected(next) {
    selected = next;
  }

  /** Healthy organs recede while a cascade is running. */
  function setDimmed(next) {
    dimmed = next;
  }

  function tick(dt, elapsed) {
    tint.lerp(targetTint, 1 - Math.exp(-8 * dt));

    let boost = hovered || selected ? 1.16 : 1;
    if (dimmed && !hovered && !selected) boost *= 0.46;
    if (!off && status === 'critical') {
      pulse = 0.5 + 0.5 * Math.sin(elapsed * 7);
      boost *= 1 + pulse * 0.32;
    }

    for (const binding of bindings) {
      binding.material.color.copy(binding.base).multiply(tint).multiplyScalar(boost);
      if (binding.material.isLineBasicMaterial) {
        const baseOpacity = dimmed ? 0.24 : 0.55;
        binding.material.opacity = off ? 0.35 : hovered || selected ? 0.8 : baseOpacity;
      }
    }
  }

  function setBaseColors(baseColor) {
    for (const binding of bindings) {
      binding.base.copy(baseColor).multiply(binding.multiplier ?? WHITE);
    }
  }

  return { setState, setHovered, setSelected, setDimmed, tick, setBaseColors };
}

export { TINTS };
