import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Guards the WCAG contrast of the theme colours.
const css = readFileSync(new URL('../design-systems/nextset/tokens.css', import.meta.url), 'utf8');
const theme = Object.fromEntries([...css.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const TEXT = [
  ['fg', 'bg'], ['fg', 'surface'], ['fg', 'surface-warm'],
  ['muted', 'bg'], ['muted', 'surface'], ['accent-on', 'accent'],
  ['accent', 'bg'], ['accent', 'surface'], ['accent', 'success-bg'],
  ['ring-days', 'surface'], ['ring-muscles', 'surface'], ['bg', 'ring-days'],
  ['success', 'surface'], ['warn', 'surface'], ['danger', 'surface'], ['danger', 'surface-warm'], ['danger', 'danger-bg'],
];
const NON_TEXT = [['control', 'bg'], ['data', 'surface'], ['data', 'surface-warm']];

describe('theme contrast', () => {
  it.each(TEXT)('text %s on %s is at least 4.5:1', (fg, bg) => {
    expect(ratio(theme[fg], theme[bg])).toBeGreaterThanOrEqual(4.5);
  });
  it.each(NON_TEXT)('%s against %s is at least 3:1', (fg, bg) => {
    expect(ratio(theme[fg], theme[bg])).toBeGreaterThanOrEqual(3);
  });
});
