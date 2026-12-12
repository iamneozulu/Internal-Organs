import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const base = import.meta.env.BASE_URL || '/';

/** Resolves a public asset path against the configured Vite base URL. */
export function absoluteAssetUrl(path) {
  if (/^(https?:)?\/\//.test(path)) return path;
  return new URL(`${base}${path.replace(/^\.?\//, '')}`, document.baseURI).href;
}

/**
 * HEAD-probes an asset so a missing drop-in file is a quiet, expected result
 * rather than a parser error. HTML fallbacks from dev servers are rejected.
 */
export async function assetExists(url) {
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
 * Loads a glTF/GLB drop-in. Returns null when the file is absent or invalid so
 * callers can keep their placeholder/fallback geometry.
 */
export async function loadGltfAsset(path) {
  const url = absoluteAssetUrl(path);
  if (!(await assetExists(url))) return null;

  try {
    const gltf = await loader.loadAsync(url);
    return { gltf, root: gltf.scene, url };
  } catch (error) {
    console.warn(`[models] Could not load ${url}`, error);
    return null;
  }
}
