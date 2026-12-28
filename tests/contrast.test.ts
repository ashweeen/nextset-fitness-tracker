import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Guards the WCAG contrast of the theme colours in both light and dark mode.
const css = readFileSync(new URL('../design-systems/nextset/tokens.css', import.meta.url), 'utf8');
const [light, dark] = [...css.matchAll(/:root \{([^}]*)\}/g)].map((block) =>
  Object.fromEntries([...block[1].matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]])),
);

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

// The dark block only overrides what changes, so it is layered on the light one.
const themes = [['light', light], ['dark', { ...light, ...dark }]] as const;

const TEXT = [
  ['fg', 'bg'], ['fg', 'surface'], ['fg', 'surface-warm'], ['fg-2', 'surface-warm'], ['bg', 'fg'],
  ['muted', 'bg'], ['muted', 'surface'], ['accent-on', 'accent'],
  ['success', 'success-bg'], ['success', 'surface'], ['warn', 'surface'],
  ['danger', 'danger-bg'], ['danger', 'surface'],
];
const NON_TEXT = [['control', 'bg'], ['control', 'surface'], ['accent', 'surface'], ['fg-2', 'surface-warm']];

describe.each(themes)('%s theme', (_, theme) => {
  it.each(TEXT)('text %s on %s is at least 4.5:1', (fg, bg) => {
    expect(ratio(theme[fg], theme[bg])).toBeGreaterThanOrEqual(4.5);
  });
  it.each(NON_TEXT)('%s against %s is at least 3:1', (fg, bg) => {
    expect(ratio(theme[fg], theme[bg])).toBeGreaterThanOrEqual(3);
  });
});
