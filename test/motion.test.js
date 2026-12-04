import assert from 'node:assert/strict';
import { test } from 'node:test';
import { animate, prefersReducedMotion } from '../lib/motion.js';

test('animations respect the reduced-motion preference', () => {
  const previousMatchMedia = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');

  try {
    globalThis.matchMedia = () => ({ matches: true });
    assert.equal(prefersReducedMotion(), true);
    assert.equal(animate({ animate() { throw new Error('Animation should be skipped.'); } }, []), null);
  } finally {
    if (previousMatchMedia) Object.defineProperty(globalThis, 'matchMedia', previousMatchMedia);
    else delete globalThis.matchMedia;
  }
});
