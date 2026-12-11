import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CLINICAL_SECONDS,
  buildClock,
  clinicalSeconds,
  formatElapsed,
} from '../src/simulation/clinical.js';
import { EDGES } from '../src/simulation/cascade/index.js';

test('every authored cascade timing has a clinical mapping', () => {
  const missing = [...new Set(EDGES.map((edge) => edge.real).filter(Boolean))].filter(
    (real) => !(real in CLINICAL_SECONDS),
  );
  assert.deepEqual(missing, []);
});

test('clinicalSeconds falls back by unit instead of freezing at zero', () => {
  assert.equal(clinicalSeconds('now'), 0);
  assert.equal(clinicalSeconds('~5–10 min'), 450);
  assert.ok(clinicalSeconds('about two hours') > 0);
  assert.ok(clinicalSeconds('several days') > 0);
  assert.equal(clinicalSeconds('unknown'), 0);
});

test('the clock interpolates between events and stays monotonic', () => {
  const clock = buildClock([
    { t: 0, real: 'now' },
    { t: 10, real: '~5–10 min' },
    { t: 20, real: 'hours' },
  ]);

  assert.equal(clock.at(0), 0);
  assert.equal(clock.at(10), 450);
  assert.equal(clock.at(20), 14_400);
  assert.equal(clock.at(999), 14_400);

  const middle = clock.at(15);
  assert.ok(middle > 450 && middle < 14_400);

  let previous = -1;
  for (let t = 0; t <= 20; t += 0.25) {
    const seconds = clock.at(t);
    assert.ok(seconds >= previous, `clock went backwards at t=${t}`);
    previous = seconds;
  }
});

test('out-of-order copy cannot move the clock backwards', () => {
  const clock = buildClock([
    { t: 0, real: 'hours' },
    { t: 5, real: 'seconds' },
    { t: 10, real: 'days' },
  ]);

  assert.equal(clock.at(5), 14_400);
  assert.equal(clock.at(10), 172_800);
});

test('formatElapsed uses human units', () => {
  assert.equal(formatElapsed(0), '0 seconds elapsed');
  assert.equal(formatElapsed(1), '1 second elapsed');
  assert.equal(formatElapsed(40), '40 seconds elapsed');
  assert.equal(formatElapsed(60), '1 minute elapsed');
  assert.equal(formatElapsed(120), '2 minutes elapsed');
  assert.equal(formatElapsed(7_200), '2 hours elapsed');
  assert.equal(formatElapsed(172_800), '2 days elapsed');
  assert.equal(formatElapsed(31_536_000), '1 year elapsed');
});
