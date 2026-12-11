import * as THREE from 'three';

/**
 * Deliberately low-poly primitive builders. Facet counts are kept small and
 * the fill gets per-face vertex colours so the unlit look reads as an 8-bit
 * diagram rather than a smooth blob.
 */
const BUILDERS = {
  sphere: (part) => new THREE.SphereGeometry(part.radius ?? 0.05, 8, 5),
  capsule: (part) =>
    new THREE.CapsuleGeometry(part.radius ?? 0.03, part.length ?? 0.06, 2, 6),
  cylinder: (part) =>
    new THREE.CylinderGeometry(
      part.radiusTop ?? 0.02,
      part.radiusBottom ?? 0.02,
      part.height ?? 0.1,
      6,
      1,
    ),
  box: (part) => new THREE.BoxGeometry(...(part.size ?? [0.06, 0.06, 0.06])),
  torus: (part) =>
    new THREE.TorusGeometry(part.radius ?? 0.06, part.tube ?? 0.02, 4, 12),
  tetra: (part) => new THREE.TetrahedronGeometry(part.radius ?? 0.02, 0),
};

/** Slight per-face brightness variation, deterministic per triangle. */
function addFacetColors(geometry) {
  const count = geometry.attributes.position.count;
  const colors = new Float32Array(count * 3);
  const faces = Math.ceil(count / 3);

  for (let face = 0; face < faces; face += 1) {
    const tone = 0.82 + ((face * 37) % 19) / 19 * 0.22;
    for (let vertex = 0; vertex < 3; vertex += 1) {
      const index = face * 3 + vertex;
      if (index >= count) break;
      colors[index * 3] = tone;
      colors[index * 3 + 1] = tone;
      colors[index * 3 + 2] = tone;
    }
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

/** Indexed geometry shares vertices between faces, so flatten before colouring. */
function flatten(geometry) {
  if (!geometry.index) return geometry;
  const flat = geometry.toNonIndexed();
  geometry.dispose();
  return flat;
}

/**
 * Builds the generic primitive stand-in for an organ. Each part gets its own
 * transform wrapper so fill mesh and edge lines stay aligned.
 */
export function createPlaceholder(def, fillMaterial, edgeMaterial) {
  const group = new THREE.Group();
  const meshes = [];
  const disposables = [];
  const parts = def.placeholder?.parts ?? [
    { shape: 'sphere', radius: (def.targetHeight ?? 0.1) * 0.4 },
  ];

  for (const part of parts) {
    const build = BUILDERS[part.shape] ?? BUILDERS.sphere;
    const geometry = flatten(build(part));
    addFacetColors(geometry);

    const partGroup = new THREE.Group();
    partGroup.position.fromArray(part.offset ?? [0, 0, 0]);
    partGroup.rotation.fromArray(part.rotation ?? [0, 0, 0]);
    partGroup.scale.fromArray(part.scale ?? [1, 1, 1]);

    const mesh = new THREE.Mesh(geometry, fillMaterial);
    mesh.userData.organPart = true;
    partGroup.add(mesh);
    meshes.push(mesh);

    const edgeGeometry = new THREE.EdgesGeometry(geometry, 20);
    const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
    edges.userData.organEdge = true;
    partGroup.add(edges);

    group.add(partGroup);
    disposables.push(geometry, edgeGeometry);
  }

  group.userData.placeholder = true;
  return { group, meshes, disposables };
}
