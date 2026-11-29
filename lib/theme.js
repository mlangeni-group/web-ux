import { ensureStylesheet } from './css.js';

ensureStylesheet('theme.css');

const defaultTokens = {
  primary: '#0d6efd',
  secondary: '#6c757d',
  success: '#198754',
  danger: '#dc3545',
  warning: '#ffc107',
  info: '#0dcaf0',
  background: '#ffffff',
  surface: '#f8f9fa',
  text: '#212529',
  radius: '0.375rem',
  density: '0',
};

let options = {
  storageKey: 'webux-theme',
  attribute: 'data-webux-theme',
  target: null,
  mode: 'system',
  density: 'comfortable',
  tokens: {},
};

function normalizeMode(mode) {
  if (!['light', 'dark', 'system'].includes(mode)) {
    throw new TypeError('Theme mode must be light, dark, or system.');
  }
  return mode;
}

function safeStorageGet(key) {
  try { return globalThis.localStorage?.getItem(key); } catch { return null; }
}

function safeStorageSet(key, value) {
  try { globalThis.localStorage?.setItem(key, value); } catch {}
}

export function configure(nextOptions = {}) {
  if (!nextOptions || typeof nextOptions !== 'object' || Array.isArray(nextOptions)) {
    throw new TypeError('Theme configuration must be an object.');
  }
  options = {
    ...options,
    ...nextOptions,
    tokens: { ...options.tokens, ...(nextOptions.tokens || {}) },
  };
  options.mode = normalizeMode(options.mode);
  apply(options.mode);
  return getTheme();
}

export function resolveMode(mode = options.mode) {
  if (mode === 'system') {
    return globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return normalizeMode(mode);
}

export function apply(mode = options.mode) {
  const resolved = resolveMode(mode);
  const target = options.target || (typeof document !== 'undefined' ? document.documentElement : null);
  if (!target) return resolved;
  target.setAttribute(options.attribute, resolved);
  target.dataset.webuxDensity = options.density;
  target.style.colorScheme = resolved;

  const tokens = { ...defaultTokens, ...options.tokens };
  for (const [name, value] of Object.entries(tokens)) {
    target.style.setProperty(`--webux-${name}`, String(value));
  }
  return resolved;
}

export function setMode(mode) {
  const normalized = normalizeMode(mode);
  options.mode = normalized;
  safeStorageSet(options.storageKey, normalized);
  return apply(normalized);
}

export function toggle() {
  return setMode(resolveMode() === 'dark' ? 'light' : 'dark');
}

export function setDensity(density) {
  if (!['compact', 'comfortable', 'spacious'].includes(density)) {
    throw new TypeError('Density must be compact, comfortable, or spacious.');
  }
  options.density = density;
  const target = options.target || (typeof document !== 'undefined' ? document.documentElement : null);
  target?.setAttribute('data-webux-density', density);
  return density;
}

export function setTokens(tokens = {}) {
  if (!tokens || typeof tokens !== 'object' || Array.isArray(tokens)) {
    throw new TypeError('Theme tokens must be an object.');
  }
  options.tokens = { ...options.tokens, ...tokens };
  apply();
}

export function getTheme() {
  return { mode: options.mode, resolvedMode: resolveMode(), density: options.density, tokens: { ...options.tokens } };
}

export function init() {
  if (typeof document === 'undefined') return getTheme();
  const saved = safeStorageGet(options.storageKey);
  if (['light', 'dark', 'system'].includes(saved)) options.mode = saved;
  apply();

  const media = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
  const listener = () => { if (options.mode === 'system') apply('system'); };
  media?.addEventListener?.('change', listener);
  return () => media?.removeEventListener?.('change', listener);
}
