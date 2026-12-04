import { defaultTokens, highContrastPalettes } from './theme-palette.js';
import './css/theme.css';

let options = {
  storageKey: 'webux-theme',
  attribute: 'data-webux-theme',
  contrastStorageKey: 'webux-contrast',
  contrastAttribute: 'data-webux-contrast',
  target: null,
  mode: 'system',
  contrast: 'normal',
  density: 'comfortable',
  tokens: {},
};

function normalizeMode(mode) {
  if (!['light', 'dark', 'system'].includes(mode)) {
    throw new TypeError('Theme mode must be light, dark, or system.');
  }
  return mode;
}

function normalizeContrast(contrast) {
  if (!['normal', 'high'].includes(contrast)) {
    throw new TypeError('Contrast must be normal or high.');
  }
  return contrast;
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
  options.contrast = normalizeContrast(options.contrast);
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
  target.setAttribute(options.contrastAttribute, options.contrast);
  target.dataset.webuxDensity = options.density;
  target.style.colorScheme = resolved;

  const baseTokens = options.contrast === 'high'
    ? highContrastPalettes[resolved]
    : defaultTokens;
  const tokens = { ...baseTokens, ...options.tokens };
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

export function setContrast(contrast) {
  options.contrast = normalizeContrast(contrast);
  safeStorageSet(options.contrastStorageKey, options.contrast);
  apply();
  return options.contrast;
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
  return {
    mode: options.mode,
    resolvedMode: resolveMode(),
    contrast: options.contrast,
    density: options.density,
    tokens: { ...options.tokens },
  };
}

export function init() {
  if (typeof document === 'undefined') return getTheme();
  const saved = safeStorageGet(options.storageKey);
  const savedContrast = safeStorageGet(options.contrastStorageKey);
  if (['light', 'dark', 'system'].includes(saved)) options.mode = saved;
  if (['normal', 'high'].includes(savedContrast)) options.contrast = savedContrast;
  apply();

  const media = globalThis.matchMedia?.('(prefers-color-scheme: dark)');
  const listener = () => { if (options.mode === 'system') apply('system'); };
  media?.addEventListener?.('change', listener);
  return () => media?.removeEventListener?.('change', listener);
}
