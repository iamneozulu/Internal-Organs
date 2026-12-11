import * as THREE from 'three';

/**
 * Centre and scale a loaded model so any authored scale/origin works.
 * Unless the organ opts into standard lighting, materials are converted to
 * unlit basic materials (preserving base colour and texture maps).
 */
export function normalizeModel(root, def) {
  const wrapper = new THREE.Group();
  wrapper.name = `organ-${def.id}`;

  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const height = Math.max(size.y, 1e-5);
  const scale = (def.targetHeight ?? height) / height;

  wrapper.add(root);
  root.position.sub(center);
  wrapper.scale.setScalar(scale);
  wrapper.rotation.fromArray(def.rotation ?? [0, 0, 0]);
  if (def.offset) wrapper.position.fromArray(def.offset);

  const bindings = [];

  if (def.lighting !== 'standard') {
    root.traverse((object) => {
      if (!object.isMesh) return;
      const source = object.material;
      const list = Array.isArray(source) ? source : [source];
      const converted = list.map((material) => {
        const hasMap = Boolean(material.map);
        const basic = new THREE.MeshBasicMaterial({
          map: material.map ?? null,
          color: hasMap ? new THREE.Color(1, 1, 1) : (material.color?.clone() ?? new THREE.Color(1, 1, 1)),
          vertexColors: Boolean(material.vertexColors),
          transparent: Boolean(material.transparent),
          opacity: material.opacity ?? 1,
          side: material.side ?? THREE.FrontSide,
          depthWrite: material.depthWrite ?? true,
          toneMapped: false,
        });
        basic.name = material.name ?? '';
        bindings.push({ material: basic, base: basic.color.clone() });
        return basic;
      });
      object.material = Array.isArray(source) ? converted : converted[0];
    });
  } else {
    root.traverse((object) => {
      if (!object.isMesh) return;
      const list = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of list) {
        bindings.push({ material, base: material.color?.clone() ?? new THREE.Color(1, 1, 1) });
      }
    });
  }

  return { wrapper, bindings, scale };
}
