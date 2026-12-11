import test from 'node:test';
import assert from 'node:assert/strict';

import {
  PRESENTATION_MAX,
  PRESENTATION_MIN,
  createPlayback,
  presentEvents,
} from '../src/simulation/playback.js';

const event = (t, id, severity = 'severe') => ({
  t,
  target: 'system',
  id,
  severity,
  message: `${id} fails`,
  real: 'minutes',
});

test('short cascades are stretched into the presentation window', () => {
  const presented = presentEvents([event(0, 'a'), event(2, 'b'), event(6.4, 'c')]);
  assert.equal(presented.duration, PRESENTATION_MIN);
  assert.equal(presented.events.at(-1).t, PRESENTATION_MIN);
  assert.equal(presented.events[1].t, (2 / 6.4) * PRESENTATION_MIN);
});

test('long cascades are compressed into the presentation window', () => {
  const presented = presentEvents([event(0, 'a'), event(90, 'b')]);
  assert.equal(presented.duration, PRESENTATION_MAX);
  assert.equal(presented.events.at(-1).t, PRESENTATION_MAX);
});

test('medium cascades keep their authored duration', () => {
  const presented = presentEvents([event(0, 'a'), event(24, 'b')]);
  assert.equal(presented.duration, 24);
  assert.equal(presented.events.at(-1).t, 24);
});

test('empty cascades produce no playback', () => {
  assert.deepEqual(presentEvents([]), { events: [], duration: 0 });
});

test('playback emits frames, completes, and reports reveal counts', () => {
  const frames = [];
  let ended = 0;
  const playback = createPlayback({
    onFrame: (frame) => frames.push(frame),
    onEnd: () => {
      ended += 1;
    },
  });

  playback.setEvents([event(0, 'a'), event(4, 'b'), event(8, 'c')]);
  assert.equal(playback.duration, PRESENTATION_MIN);
  assert.equal(playback.playing, true);
  assert.equal(frames.at(-1).revealed, 1);

  for (let i = 0; i < 100 && playback.playing; i += 1) {
    playback.tick(0.25);
  }

  assert.equal(playback.playing, false);
  assert.equal(ended, 1);
  assert.equal(frames.at(-1).revealed, 3);
  assert.equal(frames.at(-1).time, playback.duration);
});

test('seek pauses and clamps to the presentation duration', () => {
  const playback = createPlayback();
  playback.setEvents([event(0, 'a'), event(5, 'b')]);
  playback.seek(999);
  assert.equal(playback.time, PRESENTATION_MIN);
  assert.equal(playback.playing, false);
});
