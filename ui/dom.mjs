/** Small DOM helpers: agent/project text is never interpreted as HTML. */
export function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (value == null) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key in node && !key.startsWith('aria') && key !== 'role') node[key] = value;
    else if (key.startsWith('aria')) node.setAttribute(key, String(value));
    else if (value !== false) node.setAttribute(key, value === true ? '' : String(value));
  }
  node.append(...children.flat(Infinity).filter(child => child != null && child !== false));
  return node;
}

export function icon(name, size = 20) {
  const agentFile = { claude: 'claude.svg', codex: 'codex.png' }[name];
  return el('img', {
    class: agentFile ? `icon agent-icon agent-icon-${name}` : 'icon',
    src: new URL(agentFile ? `../assets/agents/${agentFile}` : `../assets/icons/${name}.svg`, import.meta.url).href, alt: '',
    width: size, height: size, 'aria-hidden': 'true', draggable: false,
  });
}

export function button(label, handler, { name, className = '', ...attributes } = {}) {
  return el('button', {
    type: 'button', class: className, onclick: handler, ...attributes,
  }, name ? icon(name) : null, el('span', { text: label }));
}

export function timeLabel(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

export function showError(error, target) {
  target.textContent = error?.message || String(error || 'Die Aktion konnte nicht abgeschlossen werden.');
  target.hidden = false;
}
