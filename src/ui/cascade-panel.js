import { ORGAN_BY_ID } from '../anatomy/organs.data.js';
import { SYSTEM_LABELS } from '../simulation/cascade/index.js';

function targetName(event) {
  return event.target === 'organ'
    ? (ORGAN_BY_ID[event.id]?.name ?? event.id)
    : (SYSTEM_LABELS[event.id] ?? event.id);
}

/**
 * Ordered cascade timeline. All events are shown up front but dimmed, then
 * revealed as playback reaches their simulated time.
 */
export function createCascadePanel({ mount }) {
  mount.innerHTML = `
    <section class="cascade" aria-label="Failure cascade">
      <header class="cascade-head">
        <div>
          <p class="eyebrow">Consequences</p>
          <h3>Failure cascade</h3>
        </div>
        <span class="cascade-count muted" id="cascade-count"></span>
      </header>
      <p class="cascade-now" id="cascade-now" role="status" aria-live="polite"></p>
      <ol class="timeline" id="timeline"></ol>
    </section>
  `;

  const countNode = mount.querySelector('#cascade-count');
  const nowNode = mount.querySelector('#cascade-now');
  const list = mount.querySelector('#timeline');
  let events = [];
  let lastRevealed = -1;

  function setEvents(nextEvents) {
    events = nextEvents;
    lastRevealed = -1;
    list.innerHTML = '';
    if (!events.length) {
      countNode.textContent = '';
      nowNode.textContent = 'All systems nominal — no organs offline.';
      mount.classList.add('is-idle');
      return;
    }
    mount.classList.remove('is-idle');

    const fragment = document.createDocumentFragment();
    for (const event of events) {
      const item = document.createElement('li');
      item.className = `event sev-${event.severity}`;
      item.dataset.severity = event.severity;
      item.innerHTML = `
        <span class="event-time">${event.real || 'now'}</span>
        <span class="event-rail"><span class="event-dot"></span></span>
        <span class="event-body">
          <span class="event-message">${event.message}</span>
          <span class="event-target">${targetName(event)} · ${event.severity}</span>
        </span>
      `;
      fragment.append(item);
    }
    list.append(fragment);
    countNode.textContent = `0 / ${events.length}`;
    nowNode.textContent = 'Cascade begins…';
  }

  function update(frame) {
    if (!events.length) return;
    const revealed = Math.min(frame.revealed, events.length);
    const done = revealed >= events.length;

    if (revealed !== lastRevealed) {
      lastRevealed = revealed;
      const items = list.children;
      for (let i = 0; i < items.length; i += 1) {
        items[i].classList.toggle('is-revealed', i < revealed);
      }
      countNode.textContent = `${revealed} / ${events.length}`;
      const latest = events[Math.max(0, revealed - 1)];
      nowNode.textContent = latest ? latest.message : 'Cascade begins…';
      nowNode.dataset.severity = latest?.severity ?? 'none';
    }

    if (done && !mount.classList.contains('is-done')) {
      mount.classList.add('is-done');
    } else if (!done) {
      mount.classList.remove('is-done');
    }
  }

  setEvents([]);
  return { setEvents, update };
}
