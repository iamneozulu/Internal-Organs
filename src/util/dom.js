export const qs = (selector, root = document) => root.querySelector(selector);

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key === 'html') node.innerHTML = value;
    else if (key === 'text') node.textContent = value;
    else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else node.setAttribute(key, value === true ? '' : value);
  }
  for (const child of [].concat(children)) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function setPressed(button, pressed) {
  button.setAttribute('aria-pressed', String(Boolean(pressed)));
}

export function onlyDigits(value) {
  return String(value).replace(/[^\d]/g, '');
}

/**
 * Build a small inline SVG icon. Kept text-based so no icon dependency is needed.
 */
export function icon(name, size = 16) {
  const paths = {
    power: '<path d="M8 1v6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M4.2 3.4a6 6 0 1 0 7.6 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    play: '<path d="M5 3.2v9.6L13 8 5 3.2Z" fill="currentColor"/>',
    pause: '<path d="M5 3h2.4v10H5zM8.6 3H11v10H8.6z" fill="currentColor"/>',
    restart: '<path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.2" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M3 2.6V6h3.4" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    end: '<path d="M3 3.5v9L9.5 8 3 3.5Z" fill="currentColor"/><path d="M11 3.5h2v9h-2z" fill="currentColor"/>',
  };
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 16 16" aria-hidden="true" fill="none">${paths[name] ?? ''}</svg>`;
}
