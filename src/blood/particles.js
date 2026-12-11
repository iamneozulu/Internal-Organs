import * as THREE from 'three';
import vertexShader from './shaders/particles.vert.glsl?raw';
import fragmentShader from './shaders/particles.frag.glsl?raw';
import { bakeCurve, buildStops } from './curve-lut.js';
import { createVesselMesh } from './vessel-mesh.js';
import { damp } from '../util/math.js';
import { loopWeight, splayPoint } from '../util/splay.js';

const TRAILS = 3;
const BASE_SPEED = 0.22; // circuits per second at full flow
const DEOX_COLOR = new THREE.Color(0x2f5fd0);

function createParticles(vessel, baked, pixelRatio) {
  const base = vessel.particles ?? 160;
  const count = base * TRAILS;
  const positions = new Float32Array(count * 3);
  const offsets = new Float32Array(count);
  const trails = new Float32Array(count);
  const sizes = new Float32Array(count);

  for (let i = 0; i < base; i += 1) {
    const offset = Math.random();
    const size = 0.7 + Math.random() * 0.7;
    for (let trail = 0; trail < TRAILS; trail += 1) {
      const index = i * TRAILS + trail;
      offsets[index] = offset;
      trails[index] = trail;
      sizes[index] = size * (trail === 0 ? 1 : 0.82 - trail * 0.1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aOffset', new THREE.BufferAttribute(offsets, 1));
  geometry.setAttribute('aTrail', new THREE.BufferAttribute(trails, 1));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uPath: { value: baked.positionTexture },
      uPathSplay: { value: baked.splayedTexture ?? baked.positionTexture },
      uColor: { value: baked.colorTexture },
      uTravel: { value: 0 },
      uTail: { value: 0.014 },
      uSize: { value: 6.4 },
      uPixelRatio: { value: pixelRatio },
      uOpacity: { value: 1 },
      uDeox: { value: 0 },
      uDeoxColor: { value: DEOX_COLOR.clone() },
      uSplay: { value: 0 },
    },
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  const object = new THREE.Points(geometry, material);
  object.frustumCulled = false;
  object.renderOrder = 2;
  return { object, material, geometry };
}

/**
 * Particle blood flow. Every vessel is its own closed loop with baked
 * position/colour LUTs, so the whole system is updated with a few uniforms.
 *
 * Two position LUTs per loop (compact + splayed) are cross-faded with the
 * `uSplay` uniform; the tube uses a matching morph target.
 */
export function createFlow({ vessels, pixelRatio = 1, splayOffsets = new Map() }) {
  const group = new THREE.Group();
  group.name = 'blood-flow';
  const loops = [];
  const heartOffset = splayOffsets.get('heart') ?? [0, 0, 0];

  for (const vessel of vessels) {
    const organOffset = splayOffsets.get(vessel.organId) ?? [0, 0, 0];
    const curve = new THREE.CatmullRomCurve3(
      vessel.points.map((point) => new THREE.Vector3(...point)),
      true,
      'centripetal',
      0.5,
    );

    const lastIndex = Math.max(1, vessel.points.length - 1);
    const splayedPoints = vessel.points.map((point, index) => {
      const weight = loopWeight(index / lastIndex, vessel.swap);
      return new THREE.Vector3(...splayPoint(point, heartOffset, organOffset, weight));
    });
    const splayedCurve = new THREE.CatmullRomCurve3(
      splayedPoints,
      true,
      'centripetal',
      0.5,
    );

    const stops = buildStops(vessel.kind, vessel.swap);
    const baked = bakeCurve(curve, stops, 384, splayedCurve);
    const tube = createVesselMesh(curve, stops, vessel.radius ?? 0.005, splayedCurve);
    const particles = createParticles(vessel, baked, pixelRatio);

    group.add(tube.mesh, particles.object);
    loops.push({
      vessel,
      baked,
      tube,
      particles,
      speed: 1,
      targetSpeed: 1,
      deox: 0,
      targetDeox: 0,
      travel: 0,
      splay: 0,
      targetSplay: 0,
    });
  }

  /**
   * organFlow: 0..1 per organ; oxygenation: 1 normal → 0 fully deoxygenated.
   * Base flow comes from systemic perfusion (heart output).
   */
  function sync({ organFlow = {}, baseFlow = 1, oxygenation = 1 } = {}) {
    const base = Math.max(0, Math.min(1, baseFlow));
    const deox = Math.max(0, Math.min(1, 1 - oxygenation));
    for (const loop of loops) {
      const organ = organFlow[loop.vessel.organId] ?? 1;
      loop.targetSpeed = base * Math.max(0, Math.min(1, organ));
      loop.targetDeox = deox;
    }
  }

  /** Cross-fades every circuit between the compact and exploded layouts. */
  function setSplay(amount) {
    const target = Math.min(1, Math.max(0, amount));
    for (const loop of loops) loop.targetSplay = target;
  }

  function update(dt, elapsed) {
    const pulse = 0.86 + 0.14 * Math.sin(elapsed * 6.2);
    for (const loop of loops) {
      loop.speed = damp(loop.speed, loop.targetSpeed, 2.8, dt);
      loop.deox = damp(loop.deox, loop.targetDeox, 1.1, dt);
      loop.splay = damp(loop.splay, loop.targetSplay, 6, dt);
      loop.travel = (loop.travel + dt * loop.speed * BASE_SPEED * pulse) % 1;

      const uniforms = loop.particles.material.uniforms;
      uniforms.uTravel.value = loop.travel;
      uniforms.uDeox.value = loop.deox;
      uniforms.uSplay.value = loop.splay;
      uniforms.uOpacity.value = 0.5 + loop.speed * 0.5;
      loop.tube.setSplay(loop.splay);
    }
  }

  function setPixelRatio(next) {
    for (const loop of loops) loop.particles.material.uniforms.uPixelRatio.value = next;
  }

  function dispose() {
    for (const loop of loops) {
      loop.tube.dispose();
      loop.particles.geometry.dispose();
      loop.particles.material.dispose();
      loop.baked.positionTexture.dispose();
      loop.baked.splayedTexture?.dispose();
      loop.baked.colorTexture.dispose();
    }
  }

  return { group, sync, setSplay, update, setPixelRatio, dispose };
}
