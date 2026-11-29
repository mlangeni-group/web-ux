export function sortRows(rows, key, direction = 'asc') {
  if (!Array.isArray(rows)) throw new TypeError('Rows must be an array.');
  const multiplier = direction === 'desc' ? -1 : 1;
  return [...rows].sort((left, right) => {
    const a = left?.[key];
    const b = right?.[key];
    if (a == null) return b == null ? 0 : 1 * multiplier;
    if (b == null) return -1 * multiplier;
    if (typeof a === 'number' && typeof b === 'number') return (a - b) * multiplier;
    return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' }) * multiplier;
  });
}

export function filterRows(rows, query, keys) {
  if (!Array.isArray(rows)) throw new TypeError('Rows must be an array.');
  const normalized = String(query || '').trim().toLowerCase();
  if (!normalized) return [...rows];
  return rows.filter(row => (keys?.length ? keys : Object.keys(row || {})).some(key =>
    String(row?.[key] ?? '').toLowerCase().includes(normalized)
  ));
}

export function paginate(rows, page = 1, pageSize = 10) {
  if (!Array.isArray(rows)) throw new TypeError('Rows must be an array.');
  if (!Number.isInteger(pageSize) || pageSize < 1) throw new TypeError('Page size must be a positive integer.');
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(Math.max(1, Math.floor(page)), pageCount);
  const start = (currentPage - 1) * pageSize;
  return { rows: rows.slice(start, start + pageSize), page: currentPage, pageSize, pageCount, total: rows.length };
}

export function createTableState(rows = [], options = {}) {
  if (!Array.isArray(rows)) throw new TypeError('Rows must be an array.');
  let state = { rows: [...rows], query: '', sortKey: options.sortKey, direction: options.direction || 'asc', page: 1, pageSize: options.pageSize || 10 };
  const apply = () => {
    let next = filterRows(state.rows, state.query, options.searchKeys);
    if (state.sortKey) next = sortRows(next, state.sortKey, state.direction);
    return paginate(next, state.page, state.pageSize);
  };
  return {
    setQuery(query) { state.query = String(query); state.page = 1; return apply(); },
    sort(key, direction) { state.sortKey = key; state.direction = direction || (state.direction === 'asc' ? 'desc' : 'asc'); state.page = 1; return apply(); },
    setPage(page) { state.page = page; return apply(); },
    setPageSize(pageSize) { state.pageSize = pageSize; state.page = 1; return apply(); },
    getState() { return { ...state }; },
  };
}

export function virtualRange(itemCount, scrollTop, viewportHeight, itemHeight, overscan = 3) {
  if (!Number.isInteger(itemCount) || itemCount < 0) throw new TypeError('Item count must be a non-negative integer.');
  if (!Number.isFinite(viewportHeight) || viewportHeight < 0 || !Number.isFinite(itemHeight) || itemHeight <= 0) {
    throw new TypeError('Viewport and item heights must be finite positive values.');
  }
  const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const visibleCount = Math.ceil(viewportHeight / itemHeight);
  const end = Math.min(itemCount, start + visibleCount + overscan * 2);
  return { start, end, offsetTop: start * itemHeight, totalHeight: itemCount * itemHeight };
}
