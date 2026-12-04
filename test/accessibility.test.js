import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trapFocus } from '../lib/accessibility.js';

test('trapFocus cycles Tab navigation and restores focus', () => {
  const previousDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const previousElement = Object.getOwnPropertyDescriptor(globalThis, 'HTMLElement');

  try {
    class Focusable {
      hidden = false;
      focus() { globalThis.document.activeElement = this; }
      getAttribute() { return null; }
    }

    globalThis.HTMLElement = Focusable;
    const opener = new Focusable();
    const first = new Focusable();
    const last = new Focusable();
    const listeners = new Map();
    globalThis.document = { activeElement: opener };
    const root = {
      addEventListener: (name, handler) => listeners.set(name, handler),
      removeEventListener: name => listeners.delete(name),
      querySelectorAll: () => [first, last],
    };

    const trap = trapFocus(root);
    assert.equal(globalThis.document.activeElement, first);

    let prevented = false;
    listeners.get('keydown')({
      key: 'Tab',
      shiftKey: true,
      preventDefault() { prevented = true; },
    });
    assert.equal(prevented, true);
    assert.equal(globalThis.document.activeElement, last);

    listeners.get('keydown')({
      key: 'Tab',
      shiftKey: false,
      preventDefault() { prevented = true; },
    });
    assert.equal(globalThis.document.activeElement, first);

    trap.restore();
    assert.equal(globalThis.document.activeElement, opener);
    assert.equal(listeners.has('keydown'), false);
  } finally {
    if (previousDocument) Object.defineProperty(globalThis, 'document', previousDocument);
    else delete globalThis.document;
    if (previousElement) Object.defineProperty(globalThis, 'HTMLElement', previousElement);
    else delete globalThis.HTMLElement;
  }
});
