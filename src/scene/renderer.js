import * as THREE from 'three';
import { theme } from '../theme.js';

/**
 * WebGL renderer + scene container. Deliberately unlit for the flat look;
 * the two lights only matter for organ assets that opt into `lighting: 'standard'`.
 */
export function createScene({ canvas, container }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(theme.bg);

  const hemisphere = new THREE.HemisphereLight(0xdce7f2, 0x1a2530, 0.9);
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(1.5, 3, 2.5);
  scene.add(hemisphere, key);

  let width = 1;
  let height = 1;

  function resize() {
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  return {
    renderer,
    scene,
    get width() {
      return width;
    },
    get height() {
      return height;
    },
    resize,
    dispose() {
      observer.disconnect();
      renderer.dispose();
    },
  };
}
