let stylesheetBase = '/node_modules/@mlangeni-group/web-ux/lib/css';

/**
 * Returns the current stylesheet base path/URL.
 * Useful for debugging and for modules that need to build hrefs.
 */
export function getStylesheetBase() {
  return stylesheetBase;
}

/**
 * Sets the base path/URL used to resolve package stylesheet hrefs.
 *
 * Invalidates any previously injected <link> elements so that subsequent
 * calls to ensureStylesheet()/ensurePackageStyles() resolve against the
 * new base. This makes the function safe to call before or after styles
 * have already been injected (e.g. during HMR or re-mounts).
 */
export function setStylesheetBase(base) {
  if (typeof base !== 'string' || !base.trim()) {
    throw new TypeError('Stylesheet base must be a non-empty URL or path.');
  }

  const next = base.replace(/\/+$/, '');
  if (next === stylesheetBase) return;

  stylesheetBase = next;

  if (typeof document !== 'undefined') {
    document
      .querySelectorAll('link[data-web-ux-stylesheet]')
      .forEach(link => link.remove());
  }
}

export function ensureStylesheet(name = 'web-ux.css', href) {
  if (typeof document === 'undefined') return null;

  const resolvedHref = href || `${stylesheetBase}/${name}`;

  const existing = [...document.querySelectorAll('link[data-web-ux-stylesheet]')]
    .find(link => link.dataset.webUxStylesheet === name);

  if (existing) {
    if (existing.getAttribute('href') === resolvedHref) return existing;
    existing.remove();
  }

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
