import './styles.css';
import * as THREE from 'three';

import { ORGANS, ORGAN_BY_ID } from './anatomy/organs.data.js';
import { createAnatomy } from './anatomy/index.js';
import { createFlow } from './blood/particles.js';
import { VESSELS } from './blood/vessels.data.js';
import { EDGES } from './simulation/cascade/index.js';
import { computeCascade } from './simulation/engine.js';
import { createPlayback } from './simulation/playback.js';
import { createBodyFrame } from './scene/body-frame.js';
import { createCameraRig, SPLAY_TARGET } from './scene/camera.js';
import { createLoop } from './scene/loop.js';
import { createScene } from './scene/renderer.js';
import { createStore } from './state.js';
import { applyTheme, ambientFor, theme } from './theme.js';
import { buildSplayMap, splayDistanceFor } from './util/splay.js';
import { createCascadePanel } from './ui/cascade-panel.js';
import { createClinicalClock } from './ui/clinical-clock.js';
import { createInfoCard } from './ui/info-card.js';
import { createLegend } from './ui/legend.js';
import { createOrganLabels } from './ui/organ-labels.js';
import { createOrganList } from './ui/organ-list.js';
import { createOrganMarkers } from './ui/organ-markers.js';
import { createOutcomeOverlay } from './ui/outcome-overlay.js';
import { createPlaybackBar } from './ui/playback-bar.js';
import { overallStatus } from './ui/status.js';

const qs = (selector) => document.querySelector(selector);

applyTheme();

/* ------------------------------------------------------------------ scene */

const stage = qs('#stage');
const canvas = qs('#scene');
const scene = createScene({ canvas, container: stage });
const rig = createCameraRig({ canvas, aspect: scene.width / scene.height });
const anatomy = createAnatomy({ defs: ORGANS });
const flow = createFlow({
  vessels: VESSELS,
  pixelRatio: scene.renderer.getPixelRatio(),
  splayOffsets: buildSplayMap(ORGANS),
});
const body = createBodyFrame();
scene.scene.add(body.group, anatomy.group, flow.group);

const conditionCurrentBg = new THREE.Color(theme.bgHex);
const conditionTargetBg = new THREE.Color(theme.bgHex);
const conditionCurrentLine = new THREE.Color(theme.lineHex);
const conditionTargetLine = new THREE.Color(theme.lineHex);
let condition = 'healthy';

function setCondition(state) {
  if (state === condition) return;
  condition = state;
  applyTheme(document.documentElement, state);
  const ambience = ambientFor(state);
  conditionTargetBg.set(ambience.bg);
  conditionTargetLine.set(ambience.line);
  anatomy.setAccent(ambience.accent);
  const meta = qs('#theme-color');
  if (meta) meta.content = ambience.bg;
}

/* ------------------------------------------------------------------ state */

const ORGAN_IDS = ORGANS.map((organ) => organ.id);
const LABELS = Object.fromEntries(ORGANS.map((organ) => [organ.id, organ.name]));

function readOffFromUrl() {
  const raw = new URLSearchParams(window.location.search).get('off');
  if (!raw) return new Set();
  return new Set(
    raw
      .split(',')
      .map((id) => id.trim())
      .filter((id) => ORGAN_BY_ID[id]),
  );
}

const store = createStore({
  selectedId: null,
  offOrgans: readOffFromUrl(),
  hoveredId: null,
  labels: true,
  body: true,
  splay: false,
  frame: null,
});

const playback = createPlayback({ onFrame: applyFrame });

/* --------------------------------------------------------------------- ui */

const organList = createOrganList({
  mount: qs('#organ-list'),
  organs: ORGANS,
  onSelect: selectOrgan,
  onToggle: toggleOrgan,
  onHover: hoverOrgan,
});

const infoCard = createInfoCard({ mount: qs('#info-panel'), onToggle: toggleOrgan });
const cascadePanel = createCascadePanel({ mount: infoCard.cascadeHost });

