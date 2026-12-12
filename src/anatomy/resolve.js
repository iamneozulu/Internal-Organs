import { loadGltfAsset } from '../util/model-loader.js';

/**
 * Looks for /models/<id>.glb then /models/<id>.gltf (or an explicit def.model).
 * Returns null when no asset exists — callers keep the placeholder.
 */
export async function loadOrganAsset(def) {
  const candidates = def.model
    ? [def.model]
    : [`models/${def.id}.glb`, `models/${def.id}.gltf`];

  for (const candidate of candidates) {
    const asset = await loadGltfAsset(candidate);
    if (asset) return { root: asset.root, url: asset.url };
  }
  return null;
}
