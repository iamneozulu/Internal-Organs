import * as THREE from 'three';
import { sampleStops } from './curve-lut.js';

/**
 * Translucent vessel tube with the same red→blue gradient as its particles.
 * When a splayed curve is supplied, it is attached as a morph target so the
 * tube stretches with the organs instead of being rebuilt every frame.
 */
export function createVesselMesh(curve, stops, radius, splayedCurve = null) {
  const geometry = new THREE.TubeGeometry(curve, 220, radius, 6, true);
  const count = geometry.attributes.position.count;
  const uv = geometry.attributes.uv;
  const colors = new Float32Array(count * 3);
  const color = new THREE.Color();

  for (let i = 0; i < count; i += 1) {
    sampleStops(stops, uv.getX(i), color);
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  if (splayedCurve) {
    const splayed = new THREE.TubeGeometry(splayedCurve, 220, radius, 6, true);
    geometry.morphAttributes.position = [splayed.attributes.position.clone()];
    geometry.morphTargetsRelative = false;
    splayed.dispose();
  }

  const material = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    side: THREE.FrontSide,
    toneMapped: false,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 1;
  mesh.frustumCulled = false;

  if (splayedCurve) {
    mesh.morphTargetInfluences = [0];
    mesh.updateMorphTargets();
  }

  return {
    mesh,
    setSplay(amount) {
      if (mesh.morphTargetInfluences?.length) {
        mesh.morphTargetInfluences[0] = Math.min(1, Math.max(0, amount));
      }
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