const playbackBar = createPlaybackBar({
  mount: qs('#playback'),
  actions: {
    toggle: () => (playback.playing ? playback.pause() : playback.play()),
    pause: () => playback.pause(),
    seek: (time) => playback.seek(time),
  },
});

const labels = createOrganLabels({
  mount: qs('#label-layer'),
  organs: ORGANS,
  anatomy,
  camera: rig.camera,
  onSelect: selectOrgan,
  onHover: hoverOrgan,
});

const markers = createOrganMarkers({
  mount: qs('#marker-layer'),
  organs: ORGANS,
  anatomy,
  camera: rig.camera,
  onSelect: selectOrgan,
  onHover: hoverOrgan,
  onOverflow: () => setDrawer('organs'),
});

const outcomeOverlay = createOutcomeOverlay({ mount: qs('#outcome-overlay') });

const clinicalClock = createClinicalClock({ mount: qs('#clinical-clock') });

createLegend({ mount: qs('#legend') });

const globalText = qs('#global-status-text');
const globalDot = qs('.topbar-status .status-dot');
const labelLayer = qs('#label-layer');
const splayButton = qs('#toggle-splay');
const stageHint = qs('#stage-hint');
const menuButton = qs('#toggle-menu');
const topbarActions = qs('#topbar-actions');
const mobileMenuQuery = window.matchMedia('(max-width: 900px)');

