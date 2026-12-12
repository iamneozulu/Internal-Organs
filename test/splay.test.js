import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SPLAY_CENTER,
  buildSplayMap,
  loopWeight,
  splayedPosition,
  splayDistanceFor,
  splayOffset,
  splayPoint,
} from '../src/util/splay.js';

const close = (value, expected, epsilon = 1e-9) =>
  assert.ok(Math.abs(value - expected) <= epsilon, `${value} !== ${expected}`);

test('authored splay offsets are used verbatim', () => {
  const offset = splayOffset({ id: 'heart', position: [0.1, 1.2, 0.2], splay: [0.2, 0, 0.3] });
  assert.deepEqual(offset, [0.2, 0, 0.3]);
});

test('authored splay positions are converted to offsets', () => {
  const offset = splayOffset({
    id: 'heart',
    position: [0.1, 1.2, 0.2],
    splayPosition: [0.4, 1.3, -0.1],
  });
  const expected = [0.30000000000000004, 0.10000000000000009, -0.30000000000000004];
  offset.forEach((value, index) => close(value, expected[index]));
});

test('new organs get a radial fallback so they still separate', () => {
  const left = splayOffset({ position: [-0.3, 1.2, 0] });
  const right = splayOffset({ position: [0.3, 1.2, 0] });
  assert.ok(Math.hypot(...left) > 0.1);
  assert.ok(Math.hypot(...right) > 0.1);
  assert.ok(left[0] < 0 && right[0] > 0);

  const centre = splayOffset({ position: SPLAY_CENTER });
  assert.deepEqual(centre, [0, 0, 0.18]);
});

test('splay offsets are keyed by organ id', () => {
  const map = buildSplayMap([
    { id: 'heart', splay: [0.1, 0, 0.2] },
    { id: 'brain', position: [0, 1.6, 0] },
  ]);
  assert.deepEqual(map.get('heart'), [0.1, 0, 0.2]);
  assert.notDeepEqual(map.get('brain'), [0.1, 0, 0.2]);
});

test('portrait viewports pull the splay camera back to fit the spread', () => {
  const desktop = splayDistanceFor(1.2);
  const portrait = splayDistanceFor(0.5);
  assert.equal(desktop, 3.05);
  assert.ok(portrait > desktop);
  assert.ok(splayDistanceFor(0.5) > splayDistanceFor(0.75));
});

test('splayedPosition interpolates and clamps the amount', () => {
  const position = [0, 1, 0];
  const offset = [0.4, 0, -0.2];
  assert.deepEqual(splayedPosition(position, offset, 0), [0, 1, 0]);
  assert.deepEqual(splayedPosition(position, offset, 1), [0.4, 1, -0.2]);
  assert.deepEqual(splayedPosition(position, offset, 2), [0.4, 1, -0.2]);

  const half = splayedPosition(position, offset, 0.5);
  close(half[0], 0.2);
  close(half[2], -0.1);
});

test('loopWeight pins both heart endpoints and follows the organ in between', () => {
  close(loopWeight(0), 0);
  close(loopWeight(1), 0);
  close(loopWeight(0.5), 1);
  assert.ok(loopWeight(0.35) > 0.9);
  assert.ok(loopWeight(0.85) < 0.5);
});

test('splayPoint blends the heart and organ offsets by weight', () => {
  const point = [1, 2, 3];
  const heart = [0.2, 0, 0.4];
  const organ = [-0.2, 0.1, -0.4];

  assert.deepEqual(splayPoint(point, heart, organ, 0), [1.2, 2, 3.4]);
  assert.deepEqual(splayPoint(point, heart, organ, 1), [0.8, 2.1, 2.6]);

  const half = splayPoint(point, heart, organ, 0.5);
  close(half[0], 1);
  close(half[1], 2.05);
  close(half[2], 3);
});
