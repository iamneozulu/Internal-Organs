/**
 * Tiny observable store. State is replaced immutably on every set so
 * subscribers can compare references cheaply.
 */
export function createStore(initialState) {
  let state = Object.freeze({ ...initialState });
  const subscribers = new Set();

  function set(patch) {
    const next = Object.freeze({ ...state, ...patch });
    let changed = false;
    for (const key of Object.keys(next)) {
      if (next[key] !== state[key]) {
        changed = true;
        break;
      }
    }
    if (!changed) return state;
    const previous = state;
    state = next;
    for (const subscriber of subscribers) subscriber(state, previous);
    return state;
  }

  return {
    get: () => state,
    set,
    subscribe(fn) {
      subscribers.add(fn);
      return () => subscribers.delete(fn);
    },
  };
}
