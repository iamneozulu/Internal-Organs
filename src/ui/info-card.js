import { statusLabel, dotState } from './status.js';

const INTRO = `
  <div class="info-intro">
    <p class="eyebrow">How this works</p>
    <h2>One body,<br />interdependent systems</h2>
    <p class="lede">
      Every organ keeps another one alive. Select an organ to see what it does, then take it
      offline and watch the consequences unfold in order.
    </p>
    <ol class="steps">
      <li><span>1</span><p><strong>Select</strong> an organ from the list, the labels, or the model itself.</p></li>
      <li><span>2</span><p><strong>Read</strong> its responsibilities and the systems it supports.</p></li>
      <li><span>3</span><p><strong>Take it offline</strong> and follow the cascade timeline. Restore it at any time.</p></li>
    </ol>
    <div class="callout">
      <span class="callout-dot red"></span><span class="callout-dot blue"></span>
      <p>Particles show blood flow: <strong>red</strong> is oxygenated, <strong>blue</strong> is deoxygenated.</p>
    </div>
    <p class="footnote">
      Timings are clinically plausible but compressed for demonstration. Models are placeholders
      until custom assets are dropped into <code>public/models/</code>.
    </p>
  </div>
`;

/**
 * Right-hand detail card. The cascade panel mounts into the persistent
 * `cascadeHost` so re-rendering the organ copy never destroys the timeline.
 */
export function createInfoCard({ mount, onToggle }) {
  mount.innerHTML = `<div class="info-body"></div><div class="cascade-host"></div>`;
  const body = mount.querySelector('.info-body');
  const cascadeHost = mount.querySelector('.cascade-host');
  let currentId = null;
  let eventsSource = null;
  let eventsOrgan = null;
  let eventsRevealed = -1;

  function onBodyClick(event) {
    const button = event.target.closest('[data-action="toggle-organ"]');
    if (!button) return;
    onToggle(button.dataset.id);
  }
  body.addEventListener('click', onBodyClick);

  function render({ organ, severity = 'none', off = false, hasAsset = false, assetUrl = null } = {}) {
    eventsSource = null;
    eventsOrgan = null;
    eventsRevealed = -1;
    if (!organ) {
      currentId = null;
      body.innerHTML = INTRO;
      return;
    }

    currentId = organ.id;
    const state = dotState(severity, off);
    const label = statusLabel(severity, off);
    const assetLabel = hasAsset
      ? `Custom model${assetUrl ? ` · ${assetUrl.split('/').pop()}` : ''}`
      : `Placeholder · models/${organ.id}.glb`;

    body.innerHTML = `
      <div class="info-head">
        <div class="info-eyebrow">
          <span class="badge ${organ.vital ? 'badge-vital' : 'badge-support'}">
            ${organ.vital ? 'Vital' : 'Supporting'}
          </span>
          <span class="info-state" data-state="${state}">
            <span class="dot" data-state="${state}"></span>${label}
          </span>
        </div>
        <h2>${organ.name}</h2>
        <p class="lede">${organ.summary}</p>
      </div>

      <div class="section">
        <h3>Responsible for</h3>
        <ul class="responsibilities">
          ${organ.responsibilities.map((item) => `<li>${item}</li>`).join('')}
        </ul>
      </div>

      <div class="section">
        <h3>Supports</h3>
        <div class="chips">
          ${organ.supports.map((item) => `<span class="chip">${item}</span>`).join('')}
        </div>
      </div>

      <div class="meta-row"><span>Blood supply</span><span>${organ.bloodSupply}</span></div>
      <div class="meta-row"><span>3D model</span><span>${assetLabel}</span></div>

      <div class="section organ-activity">
        <h3>Failure timeline</h3>
        <ol class="organ-events" id="organ-events"></ol>
      </div>

      <button
        type="button"
        class="organ-toggle ${off ? 'is-restore' : ''}"
        data-action="toggle-organ"
        data-id="${organ.id}"
      >
        <span class="toggle-icon">${off ? '↺' : '⏻'}</span>
        ${off ? `Bring ${organ.name} back online` : `Take ${organ.name} offline`}
      </button>
      ${off ? '<p class="toggle-note">Offline. The cascade below shows what relies on it.</p>' : ''}
    `;
  }

  function updateStatus({ severity = 'none', off = false } = {}) {
    if (!currentId) return;
    const state = dotState(severity, off);
    const node = body.querySelector('.info-state');
    const dot = body.querySelector('.info-state .dot');
    if (node) {
      node.dataset.state = state;
      node.lastChild.textContent = statusLabel(severity, off);
    }
    if (dot) dot.dataset.state = state;
  }

  /** Per-organ slice of the cascade, revealed in step with playback. */
  function updateEvents({ organId, events = [], revealed = 0 } = {}) {
    if (!organId || organId !== currentId) return;
    const list = body.querySelector('#organ-events');
    if (!list) return;
    if (eventsSource === events && eventsOrgan === organId && eventsRevealed === revealed) {
      return;
    }
    eventsSource = events;
    eventsOrgan = organId;
    eventsRevealed = revealed;

    const mine = [];
    for (let index = 0; index < events.length; index += 1) {
      const event = events[index];
      if (event.target === 'organ' && event.id === organId) mine.push({ event, index });
    }

    if (!mine.length) {
      list.classList.add('is-empty');
      list.innerHTML = '<li class="organ-events-empty">No failures recorded for this organ.</li>';
      return;
    }

    list.classList.remove('is-empty');
    list.innerHTML = '';
    const fragment = document.createDocumentFragment();
    for (const { event, index } of mine) {
      const item = document.createElement('li');
      item.className = `organ-event sev-${event.severity}`;
      item.dataset.severity = event.severity;
      item.classList.toggle('is-revealed', index < revealed);
      item.innerHTML = `
        <span class="organ-event-time">${event.real || 'now'}</span>
        <span class="organ-event-msg">${event.message}</span>
      `;
      fragment.append(item);
    }
    list.append(fragment);
  }

  return {
    render,
    updateStatus,
    updateEvents,
    cascadeHost,
    get currentId() {
      return currentId;
    },
  };
}
