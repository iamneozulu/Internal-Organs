import { el, icon } from '../util/dom.js';
import { statusLabel, dotState } from './status.js';

/**
 * Left-hand organ list. Rows select an organ; the power button toggles it.
 * Rebuilt once, then only classes/labels update as the cascade reveals.
 */
export function createOrganList({ mount, organs, onSelect, onToggle, onHover }) {
  mount.innerHTML = '';
  const rows = new Map();
  const countNode = document.querySelector('#organ-count');

  const groups = [
    { title: 'Vital', items: organs.filter((organ) => organ.vital) },
    { title: 'Supporting', items: organs.filter((organ) => !organ.vital) },
  ];
  if (countNode) countNode.textContent = `${organs.length} organs`;

  for (const group of groups) {
    const section = el('section', { class: 'organ-group' }, [
      el('div', { class: 'group-head' }, [
        el('span', { text: group.title }),
        el('span', { class: 'group-count', text: String(group.items.length) }),
      ]),
    ]);

    for (const organ of group.items) {
      const row = el('div', {
        class: 'organ-row',
        role: 'button',
        tabindex: '0',
        dataset: { id: organ.id },
        'aria-label': `Select ${organ.name}`,
      });

      const dot = el('span', { class: 'row-dot', dataset: { state: 'healthy' } });
      const name = el('span', { class: 'row-name', text: organ.name });
      const state = el('span', { class: 'row-state', text: 'Nominal' });
      const power = el('button', {
        class: 'row-power',
        type: 'button',
        'aria-label': `Take ${organ.name} offline`,
        title: `Take ${organ.name} offline`,
        html: icon('power', 15),
      });

      row.append(dot, el('span', { class: 'row-text' }, [name, state]), power);
      section.append(row);

      row.addEventListener('click', (event) => {
        if (event.target.closest('.row-power')) return;
        onSelect(organ.id);
      });
      row.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelect(organ.id);
        }
      });
      row.addEventListener('mouseenter', () => onHover(organ.id));
      row.addEventListener('mouseleave', () => onHover(null));
      power.addEventListener('click', (event) => {
        event.stopPropagation();
        onToggle(organ.id);
      });

      rows.set(organ.id, { row, dot, state, power, organ });
    }

    mount.append(section);
  }

  function render(snapshot = {}, offSet = new Set(), selectedId = null) {
    for (const [id, item] of rows) {
      const off = offSet.has(id);
      const severity = snapshot[id] ?? 'none';
      const label = statusLabel(severity, off);
      const state = dotState(severity, off);

      item.dot.dataset.state = state;
      item.state.textContent = label;
      item.row.dataset.state = state;
      item.row.classList.toggle('is-selected', id === selectedId);
      item.row.classList.toggle('is-off', off);
      item.power.classList.toggle('is-on', off);
      item.power.setAttribute('aria-pressed', String(off));
      item.power.setAttribute(
        'aria-label',
        off ? `Bring ${item.organ.name} online` : `Take ${item.organ.name} offline`,
      );
      item.power.title = off
        ? `Bring ${item.organ.name} online`
        : `Take ${item.organ.name} offline`;
    }
  }

  return { render };
}
