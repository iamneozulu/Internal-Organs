import { icon } from '../util/dom.js';

/**
 * Minimal transport for the compressed cascade: play/pause and a scrubber.
 * Restart/skip/speed live in the playback core for tests and embeds, but the
 * demo UI deliberately keeps only what a viewer needs.
 */
export function createPlaybackBar({ mount, actions }) {
  mount.innerHTML = `
    <button type="button" class="pb-btn pb-play" data-act="toggle" aria-label="Pause cascade" title="Play / pause">${icon('pause', 16)}</button>
    <div class="pb-track">
      <div class="pb-fill"></div>
      <input class="pb-range" type="range" min="0" max="10" step="0.01" value="0" aria-label="Cascade progress" />
    </div>
    <span class="pb-time">0.0s</span>
  `;

  const range = mount.querySelector('.pb-range');
  const fill = mount.querySelector('.pb-fill');
  const timeNode = mount.querySelector('.pb-time');
  const playButton = mount.querySelector('[data-act="toggle"]');
  let lastPlaying = null;
  let lastTime = -1;

  mount.addEventListener('click', (event) => {
    const button = event.target.closest('[data-act]');
    if (!button) return;
    if (button.dataset.act === 'toggle') actions.toggle();
  });

  range.addEventListener('pointerdown', () => actions.pause());
  range.addEventListener('input', () => actions.seek(Number(range.value)));

  function update(frame) {
    const visible = frame.duration > 0 && frame.events.length > 0;
    mount.hidden = !visible;
    if (!visible) return;

    if (Math.abs(frame.time - lastTime) > 0.005) {
      lastTime = frame.time;
      range.max = String(frame.duration);
      range.value = String(frame.time);
      const percent = frame.duration ? (frame.time / frame.duration) * 100 : 0;
      fill.style.width = `${percent}%`;
      timeNode.textContent = `+${frame.time.toFixed(1)}s`;
    }

    if (frame.playing !== lastPlaying) {
      lastPlaying = frame.playing;
      playButton.innerHTML = icon(frame.playing ? 'pause' : 'play', 16);
      playButton.setAttribute('aria-label', frame.playing ? 'Pause cascade' : 'Play cascade');
    }
  }

  return { update };
}
