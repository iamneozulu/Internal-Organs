import { classifyOutcome } from '../simulation/outcome.js';

/**
 * Large clinical-state overlay. It only updates when the classified state
 * changes, so the flash begins at the moment the cascade reaches each stage.
 */
export function createOutcomeOverlay({ mount }) {
  const label = mount.querySelector('.outcome-label');
  const detail = mount.querySelector('.outcome-detail');
  const closeButton = mount.querySelector('.outcome-close');
  let currentId = null;

  /** Hides the current card; the next state change brings it back on screen. */
  function dismiss() {
    mount.hidden = true;
  }

  closeButton?.addEventListener('click', dismiss);

  function update({ systems = {}, offCount = 0 } = {}) {
    const outcome = classifyOutcome({ systems, offCount });

    if (offCount === 0 || outcome.id === 'stable') {
      if (currentId !== null) {
        mount.hidden = true;
        mount.removeAttribute('data-outcome');
        currentId = null;
      }
      return;
    }

    if (outcome.id === currentId) return;

    currentId = outcome.id;
    mount.hidden = false;
    mount.dataset.outcome = outcome.id;
    mount.dataset.tone = outcome.tone;
    label.textContent = outcome.label;
    detail.textContent = outcome.detail;
  }

  function reset() {
    mount.hidden = true;
    mount.removeAttribute('data-outcome');
    currentId = null;
  }

  return { update, reset, dismiss, element: mount };
}
