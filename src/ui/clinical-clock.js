import { buildClock, formatElapsed } from '../simulation/clinical.js';

/**
 * Clinical-time HUD. Playback is compressed to 20–30 s, but the underlying
 * cascade takes seconds to days; this ticks through that real timescale.
 */
export function createClinicalClock({ mount }) {
  mount.innerHTML = `
    <span class="clock-pulse" aria-hidden="true"></span>
    <span class="clock-value">0 seconds elapsed</span>
  `;

  const value = mount.querySelector('.clock-value');
  let clock = null;
  let eventsRef = null;
  let last = '';

  function update(frame) {
    const active = frame.duration > 0 && frame.events.length > 0;
    mount.hidden = !active;
    if (!active) {
      clock = null;
      eventsRef = null;
      last = '';
      return;
    }

    if (eventsRef !== frame.events) {
      eventsRef = frame.events;
      clock = buildClock(frame.events);
      last = '';
    }

    const text = formatElapsed(clock.at(frame.time));
    if (text !== last) {
      last = text;
      value.textContent = text;
    }
  }

  return { update };
}