function setMenuOpen(open) {
  topbarActions.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

menuButton.addEventListener('click', (event) => {
  event.stopPropagation();
  setMenuOpen(!topbarActions.classList.contains('is-open'));
});

topbarActions.addEventListener('click', (event) => {
  if (event.target.closest('button')) setMenuOpen(false);
});

document.addEventListener('pointerdown', (event) => {
  if (!topbarActions.classList.contains('is-open')) return;
  if (event.target.closest('#topbar-actions, #toggle-menu')) return;
  setMenuOpen(false);
});

mobileMenuQuery.addEventListener('change', (event) => {
  if (!event.matches) setMenuOpen(false);
});

/* ---------------------------------------------------------------- splay */

let splayOn = false;

function applySplay(enabled) {
  splayOn = enabled;
  anatomy.setSplay(enabled ? 1 : 0);
  flow.setSplay(enabled ? 1 : 0);
  body.setSplay(enabled ? 1 : 0);
  rig.setMode(enabled ? 'splay' : 'orbit');
  rig.reset(
    enabled ? { distance: splayDistanceFor(rig.camera.aspect), target: SPLAY_TARGET } : {},
  );
  splayButton.setAttribute('aria-pressed', String(enabled));
  splayButton.classList.toggle('is-on', enabled);
  stageHint.textContent = enabled
    ? 'Drag to pan · scroll to zoom'
    : 'Drag to orbit · scroll to zoom · right-drag to pan';
}

function setSplayEnabled(enabled) {
  if (enabled === splayOn) return;
  applySplay(enabled);
}

splayButton.addEventListener('click', () => setSplayEnabled(!splayOn));

/* --------------------------------------------------------------- console */

const FLOW_BY_SEVERITY = {
  none: 1,
  mild: 0.86,
  moderate: 0.62,
  severe: 0.34,
  critical: 0.14,
  failed: 0.02,
};

const PERFUSION_BY_SEVERITY = {
  none: 1,
  mild: 0.9,
  moderate: 0.72,
  severe: 0.46,
  critical: 0.18,
  failed: 0.05,
};

const OXYGENATION_BY_SEVERITY = {
  none: 1,
  mild: 0.92,
  moderate: 0.78,
  severe: 0.52,
  critical: 0.3,
  failed: 0.18,
};

function buildOrganFlow(organs, offSet) {
  const result = {};
  for (const organ of ORGANS) {
    result[organ.id] = offSet.has(organ.id)
      ? 0
      : (FLOW_BY_SEVERITY[organs[organ.id]] ?? 1);
  }
  return result;
}

function syncOrganList() {
  const state = store.get();
  lastListKey = `${state.frame?.revealed ?? 0}|${[...state.offOrgans].sort().join(',')}|${state.selectedId}`;
  organList.render(state.frame?.organs ?? {}, state.offOrgans, state.selectedId);
}

/* --------------------------------------------------------------- actions */

let lastListKey = '';
let lastStatusKey = '';
let lastInfoKey = '';

function recompute() {
  const state = store.get();
  const result = computeCascade([...state.offOrgans], {
    edges: EDGES,
    labels: LABELS,
    organIds: ORGAN_IDS,
  });
  lastListKey = '';
  lastStatusKey = '';
  cascadePanel.setEvents(result.events);
  playback.setEvents(result.events);
}

function selectOrgan(id) {
  const state = store.get();
  if (state.selectedId === id) {
    if (id === null) {
      rig.reset(
        splayOn ? { distance: splayDistanceFor(rig.camera.aspect), target: SPLAY_TARGET } : {},
      );
    }
    closeDrawers();
    return;
  }

  store.set({ selectedId: id });
  anatomy.setSelected(id);
  syncOrganList();

  if (id) {
    const def = ORGAN_BY_ID[id];
    const entry = anatomy.get(id);
    const point = entry ? entry.group.position.clone() : new THREE.Vector3(...def.position);
    rig.focusOn(point, def.targetHeight * 0.6);
  } else {
    rig.reset(
      splayOn ? { distance: splayDistanceFor(rig.camera.aspect), target: SPLAY_TARGET } : {},
    );
  }

  renderSelection();
  if (window.matchMedia('(max-width: 1180px)').matches && id) {
    setDrawer('details');
  } else {
    closeDrawers();
  }
}

function hoverOrgan(id) {
  const state = store.get();
  if (state.hoveredId === id) return;
  store.set({ hoveredId: id });
  anatomy.setHovered(id);
  labels.setHovered(id);
  canvas.style.cursor = id ? 'pointer' : 'grab';
}

function toggleOrgan(id) {
  const state = store.get();
  const next = new Set(state.offOrgans);
  const adding = !next.has(id);
  if (adding) next.add(id);
  else next.delete(id);

  store.set({ offOrgans: next });
  recompute();
  renderSelection();

  if (adding && state.offOrgans.size === 0) {
    setSplayEnabled(true);
  } else if (next.size === 0) {
    setSplayEnabled(false);
  }
}

function restoreAll() {
  const state = store.get();
  if (state.offOrgans.size > 0) {
    store.set({ offOrgans: new Set() });
    recompute();
    renderSelection();
  }
  setSplayEnabled(false);
}

function renderSelection() {
  const state = store.get();
  const id = state.selectedId;
  if (!id) {
    infoCard.render();
    return;
  }

  const entry = anatomy.get(id);
  infoCard.render({
    organ: ORGAN_BY_ID[id],
    severity: state.frame?.organs[id] ?? 'none',
    off: state.offOrgans.has(id),
    hasAsset: entry?.hasAsset ?? false,
    assetUrl: entry?.assetUrl ?? null,
  });
  infoCard.updateEvents({
    organId: id,
    events: state.frame?.events ?? [],
    revealed: state.frame?.revealed ?? 0,
  });
}

/* --------------------------------------------------------------- render */

function applyFrame(frame) {
  store.set({ frame });
  const state = store.get();

  anatomy.applyState(frame.organs, state.offOrgans);
  flow.sync({
    organFlow: buildOrganFlow(frame.organs, state.offOrgans),
    baseFlow: PERFUSION_BY_SEVERITY[frame.systems.perfusion] ?? 1,
    oxygenation: OXYGENATION_BY_SEVERITY[frame.systems.oxygenation] ?? 1,
  });

  drawOverlays(frame, state);
}

function drawOverlays(frame, state) {
  const listKey = `${frame.revealed}|${[...state.offOrgans].sort().join(',')}|${state.selectedId}`;
  if (listKey !== lastListKey) syncOrganList();

  cascadePanel.update(frame);
  playbackBar.update(frame);
  clinicalClock.update(frame);

  const status = overallStatus(frame.systems, state.offOrgans.size);
  setCondition(status.state);
  outcomeOverlay.update({
    systems: frame.systems,
    offCount: state.offOrgans.size,
  });

  const statusKey = `${status.state}|${status.label}`;
  if (statusKey !== lastStatusKey) {
    lastStatusKey = statusKey;
    globalText.textContent = status.label;
    globalDot.dataset.state = status.state;
  }

  if (state.selectedId) {
    const severity = frame.organs[state.selectedId] ?? 'none';
    const off = state.offOrgans.has(state.selectedId);
    const infoKey = `${state.selectedId}|${severity}|${off}`;
    if (infoKey !== lastInfoKey) {
      lastInfoKey = infoKey;
      infoCard.updateStatus({ severity, off });
    }
    infoCard.updateEvents({
      organId: state.selectedId,
      events: frame.events,
      revealed: frame.revealed,
    });
  }
}

/* --------------------------------------------------------------- loading */

function revealBoot() {
  const boot = qs('#boot');
  if (!boot) return;
  window.setTimeout(() => {
    boot.classList.add('is-ready', 'is-done');
    window.setTimeout(() => boot.remove(), 700);
  }, 250);
}

async function loadModels() {
  const [organResult, bodyResult] = await Promise.allSettled([
    anatomy.loadAssets(),
    body.loadAsset(),
  ]);

  if (bodyResult.status === 'rejected') {
    console.warn('[main] Body model loading skipped', bodyResult.reason);
  }

  if (organResult.status === 'rejected') {
    console.warn('[main] Organ model loading skipped', organResult.reason);
    return;
  }

  if (organResult.value.some((result) => result.loaded)) {
    const state = store.get();
    anatomy.applyState(state.frame?.organs ?? {}, state.offOrgans);
    anatomy.setHovered(state.hoveredId);
    renderSelection();
  }
}

/* ---------------------------------------------------------------- panels */

const leftPanel = qs('#organ-panel');
const rightPanel = qs('#info-panel');
const backdrop = qs('#backdrop');

function setDrawer(which) {
  const openLeft = which === 'organs';
  const openRight = which === 'details';
  leftPanel.classList.toggle('is-open', openLeft);
  rightPanel.classList.toggle('is-open', openRight);
  backdrop.hidden = !(openLeft || openRight);
  qs('#close-organs').hidden = !openLeft;
  qs('#close-details').hidden = !openRight;
}

function closeDrawers() {
  setDrawer(null);
}

qs('#open-organs').addEventListener('click', () => {
  setDrawer(leftPanel.classList.contains('is-open') ? null : 'organs');
});
qs('#open-details').addEventListener('click', () => {
  setDrawer(rightPanel.classList.contains('is-open') ? null : 'details');
});
backdrop.addEventListener('click', closeDrawers);
for (const button of document.querySelectorAll('[data-close-drawer]')) {
  button.addEventListener('click', closeDrawers);
}

window.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const drawerOpen =
    leftPanel.classList.contains('is-open') || rightPanel.classList.contains('is-open');
  if (drawerOpen) closeDrawers();
  else selectOrgan(null);
});

