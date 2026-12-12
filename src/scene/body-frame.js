import * as THREE from 'three';
import { theme } from '../theme.js';
import { loadGltfAsset } from '../util/model-loader.js';

/**
 * Drop-in body contract. The Blender asset is authored feet-on-floor and is
 * fitted to a 1.74 m body so its head lands around the brain's organ anchor.
 * Keep the wide T-pose silhouette: it frames the anatomy better than a crop.
 */
export const BODY_MODEL = {
  path: 'models/body.glb',
  height: 1.74,
  rotation: [0, 0, 0],
  offset: [0, 0, 0],
};

/**
 * Thin line-art body used purely for spatial context. It draws behind the
 * organs (renderOrder -1, depthTest off) so it never obscures anatomy.
 *
 * The procedural figure is the always-available fallback. If
 * `public/models/body.glb` exists it replaces the figure with edge lines
 * generated from the loaded meshes.
 */
export function createBodyFrame() {
  const group = new THREE.Group();
  group.name = 'body-frame';
  const procedural = new THREE.Group();
  procedural.name = 'body-fallback';
  group.add(procedural);

  const material = new THREE.LineBasicMaterial({
    color: theme.line,
    transparent: true,
    opacity: 0.55,
    depthTest: false,
    depthWrite: false,
  });

  const parts = [];
  const geometries = [];

  function add(geometry, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]) {
    const edges = new THREE.EdgesGeometry(geometry, 18);
    const lines = new THREE.LineSegments(edges, material);
    lines.position.set(...position);
    lines.rotation.set(...rotation);
    lines.scale.set(...scale);
    lines.renderOrder = -1;
    procedural.add(lines);
    parts.push(edges);
    geometries.push(geometry);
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
  procedural.add(ring);

  let visible = true;
  let splayAmount = 0;
  let loaded = null;

  function applySplay() {
    const t = Math.min(1, Math.max(0, splayAmount));
    material.opacity = 0.55 * (1 - 0.88 * t);
    if (loaded) loaded.material.opacity = material.opacity;
  }

  function setVisible(next) {
    visible = Boolean(next);
    group.visible = visible;
  }

  /** Fades the silhouette back so exploded veins stay readable. */
  function setSplay(amount) {
    splayAmount = amount;
    applySplay();
  }

  /** Keeps the outline in the same ambient colour as the condition theme. */
  function setCondition(color) {
    material.color.copy(color);
    if (loaded) loaded.material.color.copy(color);
  }

  function disposeMaterial(materialToDispose) {
    if (!materialToDispose) return;
    const materials = Array.isArray(materialToDispose) ? materialToDispose : [materialToDispose];
    for (const item of materials) {
      for (const value of Object.values(item)) {
        if (value?.isTexture) value.dispose();
      }
      item.dispose?.();
    }
  }

  /**
   * Loads and fits the optional body asset. Edge lines are baked in root
   * space so nested Blender transforms survive without extra wrappers.
   */
  async function loadAsset() {
    if (loaded) return true;
    const asset = await loadGltfAsset(BODY_MODEL.path);
    if (!asset) return false;

    try {
      const root = asset.root;
      root.updateMatrixWorld(true);

      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const scale = BODY_MODEL.height / Math.max(size.y, 1e-5);
      const wrapper = new THREE.Group();
      wrapper.name = 'body-model';
      wrapper.scale.setScalar(scale);
      wrapper.position.set(
        -center.x * scale + BODY_MODEL.offset[0],
        -box.min.y * scale + BODY_MODEL.offset[1],
        -center.z * scale + BODY_MODEL.offset[2],
      );
      wrapper.rotation.fromArray(BODY_MODEL.rotation);

      const edgeMaterial = material.clone();
      const edgeGroup = new THREE.Group();
      const inverseRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
      const localMatrix = new THREE.Matrix4();

      root.traverse((object) => {
        if (!object.isMesh || !object.geometry) return;
        object.updateMatrixWorld(true);
        const geometry = object.geometry.clone();
        localMatrix.multiplyMatrices(inverseRoot, object.matrixWorld);
        geometry.applyMatrix4(localMatrix);
        const edges = new THREE.EdgesGeometry(geometry, 18);
        geometry.dispose();
        const lines = new THREE.LineSegments(edges, edgeMaterial);
        lines.renderOrder = -1;
        edgeGroup.add(lines);
      });

      if (edgeGroup.children.length === 0) {
        edgeMaterial.dispose();
        return false;
      }

      wrapper.add(edgeGroup);
      group.add(wrapper);
      procedural.visible = false;
      loaded = { root, wrapper, material: edgeMaterial, edgeGroup };
      applySplay();
      group.visible = visible;
      return true;
    } catch (error) {
      console.warn('[body] Could not convert body model to outline', error);
      return false;
    }
  }

  applySplay();

  function dispose() {
    for (const geometry of geometries) geometry.dispose();
    for (const edges of parts) edges.dispose();
    ringGeometry.dispose();
    material.dispose();

    if (loaded) {
      loaded.edgeGroup.traverse((object) => {
        object.geometry?.dispose();
      });
      loaded.material.dispose();
      loaded.root.traverse((object) => {
        object.geometry?.dispose();
        disposeMaterial(object.material);
      });
    }
  }

  return {
    group,
    setVisible,
    setSplay,
    setCondition,
    loadAsset,
    dispose,
    get hasAsset() {
      return Boolean(loaded);
    },
  };
}
