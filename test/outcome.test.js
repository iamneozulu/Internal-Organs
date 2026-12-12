import test from 'node:test';
import assert from 'node:assert/strict';

import { ORGANS } from '../src/anatomy/organs.data.js';
import { EDGES } from '../src/simulation/cascade/index.js';
import { computeCascade, stateAt } from '../src/simulation/engine.js';
import { classifyOutcome } from '../src/simulation/outcome.js';

const labels = Object.fromEntries(ORGANS.map((organ) => [organ.id, organ.name]));
const organIds = ORGANS.map((organ) => organ.id);
const options = { edges: EDGES, labels, organIds };

const finalSystems = (organId) => {
  const { events, duration } = computeCascade([organId], options);
  return stateAt(events, duration + 1).systems;
};

test('no offline organ is reported stable', () => {
  const outcome = classifyOutcome({ systems: {}, offCount: 0 });
  assert.equal(outcome.id, 'stable');
  assert.equal(outcome.label, 'STABLE');
});

test('cardiac rhythm failure is classified as dead', () => {
  const outcome = classifyOutcome({
    systems: { 'cardiac-rhythm': 'failed', perfusion: 'critical' },
    offCount: 1,
  });
  assert.equal(outcome.id, 'dead');
  assert.equal(outcome.label, 'DEAD');
  assert.equal(outcome.tone, 'fatal');
});

test('failed circulation plus failed ventilation is dead', () => {
  const outcome = classifyOutcome({
    systems: { perfusion: 'failed', ventilation: 'failed' },
    offCount: 1,
  });
  assert.equal(outcome.id, 'dead');
});

test('cardiac rhythm critical is a cardiac arrest', () => {
  const outcome = classifyOutcome({
    systems: { 'cardiac-rhythm': 'critical' },
    offCount: 1,
  });
  assert.equal(outcome.id, 'arrest');
  assert.equal(outcome.label, 'CARDIAC ARREST');
});

test('severe consciousness loss is unconscious', () => {
  const outcome = classifyOutcome({
    systems: { consciousness: 'severe' },
    offCount: 1,
  });
  assert.equal(outcome.id, 'unconscious');
  assert.equal(outcome.label, 'UNCONSCIOUS');
});

test('a critical vital system is critical', () => {
  const outcome = classifyOutcome({
    systems: { oxygenation: 'critical', consciousness: 'mild' },
    offCount: 1,
  });
  assert.equal(outcome.id, 'critical');
});

test('non-vital failure is compensating, not fatal', () => {
  const outcome = classifyOutcome({
    systems: { digestion: 'moderate', absorption: 'mild' },
    offCount: 1,
  });
  assert.equal(outcome.id, 'compensating');
});

test('heart failure ends in a dead outcome', () => {
  const outcome = classifyOutcome({ systems: finalSystems('heart'), offCount: 1 });
  assert.equal(outcome.id, 'dead');
});

test('brain failure ends in a dead outcome', () => {
  const outcome = classifyOutcome({ systems: finalSystems('brain'), offCount: 1 });
  assert.equal(outcome.id, 'dead');
});

test('stomach failure never becomes dead', () => {
  const outcome = classifyOutcome({ systems: finalSystems('stomach'), offCount: 1 });
  assert.notEqual(outcome.id, 'dead');
  assert.notEqual(outcome.id, 'arrest');
  assert.equal(outcome.id, 'compensating');
});

test('gallbladder failure never becomes dead', () => {
  const outcome = classifyOutcome({ systems: finalSystems('gallbladder'), offCount: 1 });
  assert.notEqual(outcome.id, 'dead');
  assert.equal(outcome.id, 'compensating');
});