/* --------------------------------------------------------------- toggles */

const labelsButton = qs('#toggle-labels');
labelsButton.addEventListener('click', () => {
  const next = !store.get().labels;
  store.set({ labels: next });
  labelLayer.hidden = !next;
  labelsButton.setAttribute('aria-pressed', String(next));
  labelsButton.classList.toggle('is-off', !next);
});

const bodyButton = qs('#toggle-body');
bodyButton.addEventListener('click', () => {
  const next = !store.get().body;
  store.set({ body: next });
  body.setVisible(next);
  bodyButton.setAttribute('aria-pressed', String(next));
  bodyButton.classList.toggle('is-off', !next);
});

qs('#reset-all').addEventListener('click', restoreAll);

/* --------------------------------------------------------------- picking */

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDown = null;
let hoverFrame = 0;

function pickAt(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, rig.camera);
  return anatomy.pick(raycaster);
}

canvas.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) {
    pointerDown = null;
    return;
  }
  pointerDown = { x: event.clientX, y: event.clientY };
  canvas.style.cursor = 'grabbing';
});

canvas.addEventListener('pointerup', (event) => {
  if (event.button !== 0) return;
  const start = pointerDown;
  pointerDown = null;
  canvas.style.cursor = store.get().hoveredId ? 'pointer' : 'grab';
  if (!start) return;

  const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
  if (moved > 6) return;

  selectOrgan(pickAt(event.clientX, event.clientY));
});

