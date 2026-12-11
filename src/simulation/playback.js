import { stateAt } from './engine.js';

export const PRESENTATION_MIN = 20;
export const PRESENTATION_MAX = 30;

/**
 * Rescales authored cascade times so every demonstration runs for roughly
 * 20–30 seconds regardless of how fast the underlying physiology resolves.
 * Relative spacing between events is preserved.
 */
export function presentEvents(nextEvents) {
  if (!nextEvents.length) return { events: [], duration: 0 };
  const rawDuration = Math.max(1e-3, nextEvents[nextEvents.length - 1].t);
  const target = Math.min(PRESENTATION_MAX, Math.max(PRESENTATION_MIN, rawDuration));
  const scale = target / rawDuration;
  return {
    events: nextEvents.map((event) => ({ ...event, t: event.t * scale })),
    duration: target,
  };
}

/**
 * Compressed playback of a resolved cascade. Presentation seconds are not
 * clinical seconds — every event carries the real-world timing in `real`.
 */
export function createPlayback({ onFrame, onEnd } = {}) {
  let events = [];
  let time = 0;
  let duration = 0;
  let playing = false;
  let speed = 1;

  function emit() {
    onFrame?.({
      ...stateAt(events, time),
      events,
      time,
      duration,
      playing,
      speed,
    });
  }

  function setEvents(nextEvents) {
    const presented = presentEvents(nextEvents);
    events = presented.events;
    duration = presented.duration;
    time = 0;
    playing = events.length > 0;
    emit();
  }

  function tick(dt) {
    if (!playing) return;
    time = Math.min(duration, time + dt * speed);
    if (time >= duration) {
      playing = false;
      onEnd?.();
    }
    emit();
  }

  function play() {
    if (!events.length) return;
    if (time >= duration) time = 0;
    playing = true;
    emit();
  }

  function pause() {
    playing = false;
    emit();
  }

  function restart() {
    if (!events.length) return;
    time = 0;
    playing = true;
    emit();
  }

  function seek(nextTime) {
    time = Math.max(0, Math.min(duration, nextTime));
    playing = false;
    emit();
  }

  function jumpToEnd() {
    if (!events.length) return;
    time = duration;
    playing = false;
    emit();
  }

  function setSpeed(nextSpeed) {
    speed = nextSpeed;
    emit();
  }

  function clear() {
    events = [];
    time = 0;
    duration = 0;
    playing = false;
    emit();
  }

  return {
    setEvents,
    tick,
    play,
    pause,
    restart,
    seek,
    jumpToEnd,
    setSpeed,
    clear,
    get time() {
      return time;
    },
    get duration() {
      return duration;
    },
    get playing() {
      return playing;
    },
    get events() {
      return events;
    },
  };
}
