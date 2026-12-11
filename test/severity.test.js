import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SEVERITIES,
  atLeast,
  levelName,
  maxSeverity,
  rank,
} from '../src/simulation/severity.js';

test('severities form a monotonic lattice', () => {
  assert.deepEqual(SEVERITIES, ['none', 'mild', 'moderate', 'severe', 'critical', 'failed']);
  for (let i = 1; i < SEVERITIES.length; i += 1) {
    assert.ok(rank(SEVERITIES[i]) > rank(SEVERITIES[i - 1]));
  }
});

test('maxSeverity keeps the worse state and defaults sensibly', () => {
  assert.equal(maxSeverity('mild', 'critical'), 'critical');
  assert.equal(maxSeverity('failed', 'moderate'), 'failed');
  assert.equal(maxSeverity(undefined, 'severe'), 'severe');
  assert.equal(maxSeverity('none', 'none'), 'none');
});

test('atLeast compares ranks, not alphabetical order', () => {
  assert.equal(atLeast('severe', 'moderate'), true);
  assert.equal(atLeast('moderate', 'severe'), false);
  assert.equal(atLeast('failed', 'failed'), true);
  assert.equal(atLeast(undefined, 'mild'), false);
});

test('levelName clamps out-of-range indexes', () => {
  assert.equal(levelName(0), 'none');
  assert.equal(levelName(5), 'failed');
  assert.equal(levelName(-3), 'none');
  assert.equal(levelName(99), 'failed');
});
