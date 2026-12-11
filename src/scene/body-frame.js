import * as THREE from 'three';
import { theme } from '../theme.js';

/**
 * Thin line-art body used purely for spatial context. It draws behind the
 * organs (renderOrder -1, depthTest off) so it never obscures anatomy.
 */
export function createBodyFrame() {
  const group = new THREE.Group();
  group.name = 'body-frame';

  const material = new THREE.LineBasicMaterial({
    color: theme.line,
    transparent: true,
    opacity: 0.55,
    depthTest: false,
    depthWrite: false,
  });

  const parts = [];

  function add(geometry, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
    const edges = new THREE.EdgesGeometry(geometry, 18);
    const lines = new THREE.LineSegments(edges, material);
    lines.position.set(...position);
    lines.rotation.set(...rotation);
    lines.scale.set(...scale);
    lines.renderOrder = -1;
    group.add(lines);
    parts.push(geometry, edges);
    return lines;
  }

  // Head and neck
  add(new THREE.SphereGeometry(0.095, 12, 8), [0, 1.625, 0], [0, 0, 0], [1, 1.06, 0.92]);
  add(new THREE.CylinderGeometry(0.043, 0.05, 0.07, 8), [0, 1.522, 0]);

  // Shoulders and torso
  add(new THREE.SphereGeometry(0.068, 8, 6), [0.168, 1.45, 0]);
  add(new THREE.SphereGeometry(0.068, 8, 6), [-0.168, 1.45, 0]);
  add(
    new THREE.CylinderGeometry(0.168, 0.138, 0.42, 10, 1),
    [0, 1.265, 0],
    [0, 0, 0],
    [1, 1, 0.62],
  );

  // Arms
  for (const side of [1, -1]) {
    add(
      new THREE.CapsuleGeometry(0.045, 0.19, 3, 6),
      [side * 0.212, 1.335, 0],
      [0, 0, side * -0.15],
    );
    add(
      new THREE.CapsuleGeometry(0.037, 0.2, 3, 6),
      [side * 0.247, 1.13, 0.008],
      [0.06, 0, side * -0.04],
    );
    add(new THREE.SphereGeometry(0.043, 7, 5), [side * 0.262, 0.99, 0.02], [0, 0, 0], [0.8, 1.25, 0.6]);
  }

  // Pelvis and legs
  add(
    new THREE.CylinderGeometry(0.145, 0.13, 0.15, 10, 1),
    [0, 0.925, 0],
    [0, 0, 0],
    [1, 1, 0.68],
  );
  for (const side of [1, -1]) {
    add(new THREE.CapsuleGeometry(0.058, 0.27, 3, 6), [side * 0.083, 0.77, 0]);
    add(new THREE.CapsuleGeometry(0.044, 0.28, 3, 6), [side * 0.083, 0.45, 0.005]);
    add(new THREE.BoxGeometry(0.085, 0.05, 0.18), [side * 0.083, 0.035, 0.045]);
  }

  // Floor marker
  const ringPoints = [];
  for (let i = 0; i <= 72; i += 1) {
    const angle = (i / 72) * Math.PI * 2;
    ringPoints.push(new THREE.Vector3(Math.cos(angle) * 0.29, 0.008, Math.sin(angle) * 0.29));
  }
  const ringGeometry = new THREE.BufferGeometry().setFromPoints(ringPoints);
  const ring = new THREE.Line(ringGeometry, material);
  ring.renderOrder = -1;
  group.add(ring);

  function setVisible(visible) {
    group.visible = visible;
  }

  /** Fades the silhouette back so exploded veins stay readable. */
  function setSplay(amount) {
    const t = Math.min(1, Math.max(0, amount));
    material.opacity = 0.5 * (1 - 0.88 * t);
  }

  function dispose() {
    for (const resource of [...parts, ringGeometry]) resource.dispose?.();
    material.dispose();
  }

  return { group, setVisible, setSplay, dispose };
}
