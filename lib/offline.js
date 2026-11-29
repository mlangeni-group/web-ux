const queue = new Map();

export function isOnline() {
  return typeof navigator === 'undefined' ? true : navigator.onLine !== false;
}

export function watchConnectivity(onChange) {
  if (typeof window === 'undefined') return () => {};
  if (typeof onChange !== 'function') throw new TypeError('Connectivity callback must be a function.');
  const online = () => onChange(true);
  const offline = () => onChange(false);
  window.addEventListener('online', online);
  window.addEventListener('offline', offline);
  return () => {
    window.removeEventListener('online', online);
    window.removeEventListener('offline', offline);
  };
}

export function enqueue(id, operation) {
  if (typeof id !== 'string' || typeof operation !== 'function') throw new TypeError('A queue id and operation are required.');
  queue.set(id, operation);
  return id;
}

export async function flushQueue() {
  const failures = [];
  let completed = 0;
  if (!isOnline()) return { completed: 0, failed: 0, failures };
  for (const [id, operation] of [...queue.entries()]) {
    try {
      await operation();
      queue.delete(id);
      completed += 1;
    } catch (error) {
      failures.push({ id, error });
    }
  }
  return { completed, failed: failures.length, failures };
}

export function queueSize() {
  return queue.size;
}

export function clearQueue() {
  queue.clear();
}

export function draftKey(prefix, id) {
  return `webux:draft:${prefix}:${String(id || 'new')}`;
}

export function saveDraft(prefix, id, value) {
  try {
    localStorage.setItem(draftKey(prefix, id), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadDraft(prefix, id) {
  try {
    const value = localStorage.getItem(draftKey(prefix, id));
    return value == null ? null : JSON.parse(value);
  } catch {
    return null;
  }
}

export function removeDraft(prefix, id) {
  try { localStorage.removeItem(draftKey(prefix, id)); return true; } catch { return false; }
}

export function watchCrossTab(onChange, channelName = 'webux') {
  if (typeof onChange !== 'function') throw new TypeError('Cross-tab callback must be a function.');
  if (typeof BroadcastChannel === 'undefined') return () => {};
  const channel = new BroadcastChannel(channelName);
  channel.onmessage = event => onChange(event.data);
  return { post: value => channel.postMessage(value), close: () => channel.close() };
}
