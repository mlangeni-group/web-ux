let liveSequence = 0;
const liveRegions = new Map();
const shortcuts = new Map();

function resolveElement(target) {
  if (typeof target === 'string') return document.querySelector(target);
  return target || null;
}

export function getLiveRegion(priority = 'polite') {
  if (typeof document === 'undefined') return null;
  if (!['polite', 'assertive'].includes(priority)) throw new TypeError('Live region priority must be polite or assertive.');
  if (!liveRegions.has(priority)) {
    const region = document.createElement('div');
    region.className = 'visually-hidden';
    region.setAttribute('role', priority === 'assertive' ? 'alert' : 'status');
    region.setAttribute('aria-live', priority);
    region.setAttribute('aria-atomic', 'true');
    document.body.appendChild(region);
    liveRegions.set(priority, region);
  }
  return liveRegions.get(priority);
}

export function announce(message, priority = 'polite') {
  const region = getLiveRegion(priority);
  if (!region) return;
  region.textContent = '';
  window.requestAnimationFrame(() => { region.textContent = String(message); });
}

export function trapFocus(container) {
  const root = resolveElement(container);
  if (!root) throw new Error('Focus trap container was not found.');
  const previouslyFocused = document.activeElement;
  const selector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const getFocusable = () => [...root.querySelectorAll(selector)].filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
  const handler = event => {
    if (event.key !== 'Tab') return;
    const items = getFocusable();
    if (!items.length) { event.preventDefault(); return; }
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };
  root.addEventListener('keydown', handler);
  const first = getFocusable()[0];
  if (first) first.focus();
  else root.focus();
  return {
    restore() {
      root.removeEventListener('keydown', handler);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    },
  };
}

export function addShortcut(combo, handler, options = {}) {
  if (typeof combo !== 'string' || typeof handler !== 'function') throw new TypeError('A shortcut combo and handler are required.');
  const target = options.target ? resolveElement(options.target) : document;
  if (!target) throw new Error('Shortcut target was not found.');
  const normalized = combo.toLowerCase().split('+').map(part => part.trim()).sort().join('+');
  const listener = event => {
    const parts = [];
    if (event.ctrlKey) parts.push('ctrl');
    if (event.metaKey) parts.push('meta');
    if (event.altKey) parts.push('alt');
    if (event.shiftKey) parts.push('shift');
    parts.push(event.key.toLowerCase());
    if (parts.sort().join('+') === normalized) {
      event.preventDefault();
      handler(event);
    }
  };
  liveSequence += 1;
  const id = options.id || `webux-shortcut-${liveSequence}`;
  target.addEventListener('keydown', listener);
  shortcuts.set(id, { target, listener });
  return () => removeShortcut(id);
}

export function removeShortcut(id) {
  const shortcut = shortcuts.get(id);
  if (!shortcut) return false;
  shortcut.target.removeEventListener('keydown', shortcut.listener);
  shortcuts.delete(id);
  return true;
}

export function setInert(container, inert) {
  const root = resolveElement(container);
  if (!root) throw new Error('Inert target was not found.');
  root.inert = Boolean(inert);
  if (inert) root.setAttribute('aria-hidden', 'true');
  else root.removeAttribute('aria-hidden');
}

export function addSkipLink(target = 'main', label = 'Skip to main content') {
  if (typeof document === 'undefined') return null;
  const link = document.createElement('a');
  link.className = 'visually-hidden-focusable';
  link.href = target.startsWith('#') ? target : `#${target}`;
  link.textContent = label;
  link.addEventListener('click', () => {
    const destination = resolveElement(target);
    if (destination) {
      destination.tabIndex = -1;
      destination.focus();
    }
  });
  document.body.prepend(link);
  return link;
}
