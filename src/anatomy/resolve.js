import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const base = import.meta.env.BASE_URL || '/';

function absolute(path) {
  if (/^(https?:)?\/\//.test(path)) return path;
  return new URL(`${base}${path.replace(/^\.?\//, '')}`, document.baseURI).href;
}

async function assetExists(url) {
  try {
    const response = await fetch(url, { method: 'HEAD' });
    if (!response.ok) return false;
    const type = response.headers.get('content-type') ?? '';
    return !type.includes('text/html');
  } catch {
    return false;
  }
}

/**
 * Looks for /models/<id>.glb then /models/<id>.gltf (or an explicit def.model).
 * Returns null when no asset exists — callers keep the placeholder.
 */
export async function loadOrganAsset(def) {
  const candidates = def.model
    ? [def.model]
    : [`models/${def.id}.glb`, `models/${def.id}.gltf`];

  for (const candidate of candidates) {
    const url = absolute(candidate);
    if (!(await assetExists(url))) continue;
    try {
      const gltf = await loader.loadAsync(url);
      return { root: gltf.scene, url };
    } catch (error) {
      console.warn(`[anatomy] Failed to load ${url}`, error);
    }
  }
  return null;
}
