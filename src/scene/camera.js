import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { clamp, damp } from '../util/math.js';

export const HOME_TARGET = new THREE.Vector3(0, 0.88, 0);
export const HOME_POSITION = new THREE.Vector3(0, 0.97, 2.6);
export const SPLAY_DISTANCE = 3.05;
export const SPLAY_TARGET = new THREE.Vector3(0, 1.15, 0);

/**
 * Camera rig: orbit controls plus damped focus transitions.
 *
 * Two modes share the same controls:
 * - `orbit` lets the user rotate, zoom and pan around the intact body.
 * - `splay` locks rotation (so the exploded view stays front-on) but keeps
 *   wheel/pinch zoom and panning.
 *
 * Focusing an organ moves the target to it and pulls the camera in along the
 * current view direction so the user keeps their orientation.
 */
export function createCameraRig({ canvas, aspect }) {
  const camera = new THREE.PerspectiveCamera(38, aspect, 0.05, 20);
  camera.position.copy(HOME_POSITION);

  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(HOME_TARGET);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.enablePan = true;
  controls.panSpeed = 0.85;
  controls.screenSpacePanning = true;
  controls.minDistance = 0.35;
  controls.maxDistance = 6;
  controls.rotateSpeed = 0.7;
  controls.zoomSpeed = 0.85;
  controls.update();

  let mode = 'orbit';

  const desiredTarget = HOME_TARGET.clone();
  const desiredPosition = HOME_POSITION.clone();
  let focusActive = false;
  let returning = false;

  function applyControlMode() {
    const splay = mode === 'splay';
    controls.enableRotate = !splay;
    controls.enablePan = true;
    controls.mouseButtons.LEFT = splay ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
    controls.mouseButtons.MIDDLE = THREE.MOUSE.DOLLY;
    controls.mouseButtons.RIGHT = THREE.MOUSE.PAN;
    controls.touches.ONE = splay ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
    controls.touches.TWO = THREE.TOUCH.DOLLY_PAN;
  }

  applyControlMode();

  const onUserIntent = () => {
    focusActive = false;
    returning = false;
  };
  controls.addEventListener('start', onUserIntent);

  function focusOn(point, radius = 0.15) {
    const direction = camera.position.clone().sub(controls.target).normalize();
    const distance = clamp(radius * 8.5, 0.6, 2.2);
    desiredTarget.copy(point);
    desiredPosition.copy(point).addScaledVector(direction, distance);
    focusActive = true;
    returning = false;
  }

  /** Return to a front-on home view. Splay mode pulls back to fit the spread. */
  function reset({ distance = null, target = null } = {}) {
    const direction = HOME_POSITION.clone().sub(HOME_TARGET).normalize();
    const reach = distance ?? HOME_POSITION.distanceTo(HOME_TARGET);
    const centre = target ?? HOME_TARGET;
    desiredTarget.copy(centre);
    desiredPosition.copy(centre).addScaledVector(direction, reach);
    focusActive = true;
    returning = true;
  }

  function setMode(nextMode) {
    mode = nextMode === 'splay' ? 'splay' : 'orbit';
    applyControlMode();
  }

  function setAspect(nextAspect) {
    camera.aspect = nextAspect;
    camera.updateProjectionMatrix();
  }

  function update(dt) {
    if (focusActive) {
      const t = 1 - Math.exp(-7 * dt);
      controls.target.lerp(desiredTarget, t);
      camera.position.lerp(desiredPosition, t);
      if (returning) {
        if (controls.target.distanceTo(desiredTarget) < 0.002) {
          controls.target.copy(desiredTarget);
          camera.position.copy(desiredPosition);
          returning = false;
          focusActive = false;
        }
      } else if (camera.position.distanceTo(desiredPosition) < 0.002) {
        focusActive = false;
      }
    }
    controls.update();
  }

  function dispose() {
    controls.removeEventListener('start', onUserIntent);
    controls.dispose();
  }

  return {
    camera,
    controls,
    focusOn,
    reset,
    setMode,
    setAspect,
    update,
    dispose,
    get mode() {
      return mode;
    },
  };
}
