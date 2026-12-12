import * as THREE from 'three';
import { rank } from '../simulation/severity.js';
import { statusLabel, dotState } from './status.js';

const STACK_GAP = 26;
const STACK_WIDTH = 84;
const MOBILE_MAX_MARKERS = 4;

/**
 * Failure chips anchored above affected organs. Every affected organ gets one
 * on desktop; compact screens keep the four most important chips and collapse
 * the rest into a selectable "+N more" chip.
 */
export function createOrganMarkers({
  mount,
  organs,
  anatomy,
  camera,
  onSelect,
  onHover,
  onOverflow,
}) {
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

  const overflow = document.createElement('button');
  overflow.type = 'button';
  overflow.className = 'organ-marker marker-overflow is-hidden';
  overflow.setAttribute('aria-label', 'Show all affected organs');
  overflow.innerHTML = `
    <span class="marker-dot" data-state="moderate"></span>
    <span class="marker-text">
      <span class="marker-name"></span>
      <span class="marker-msg">affected organs</span>
    </span>
  `;
  overflow.addEventListener('click', () => onOverflow?.());
  mount.append(overflow);
  const overflowName = overflow.querySelector('.marker-name');

  function latestEvents(events, revealed) {
    const latest = new Map();
    const limit = Math.max(0, Math.min(events.length, revealed));
    for (let i = 0; i < limit; i += 1) {
      const event = events[i];
      if (event.target === 'organ') latest.set(event.id, event);
    }
    return latest;
  }

  function priorityFor(id, item, severity, selectedId, off) {
    const severityRank = rank(severity);
    return (
      (selectedId === id ? 100 : 0) +
      (item.organ.vital ? 20 : 0) +
      severityRank * 2 +
      (off ? 3 : 0)
    );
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
    const compact = width > 0 && (width <= 520 || height <= 520);
    const minY = compact ? 54 : 58;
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
      const y = Math.min(height - 12, Math.max(minY, (-anchor.y * 0.5 + 0.5) * height));
      if (!inFront || x < -110 || x > width + 110 || y < -60 || y > height + 70) {
        item.button.classList.add('is-hidden');
        continue;
      }

      candidates.push({
        id,
        item,
        x,
        y,
        severity,
        off,
        event,
        height: item.button.offsetHeight || 40,
        priority: priorityFor(id, item, severity, selectedId, off),
      });
    }

    const maxVisible = compact ? MOBILE_MAX_MARKERS : Infinity;
    const ranked = [...candidates].sort((a, b) => b.priority - a.priority || a.y - b.y);
    const shown = ranked.slice(0, maxVisible);
    const hiddenCount = Math.max(0, candidates.length - shown.length);

    shown.sort((a, b) => a.y - b.y);
    const placed = [];

    for (const candidate of shown) {
      const { id, item, severity, off, event } = candidate;
      let offset = 0;
      let guard = 0;
      while (
        guard < 10 &&
        placed.some((other) => {
          if (Math.abs(other.x - candidate.x) >= STACK_WIDTH) return false;
          const otherBottom = other.y + other.offset;
          const bottom = candidate.y + offset;
          const otherCentre = otherBottom - other.height / 2;
          const centre = bottom - candidate.height / 2;
          return Math.abs(otherCentre - centre) < (other.height + candidate.height) / 2 + 4;
        })
      ) {
        offset -= STACK_GAP;
        guard += 1;
      }
      placed.push({ x: candidate.x, y: candidate.y, offset, height: candidate.height });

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

      const finalY = Math.max(minY, candidate.y + offset);
      item.button.classList.remove('is-hidden');
      item.button.style.transform = `translate(-50%, -100%) translate(${candidate.x.toFixed(
        1,
      )}px, ${finalY.toFixed(1)}px)`;
      visible.add(id);
    }

    const shownIds = new Set(shown.map((candidate) => candidate.id));
    for (const [id, item] of items) {
      if (!shownIds.has(id)) item.button.classList.add('is-hidden');
    }

    // Hidden markers still suppress their organ labels; the +N chip opens the
    // full organ list so every affected organ remains reachable.
    for (const candidate of candidates) visible.add(candidate.id);

    overflow.classList.toggle('is-hidden', hiddenCount === 0);
    if (hiddenCount > 0) {
      overflowName.textContent = `+${hiddenCount} more`;
      overflow.title = `${hiddenCount} more affected organs — open the organ list`;
    }

    return visible;
  }

  return {
    update,
    ids: () => visible,
  };
}
