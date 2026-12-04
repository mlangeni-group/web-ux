import assert from 'node:assert/strict';
import { test } from 'node:test';
import { highContrastPalettes } from '../lib/theme-palette.js';

function linearize(channel) {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(color) {
  const channels = color.match(/[a-f\d]{2}/gi).map(channel => linearize(parseInt(channel, 16)));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(first, second) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test('high-contrast theme pairs meet a 7:1 text contrast target', () => {
  for (const [mode, tokens] of Object.entries(highContrastPalettes)) {
    assert.ok(contrast(tokens.text, tokens.background) >= 7, `${mode} text/background`);
    assert.ok(contrast(tokens.text, tokens.surface) >= 7, `${mode} text/surface`);
    assert.ok(contrast(tokens.primary, tokens.background) >= 7, `${mode} primary/background`);
    assert.ok(contrast(tokens.primary, tokens.surface) >= 7, `${mode} primary/surface`);
    assert.ok(contrast(tokens.focus, tokens.background) >= 7, `${mode} focus/background`);
    assert.ok(contrast(tokens.focus, tokens.surface) >= 7, `${mode} focus/surface`);

    for (const color of ['primary', 'secondary', 'success', 'danger', 'warning', 'info']) {
      assert.ok(contrast(tokens[`on-${color}`], tokens[color]) >= 7,
        `${mode} ${color} button label`);
    }
  }
});
