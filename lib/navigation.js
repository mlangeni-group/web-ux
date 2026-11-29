import { ensureStylesheet } from './css.js';

ensureStylesheet('navigation.css');

export function scrollRestore(storageKey = 'webux-scroll') {
  if (typeof window === 'undefined') return { save() {}, restore() {}, destroy() {} };
  const save = () => {
    try { sessionStorage.setItem(storageKey, String(window.scrollY)); } catch {}
  };
  const restore = () => {
    try { window.scrollTo({ top: Number(sessionStorage.getItem(storageKey) || 0), behavior: 'instant' }); } catch {}
  };
  window.addEventListener('pagehide', save);
  window.addEventListener('pageshow', restore);
  return { save, restore, destroy() {
    window.removeEventListener('pagehide', save);
    window.removeEventListener('pageshow', restore);
  } };
}

export function setPageTitle(title, prefix = '') {
  if (typeof document === 'undefined') return;
  document.title = prefix ? `${prefix}${title}` : title;
}

export function routeTransition(callback, keyframes) {
  if (typeof document === 'undefined') return callback();
  const root = document.getElementById('app') || document.documentElement;
  return root.animate
    ? Promise.resolve(root.animate(keyframes || [{ opacity: 0.7 }, { opacity: 1 }], { duration: 180 }).finished).then(callback)
    : callback();
}

export function addBackToTop({ threshold = 400, label = 'Back to top' } = {}) {
  if (typeof document === 'undefined') return null;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'webux-back-to-top btn btn-primary';
  button.textContent = label;
  button.setAttribute('aria-label', label);
  button.hidden = true;
  button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  const handler = () => { button.hidden = window.scrollY < threshold; };
  window.addEventListener('scroll', handler, { passive: true });
  document.body.appendChild(button);
  handler();
  return { element: button, destroy() { window.removeEventListener('scroll', handler); button.remove(); } };
}
