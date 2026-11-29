let stylesheetBase = '/node_modules/@mlangeni-group/web-ux/lib/css';

export function setStylesheetBase(base) {
  if (typeof base !== 'string' || !base.trim()) {
    throw new TypeError('Stylesheet base must be a non-empty URL or path.');
  }
  stylesheetBase = base.replace(/\/+$/, '');
}

export function ensureStylesheet(name = 'web-ux.css', href) {
  if (typeof document === 'undefined') return null;
  const resolvedHref = href || `${stylesheetBase}/${name}`;
  const existing = [...document.querySelectorAll('link[data-web-ux-stylesheet]')]
    .find(link => link.dataset.webUxStylesheet === name);
  if (existing) return existing;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = resolvedHref;
  link.dataset.webUxStylesheet = name;
  document.head.appendChild(link);
  return link;
}

export function ensurePackageStyles() {
  return [
    ensureStylesheet('theme.css'),
    ensureStylesheet('components.css'),
    ensureStylesheet('loader.css'),
    ensureStylesheet('navigation.css'),
    ensureStylesheet('cozy.css'),
  ];
}
