import { SEVERITIES, levelName, rank } from './severity.js';

class MinHeap {
  constructor() {
    this.items = [];
    this.sequence = 0;
  }

  push(item) {
    item.order = this.sequence += 1;
    this.items.push(item);
    let index = this.items.length - 1;
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (this.items[parent].time <= this.items[index].time) break;
      [this.items[parent], this.items[index]] = [this.items[index], this.items[parent]];
      index = parent;
    }
  }

  pop() {
    if (this.items.length === 0) return null;
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length && last) {
      this.items[0] = last;
      let index = 0;
      for (;;) {
        const left = index * 2 + 1;
        const right = left + 1;
        let smallest = index;
        if (left < this.items.length && this.items[left].time < this.items[smallest].time) {
          smallest = left;
        }
        if (right < this.items.length && this.items[right].time < this.items[smallest].time) {
          smallest = right;
        }
        if (smallest === index) break;
        [this.items[smallest], this.items[index]] = [this.items[index], this.items[smallest]];
        index = smallest;
      }
    }
    return top;
  }

  get size() {
    return this.items.length;
  }
}

function createFactState() {
  return { since: new Float64Array(SEVERITIES.length).fill(Infinity), severity: 'none' };
}

/**
 * Resolves the earliest time each fact (organ/system severity) becomes true.
 * Edges are declarative: when all conditions hold, the effect happens `after`
 * seconds later. The min-heap makes the result deterministic and handles
 * parallel cascades without ordering hacks.
 */
export function computeCascade(offOrgans = [], { edges = [], labels = {}, organIds = [] } = {}) {
  const organs = new Map();
  const systems = new Map();
  const events = [];
  const heap = new MinHeap();
  const organSet = new Set(organIds);

  function stateFor(scope, id) {
    const map = scope === 'organs' ? organs : systems;
    if (!map.has(id)) map.set(id, createFactState());
    return map.get(id);
  }

  function recordFact(scope, id, level, time, detail) {
    const state = stateFor(scope, id);
    let advanced = false;
    for (let i = 1; i <= level; i += 1) {
      if (state.since[i] === Infinity) {
        state.since[i] = time;
        advanced = true;
      }
    }
    if (!advanced) return;
    state.severity = levelName(Math.max(rank(state.severity), level));
    events.push({
      t: time,
      target: scope === 'organs' ? 'organ' : 'system',
      id,
      severity: levelName(level),
      ...detail,
    });

    // New facts can unlock edges; push every edge whose conditions are now met.
    for (const edge of edges) {
      let conditionTime = 0;
      let ready = true;
      for (const condition of edge.when ?? []) {
        const condScope = condition.organ ? 'organs' : 'systems';
        const condId = condition.organ ?? condition.system;
        const condState = (condScope === 'organs' ? organs : systems).get(condId);
        const since = condState?.since[rank(condition.atLeast)];
        if (since == null || !Number.isFinite(since)) {
          ready = false;
          break;
        }
        conditionTime = Math.max(conditionTime, since);
      }
      if (!ready) continue;
      const targetScope = edge.effect.organ ? 'organs' : 'systems';
      const targetId = edge.effect.organ ?? edge.effect.system;
      heap.push({
        time: conditionTime + (edge.after ?? 1),
        targetScope,
        targetId,
        level: rank(edge.effect.set),
        edge,
      });
    }
  }

  // Baseline: each manually disabled organ is failed at t=0.
  for (const id of offOrgans) {
    if (organIds.length && !organSet.has(id)) continue;
    recordFact('organs', id, rank('failed'), 0, {
      kind: 'manual',
      message: `${labels[id] ?? id} taken offline.`,
      real: 'now',
      edgeId: null,
    });
  }

  let guard = 0;
  while (heap.size > 0 && guard < 5000) {
    guard += 1;
    const candidate = heap.pop();
    const state = stateFor(candidate.targetScope, candidate.targetId);
    if (state.since[candidate.level] <= candidate.time) continue;

    recordFact(candidate.targetScope, candidate.targetId, candidate.level, candidate.time, {
      kind: 'cascade',
      message: candidate.edge.message,
      real: candidate.edge.real ?? '',
      edgeId: candidate.edge.id,
    });
  }

  events.sort((a, b) => a.t - b.t);
  const duration = events.reduce((max, event) => Math.max(max, event.t), 0);

  const toSeverityObject = (map) =>
    Object.fromEntries([...map.entries()].map(([id, state]) => [id, state.severity]));

  return {
    events,
    organs: toSeverityObject(organs),
    systems: toSeverityObject(systems),
    duration,
  };
}

/** Snapshot of the world at a playback time, used every frame. */
export function stateAt(events, time) {
  const organs = {};
  const systems = {};
  let revealed = 0;
  for (const event of events) {
    if (event.t > time + 1e-6) break;
    revealed += 1;
    const map = event.target === 'organ' ? organs : systems;
    if (rank(event.severity) > rank(map[event.id])) map[event.id] = event.severity;
  }
  return { organs, systems, revealed };
}

/** Authoring guard used by tests; returns a list of human-readable problems. */
export function validateCascade({ edges, organIds, systemIds }) {
  const problems = [];
  const seen = new Set();
  const organs = new Set(organIds);
  const systems = new Set(systemIds);

  for (const edge of edges) {
    if (!edge.id) problems.push('Edge without an id.');
    if (seen.has(edge.id)) problems.push(`Duplicate edge id: ${edge.id}`);
    seen.add(edge.id);

    if (!edge.effect?.set || !SEVERITIES.includes(edge.effect.set)) {
      problems.push(`Edge ${edge.id} has an invalid effect severity.`);
    }
    if (edge.effect?.organ && !organs.has(edge.effect.organ)) {
      problems.push(`Edge ${edge.id} targets unknown organ: ${edge.effect.organ}`);
    }
    if (edge.effect?.system && !systems.has(edge.effect.system)) {
      problems.push(`Edge ${edge.id} targets unknown system: ${edge.effect.system}`);
    }
    for (const condition of edge.when ?? []) {
      if (!SEVERITIES.includes(condition.atLeast)) {
        problems.push(`Edge ${edge.id} has an invalid condition severity.`);
      }
      if (condition.organ && !organs.has(condition.organ)) {
        problems.push(`Edge ${edge.id} requires unknown organ: ${condition.organ}`);
      }
      if (condition.system && !systems.has(condition.system)) {
        problems.push(`Edge ${edge.id} requires unknown system: ${condition.system}`);
      }
      if (!condition.organ && !condition.system) {
        problems.push(`Edge ${edge.id} has a condition with no target.`);
      }
    }
  }
  return problems;
}
