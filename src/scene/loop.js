import * as THREE from 'three';
import { clamp } from '../util/math.js';

/**
 * Single requestAnimationFrame loop for the whole app.
 * Pauses when the document is hidden so simulation time does not jump.
 */
export function createLoop(onFrame) {
  const timer = new THREE.Timer();
  timer.connect(document);
  let raf = 0;
  let running = true;

  function frame(timestamp) {
    raf = requestAnimationFrame(frame);
    timer.update(timestamp);
    if (!running) return;
    const dt = clamp(timer.getDelta(), 0, 0.1);
    onFrame(dt, timer.getElapsed());
  }

  function setRunning(next) {
    running = next;
    if (next) timer.reset();
  }

  const onVisibility = () => setRunning(!document.hidden);
  document.addEventListener('visibilitychange', onVisibility);
  raf = requestAnimationFrame(frame);

  return {
    stop() {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
      timer.disconnect();
    },
    setRunning,
  };
}
