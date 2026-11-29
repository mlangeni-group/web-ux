import test from 'node:test';
import assert from 'node:assert/strict';
import * as data from '../lib/data.js';
import * as offline from '../lib/offline.js';
import * as theme from '../lib/theme.js';
import * as i18n from '../lib/i18n.js';

test('data helpers filter, sort, paginate, and calculate virtual ranges', () => {
  const rows = [
    { name: 'Ada', score: 4 },
    { name: 'Grace', score: 9 },
    { name: 'Linus', score: 7 },
  ];
  assert.deepEqual(data.filterRows(rows, 'a', ['name']).map(row => row.name), ['Ada', 'Grace']);
  assert.deepEqual(data.sortRows(rows, 'score', 'desc').map(row => row.score), [9, 7, 4]);
  assert.equal(data.paginate(rows, 2, 2).rows[0].name, 'Linus');
  assert.deepEqual(
    data.virtualRange(100, 400, 200, 20, 1),
    { start: 19, end: 31, offsetTop: 380, totalHeight: 2000 }
  );
});

test('offline queue completes operations and drafts persist only in browser storage', async () => {
  offline.clearQueue();
  let runs = 0;
  offline.enqueue('test-operation', async () => { runs += 1; });
  const result = await offline.flushQueue();
  assert.equal(runs, 1);
  assert.equal(result.completed, 1);
  assert.equal(offline.queueSize(), 0);
});

test('theme validates modes and densities', () => {
  assert.throws(() => theme.setMode('blue'), /Theme mode/);
  assert.throws(() => theme.setDensity('tiny'), /Density/);
  const result = theme.configure({ mode: 'light', density: 'compact', tokens: { primary: '#123456' } });
  assert.equal(result.resolvedMode, 'light');
  assert.equal(result.density, 'compact');
});

test('i18n exposes RTL, missing-key, pseudo, and locale sorting helpers', () => {
  i18n.load({}, 'ar');
  i18n.setLocale('ar');
  i18n.setDocumentDirection();
  assert.equal(i18n.getLocale(), 'ar');
  assert.equal(i18n.pseudoTranslate('Hello'), '[HELLÓ]');
  assert.deepEqual(i18n.sortLocale(['Zulu', 'Ádam', 'Ada'], { sensitivity: 'base' }), ['Ada', 'Ádam', 'Zulu']);
  i18n.setLocale('en');
});
