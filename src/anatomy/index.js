import * as THREE from 'three';
import { theme } from '../theme.js';
import { damp } from '../util/math.js';
import { splayOffset } from '../util/splay.js';
import { createOrganMaterials } from './materials.js';
import { createPlaceholder } from './placeholders.js';
import { createStateController } from './states.js';
import { normalizeModel } from './normalize.js';
import { loadOrganAsset } from './resolve.js';

function disposeGroup(group) {
  group.traverse((object) => {
    if (object.geometry) object.geometry.dispose();
    if (object.material) {
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) material.dispose();
    }
  });
}

function createSelectionRing(radius) {
  const geometry = new THREE.RingGeometry(radius * 0.94, radius, 56);
  const material = new THREE.MeshBasicMaterial({
    color: theme.accent,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 20;
  mesh.visible = false;
  return mesh;
}

/** Soft severity halo, billboarded behind the organ while a cascade runs. */
function createHalo(radius) {
  const geometry = new THREE.RingGeometry(radius * 0.78, radius, 48);
  const material = new THREE.MeshBasicMaterial({
    color: theme.severity.moderate,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 18;
  mesh.visible = false;
  return mesh;
}

/**
 * Owns every organ: placeholder geometry, optional GLB upgrade, status colour,
 * selection ring and picking. Pure presentation — no simulation knowledge.
 */
export function createAnatomy({ defs }) {
  const root = new THREE.Group();
  root.name = 'organs';
  const entries = new Map();

  for (const def of defs) {
    const group = new THREE.Group();
    group.name = `organ:${def.id}`;
    const basePosition = new THREE.Vector3(...def.position);
    const offset = new THREE.Vector3(...splayOffset(def));
    group.position.copy(basePosition);
    group.userData.organId = def.id;

    const materials = createOrganMaterials(def.fill);
    const placeholder = createPlaceholder(def, materials.fillMaterial, materials.edgeMaterial);
    for (const mesh of placeholder.meshes) mesh.userData.organId = def.id;
    group.add(placeholder.group);

    const bindings = [
      { material: materials.fillMaterial, base: materials.baseColor.clone() },
      { material: materials.edgeMaterial, base: materials.baseColor.clone().multiplyScalar(0.5) },
    ];
    const controller = createStateController({ bindings });
    const ring = createSelectionRing(Math.max(0.055, def.targetHeight * 0.62));
    const halo = createHalo(Math.max(0.08, def.targetHeight * 0.8));
    group.add(ring, halo);

    root.add(group);
    entries.set(def.id, {
      def,
      group,
      basePosition,
      offset,
      splayAmount: 0,
      targetSplay: 0,
      placeholder,
      materials,
      bindings,
      controller,
      ring,
      halo,
      meshes: placeholder.meshes,
      status: 'none',
      off: false,
      dimmed: false,
      hasAsset: false,
      assetUrl: null,
    });
  }

  function applyState(organStatus = {}, offSet = new Set()) {
    const cascadeActive = offSet.size > 0;
    for (const [id, entry] of entries) {
      const off = offSet.has(id);
      const status = off ? 'off' : (organStatus[id] ?? 'none');
      entry.status = status;
      entry.off = off;
      entry.dimmed = cascadeActive && status === 'none';
      entry.controller.setState(status, off);
      entry.controller.setDimmed(entry.dimmed);

      const active = status !== 'none' && status !== 'off';
      entry.halo.visible = active;
      if (active) {
        entry.halo.material.color.setHex(theme.severity[status] ?? theme.severity.moderate);
      }
    }
  }

  function setSelected(id) {
    for (const [key, entry] of entries) {
      entry.controller.setSelected(key === id);
      entry.ring.visible = key === id;
    }
  }

  function setHovered(id) {
    for (const [key, entry] of entries) entry.controller.setHovered(key === id);
  }

  function setSplay(amount) {
    const target = Math.min(1, Math.max(0, amount));
    for (const entry of entries.values()) entry.targetSplay = target;
  }

  /** Tints selection rings so they follow the ambient condition palette. */
  function setAccent(color) {
    for (const entry of entries.values()) entry.ring.material.color.set(color);
  }

  function tick(dt, elapsed, camera) {
    for (const entry of entries.values()) {
      if (entry.splayAmount !== entry.targetSplay) {
        entry.splayAmount = damp(entry.splayAmount, entry.targetSplay, 6, dt);
        if (Math.abs(entry.splayAmount - entry.targetSplay) < 0.001) {
          entry.splayAmount = entry.targetSplay;
        }
        entry.group.position
          .copy(entry.basePosition)
          .addScaledVector(entry.offset, entry.splayAmount);
      }

      entry.controller.tick(dt, elapsed);

      if (entry.halo.visible && camera) {
        entry.halo.quaternion.copy(camera.quaternion);
        const speed = entry.status === 'critical' || entry.status === 'failed' ? 7 : 3.4;
        const pulse = 0.78 + 0.22 * Math.sin(elapsed * speed);
        entry.halo.scale.setScalar(1 + Math.sin(elapsed * speed) * 0.05);
        entry.halo.material.opacity = (entry.def.vital ? 0.58 : 0.32) * pulse;
      }

      if (entry.ring.visible && camera) {
        entry.ring.quaternion.copy(camera.quaternion);
        const pulse = 1 + Math.sin(elapsed * 3) * 0.04;
        entry.ring.scale.setScalar(pulse);
      }
    }
  }

  function upgrade(id, sourceRoot) {
    const entry = entries.get(id);
    if (!entry) return;
    const { wrapper, bindings } = normalizeModel(sourceRoot, entry.def);

    entry.group.remove(entry.placeholder.group);
    disposeGroup(entry.placeholder.group);
    entry.materials.fillMaterial.dispose();
    entry.materials.edgeMaterial.dispose();

    wrapper.traverse((object) => {
      if (object.isMesh) object.userData.organId = id;
    });

    entry.group.add(wrapper);
    entry.placeholder = { group: wrapper };
    entry.meshes = [];
    wrapper.traverse((object) => {
      if (object.isMesh) entry.meshes.push(object);
    });
    entry.bindings = bindings;
    entry.controller = createStateController({ bindings });
    entry.controller.setState(entry.status, entry.off);
    entry.controller.setDimmed(entry.dimmed);
    entry.controller.setSelected(entry.ring.visible);
    entry.hasAsset = true;
  }

  async function loadAssets() {
    const results = await Promise.allSettled(
      defs.map(async (def) => {
        const asset = await loadOrganAsset(def);
        if (!asset) return { id: def.id, loaded: false };
        upgrade(def.id, asset.root);
        entries.get(def.id).assetUrl = asset.url;
        return { id: def.id, loaded: true, url: asset.url };
      }),
    );
    return results
      .filter((result) => result.status === 'fulfilled')
      .map((result) => result.value);
  }

  function anchorFor(id, target = new THREE.Vector3()) {
    const entry = entries.get(id);
    if (!entry) return target.set(0, 0, 0);
    entry.group.getWorldPosition(target);
    target.y += entry.def.targetHeight * 0.42;
    return target;
  }

  function pick(raycaster) {
    const meshes = [];
    for (const entry of entries.values()) meshes.push(...entry.meshes);
    const hits = raycaster.intersectObjects(meshes, false);
    return hits[0]?.object.userData.organId ?? null;
  }

  function get(id) {
    return entries.get(id);
  }

  function dispose() {
    for (const entry of entries.values()) {
      entry.ring.geometry.dispose();
      entry.ring.material.dispose();
      entry.halo.geometry.dispose();
      entry.halo.material.dispose();
    }
    disposeGroup(root);
  }

  return {
    group: root,
    applyState,
    setSelected,
    setHovered,
    setSplay,
    setAccent,
    tick,
    loadAssets,
    anchorFor,
    pick,
    get,
    dispose,
  };
}