canvas.addEventListener('pointercancel', () => {
  pointerDown = null;
});

canvas.addEventListener('pointermove', (event) => {
  if (pointerDown || hoverFrame) return;
  const { clientX, clientY } = event;
  hoverFrame = requestAnimationFrame(() => {
    hoverFrame = 0;
    hoverOrgan(pickAt(clientX, clientY));
  });
});

canvas.addEventListener('pointerleave', () => {
  if (!pointerDown) hoverOrgan(null);
});

/* ------------------------------------------------------------------ loop */

let lastPixelRatio = scene.renderer.getPixelRatio();

function syncPixelRatio() {
  const next = Math.min(window.devicePixelRatio, 2);
  if (next === lastPixelRatio) return;
  lastPixelRatio = next;
  scene.renderer.setPixelRatio(next);
  flow.setPixelRatio(next);
}

createLoop((dt, elapsed) => {
  const aspect = scene.width / Math.max(1, scene.height);
  if (Math.abs(rig.camera.aspect - aspect) > 1e-4) rig.setAspect(aspect);

  syncPixelRatio();
  rig.update(dt);
  rig.camera.updateMatrixWorld();

  const colorBlend = 1 - Math.exp(-2.4 * dt);
  conditionCurrentBg.lerp(conditionTargetBg, colorBlend);
  conditionCurrentLine.lerp(conditionTargetLine, colorBlend);
  scene.scene.background.copy(conditionCurrentBg);
  body.setCondition(conditionCurrentLine);

  anatomy.tick(dt, elapsed, rig.camera);
  flow.update(dt, elapsed);
  playback.tick(dt);

  const view = store.get();
  const markerIds = markers.update({
    snapshot: view.frame?.organs ?? {},
    offSet: view.offOrgans,
    selectedId: view.selectedId,
    events: view.frame?.events ?? [],
    revealed: view.frame?.revealed ?? 0,
  });
  labels.update({
    snapshot: view.frame?.organs ?? {},
    offSet: view.offOrgans,
    selectedId: view.selectedId,
    suppressed: markerIds,
  });

  scene.renderer.render(scene.scene, rig.camera);
});

/* ------------------------------------------------------------------ boot */

if (import.meta.env.DEV) {
  window.__internalOrgans = {
    anatomy,
    rig,
    labels,
    markers,
    store,
    playback,
    flow,
    scene,
    body,
    outcomeOverlay,
    setSplayEnabled,
  };
}

if (store.get().offOrgans.size > 0) applySplay(true);
recompute();
renderSelection();
revealBoot();
window.setTimeout(loadModels, 700);

window.addEventListener('pagehide', (event) => {
  if (event.persisted) return;
  flow.dispose();
  anatomy.dispose();
  body.dispose();
  rig.dispose();
  scene.dispose();
});
