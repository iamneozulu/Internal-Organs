import * as THREE from 'three';
import { theme } from '../theme.js';

/** Flat, unlit materials for a placeholder organ. Edge lines are darkened fill. */
export function createOrganMaterials(fill) {
  const baseColor = new THREE.Color(fill);
  const fillMaterial = new THREE.MeshBasicMaterial({
    color: baseColor.clone(),
    vertexColors: true,
    toneMapped: false,
  });
  const edgeMaterial = new THREE.LineBasicMaterial({
    color: baseColor.clone().multiplyScalar(0.5),
    transparent: true,
    opacity: theme.edgeOpacity,
    depthWrite: false,
    toneMapped: false,
  });
  return { fillMaterial, edgeMaterial, baseColor };
}
