import test from 'node:test';
import assert from 'node:assert/strict';

import { ORGANS } from '../src/anatomy/organs.data.js';
import { EDGES, SYSTEM_IDS } from '../src/simulation/cascade/index.js';
import { computeCascade, stateAt, validateCascade } from '../src/simulation/engine.js';
import { rank } from '../src/simulation/severity.js';

const organIds = ORGANS.map((organ) => organ.id);
const labels = Object.fromEntries(ORGANS.map((organ) => [organ.id, organ.name]));
const options = { edges: EDGES, labels, organIds };

test('cascade graph is internally consistent', () => {
  assert.deepEqual(validateCascade({ edges: EDGES, organIds, systemIds: SYSTEM_IDS }), []);
  assert.ok(EDGES.length > 40);
  assert.ok(SYSTEM_IDS.length > 20);
});

test('heart failure propagates to perfusion, brain and consciousness in order', () => {
  const result = computeCascade(['heart'], options);
  const byTemp = (predicate) => result.events.filter(predicate);

  const heartFailed = result.events.find((event) => event.target === 'organ' && event.id === 'heart');
  const perfusion = result.events.find((event) => event.id === 'perfusion');
  const brainCritical = result.events.find(
    (event) => event.target === 'organ' && event.id === 'brain' && event.severity === 'critical',
  );
  const consciousness = result.events.find((event) => event.id === 'consciousness');

  assert.equal(heartFailed.t, 0);
  assert.equal(heartFailed.kind, 'manual');
  assert.ok(perfusion.t > heartFailed.t);
  assert.ok(brainCritical.t > perfusion.t);
  assert.ok(consciousness.t > brainCritical.t);
  assert.ok(byTemp((event) => event.target === 'system').length >= 3);
});

test('events are ordered and severity never decreases for a target', () => {
  for (const organId of organIds) {
    const { events } = computeCascade([organId], options);

    for (let i = 1; i < events.length; i += 1) {
      assert.ok(events[i].t >= events[i - 1].t, `${organId}: events out of order`);
      assert.ok(Number.isFinite(events[i].t), `${organId}: non-finite event time`);
    }

    const seen = new Map();
    for (const event of events) {
      const key = `${event.target}:${event.id}`;
      const previous = seen.get(key) ?? -1;
      assert.ok(
        rank(event.severity) >= previous,
        `${organId}: severity decreased for ${key} (${previous} → ${event.severity})`,
      );
      seen.set(key, rank(event.severity));
    }
  }
});

test('each organ failure resolves to a finite, non-empty cascade', () => {
  for (const organId of organIds) {
    const result = computeCascade([organId], options);
    assert.ok(result.events.length >= 2, `${organId} has no consequences`);
    assert.ok(result.duration > 0 && Number.isFinite(result.duration));
    assert.equal(result.organs[organId], 'failed');
  }
});

test('computeCascade is deterministic', () => {
  const first = computeCascade(['lungs', 'kidneys'], options);
  const second = computeCascade(['lungs', 'kidneys'], options);
  assert.deepEqual(first.events, second.events);
  assert.deepEqual(first.organs, second.organs);
  assert.deepEqual(first.systems, second.systems);
});

test('stateAt only reveals events at or before the requested time', () => {
  const { events, duration } = computeCascade(['kidneys'], options);

  const start = stateAt(events, 0);
  assert.ok(start.revealed >= 1);
  assert.ok(start.revealed < events.length);
  assert.equal(start.organs.kidneys, 'failed');

  const end = stateAt(events, duration + 1);
  assert.equal(end.revealed, events.length);
  assert.ok(end.systems.filtration);
  assert.ok(rank(end.systems.filtration) >= rank('severe'));

  for (let i = 1; i <= events.length; i += 1) {
    const frame = stateAt(events, events[i - 1].t);
    assert.ok(frame.revealed >= i);
  }
});

test('unknown organ ids are ignored by the resolver', () => {
  const result = computeCascade(['not-an-organ'], options);
  assert.equal(result.events.length, 0);
  assert.equal(result.duration, 0);
});
