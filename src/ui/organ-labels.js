import * as THREE from 'three';
import { statusLabel, dotState } from './status.js';

/**
 * HTML labels projected from organ anchors. Only vital organs, selected,
 * hovered, offline or impaired organs are shown to keep the abdominal labels
 * from stacking up.
 */
export function createOrganLabels({ mount, organs, anatomy, camera, onSelect, onHover }) {
  mount.innerHTML = '';
  const items = new Map();
  const scratch = new THREE.Vector3();

  for (const organ of organs) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'organ-label is-hidden';
    button.dataset.id = organ.id;
    button.innerHTML = `<span class="label-dot" data-state="healthy"></span><span class="label-text">${organ.name}</span>`;
    button.addEventListener('click', () => onSelect(organ.id));
    button.addEventListener('pointerenter', () => onHover(organ.id));
    button.addEventListener('pointerleave', () => onHover(null));
    mount.append(button);
    items.set(organ.id, { organ, button, dot: button.querySelector('.label-dot'), last: '' });
  }

  let hoveredId = null;

  function update({ snapshot = {}, offSet = new Set(), selectedId = null, suppressed = new Set() } = {}) {
    const width = mount.clientWidth;
    const height = mount.clientHeight;

    for (const [id, item] of items) {
      if (suppressed.has(id)) {
        item.button.classList.add('is-hidden');
        continue;
      }
      const off = offSet.has(id);
      const severity = snapshot[id] ?? 'none';
      const important =
        item.organ.vital || off || severity !== 'none' || selectedId === id || hoveredId === id;

      if (!important) {
        item.button.classList.add('is-hidden');
        continue;
      }

      const anchor = anatomy.anchorFor(id, scratch);
      anchor.project(camera);
      const inFront = anchor.z < 1 && anchor.z > -1;
      const x = (anchor.x * 0.5 + 0.5) * width;
      const y = Math.min(height - 6, Math.max(30, (-anchor.y * 0.5 + 0.5) * height));
      const onScreen = inFront && x > -80 && x < width + 80 && y > -40 && y < height + 40;

      item.button.classList.toggle('is-hidden', !onScreen);
      if (!onScreen) continue;

      item.button.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      item.button.classList.toggle('is-selected', selectedId === id);
      item.button.classList.toggle('is-off', off);
      item.button.classList.toggle('is-hovered', hoveredId === id);
      const state = dotState(severity, off);
      if (item.last !== state) {
        item.last = state;
        item.dot.dataset.state = state;
        item.button.dataset.state = state;
        item.button.title = `${item.organ.name} — ${statusLabel(severity, off)}`;
      }
    }
  }

  function setHovered(id) {
    if (id === hoveredId) return;
    hoveredId = id;
    for (const [key, item] of items) item.button.classList.toggle('is-hovered', key === id);
  }

  return { update, setHovered };
}
