import * as THREE from 'three';
import { statusLabel, dotState } from './status.js';

const STACK_GAP = 26;
const STACK_WIDTH = 84;

/**
 * Failure chips anchored above affected organs. Every affected organ gets one;
 * vital organs are visually heavier. Chips are selectable and update as the
 * cascade reveals more events.
 */
export function createOrganMarkers({ mount, organs, anatomy, camera, onSelect, onHover }) {
  mount.innerHTML = '';
  const items = new Map();
  const scratch = new THREE.Vector3();
  const visible = new Set();
  let hoveredId = null;

  for (const organ of organs) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `organ-marker is-hidden${organ.vital ? ' is-vital' : ''}`;
    button.dataset.id = organ.id;
    button.innerHTML = `
      <span class="marker-dot" data-state="healthy"></span>
      <span class="marker-text">
        <span class="marker-name">${organ.name}</span>
        <span class="marker-msg"></span>
      </span>
    `;
    button.addEventListener('click', () => onSelect(organ.id));
    button.addEventListener('pointerenter', () => {
      hoveredId = organ.id;
      onHover(organ.id);
    });
    button.addEventListener('pointerleave', () => {
      hoveredId = null;
      onHover(null);
    });
    mount.append(button);
    items.set(organ.id, {
      organ,
      button,
      dot: button.querySelector('.marker-dot'),
      message: button.querySelector('.marker-msg'),
      lastKey: '',
    });
  }

  function latestEvents(events, revealed) {
    const latest = new Map();
    const limit = Math.max(0, Math.min(events.length, revealed));
    for (let i = 0; i < limit; i += 1) {
      const event = events[i];
      if (event.target === 'organ') latest.set(event.id, event);
    }
    return latest;
  }

  function update({
    snapshot = {},
    offSet = new Set(),
    selectedId = null,
    events = [],
    revealed = 0,
  } = {}) {
    const width = mount.clientWidth;
    const height = mount.clientHeight;
    const latest = latestEvents(events, revealed);
    const candidates = [];
    visible.clear();

    for (const [id, item] of items) {
      const off = offSet.has(id);
      const severity = off ? 'failed' : (snapshot[id] ?? 'none');
      const event = latest.get(id);
      const affected = off || severity !== 'none' || Boolean(event);
      if (!affected) {
        item.button.classList.add('is-hidden');
        continue;
      }

      const anchor = anatomy.anchorFor(id, scratch);
      anchor.y += item.organ.targetHeight * 0.5;
      anchor.project(camera);
      const inFront = anchor.z < 1 && anchor.z > -1;
      const x = (anchor.x * 0.5 + 0.5) * width;
      const y = (-anchor.y * 0.5 + 0.5) * height;
      if (!inFront || x < -110 || x > width + 110 || y < -60 || y > height + 70) {
        item.button.classList.add('is-hidden');
        continue;
      }

      candidates.push({ id, item, x, y, severity, off, event });
    }

    candidates.sort((a, b) => a.y - b.y);
    const placed = [];

    for (const candidate of candidates) {
      const { id, item, severity, off, event } = candidate;
      let offset = 0;
      let guard = 0;
      while (
        guard < 10 &&
        placed.some(
          (other) =>
            Math.abs(other.x - candidate.x) < STACK_WIDTH &&
            Math.abs(other.y + other.offset - (candidate.y + offset)) < STACK_GAP,
        )
      ) {
        offset -= STACK_GAP;
        guard += 1;
      }
      placed.push({ x: candidate.x, y: candidate.y, offset });

      const state = dotState(severity, off);
      const key = `${state}|${event?.message ?? ''}|${selectedId === id}|${hoveredId === id}`;
      if (key !== item.lastKey) {
        item.lastKey = key;
        item.dot.dataset.state = state;
        item.button.dataset.state = state;
        item.button.dataset.severity = off ? 'off' : severity;
        item.button.classList.toggle('is-off', off);
        item.button.classList.toggle('is-selected', selectedId === id);
        item.button.classList.toggle('is-hovered', hoveredId === id);
        const label = statusLabel(severity, off);
        const message = event?.message ?? (off ? 'Taken offline.' : label);
        item.message.textContent = message;
        item.button.title = `${item.organ.name} — ${label}: ${message}`;
      }

      item.button.classList.remove('is-hidden');
      item.button.style.transform = `translate(-50%, -100%) translate(${candidate.x.toFixed(
        1,
      )}px, ${(candidate.y + offset).toFixed(1)}px)`;
      visible.add(id);
    }

    return visible;
  }

  return {
    update,
    ids: () => visible,
  };
}
