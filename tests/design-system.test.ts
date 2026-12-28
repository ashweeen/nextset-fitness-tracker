// Keeps every page and component on the NextSet design system (design-systems/nextset).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (file: string) => readFileSync(path.join(root, file), 'utf8');
const walk = (dir: string): string[] =>
  readdirSync(path.join(root, dir)).flatMap((name) => {
    const file = `${dir}/${name}`;
    return statSync(path.join(root, file)).isDirectory() ? walk(file) : [file];
  });

const tokens = read('design-systems/nextset/tokens.css');
const [light, dark] = tokens.split('@media (prefers-color-scheme: dark)');
const value = (css: string, name: string) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))![1];

const UI = [...walk('app'), ...walk('components')].filter((f) => f.endsWith('.tsx'));
// These are drawn outside the page, where CSS variables don't exist.
const HEX_ALLOWED = ['app/layout.tsx', 'app/manifest.ts', 'app/apple-icon.tsx'];

const BANNED: [string, RegExp][] = [
  ['raw hex colour', /#[0-9a-f]{6}\b/i],
  ['Tailwind palette colour', /\b(bg|text|border|ring|fill|stroke|outline)-(white|black|gray|slate|red|green|blue|orange|indigo|purple)\b/],
  ['weight outside the system', /\bfont-(bold|extrabold|black|light|thin)\b/],
  ['radius outside the system', /\brounded(-[tblr])?(-(xl|2xl|3xl|full))?(?=[\s"'`}])/],
  ['shadow outside the system', /\bshadow-(sm|md|lg|xl|2xl)\b/],
  ['arbitrary type size', /\btext-\[/],
  ['gradient', /\bbg-(gradient|linear)-/],
  ['emoji or symbol used as an icon', /[✓✔✕✖★☆‹›→←\u{1F300}-\u{1FAFF}]/u],
];

describe('components stay on the design system', () => {
  it.each(UI)('%s', (file) => {
    const source = read(file).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    const problems = BANNED.filter(([name, pattern]) => !(name === 'raw hex colour' && HEX_ALLOWED.includes(file)) && pattern.test(source));
    expect(problems.map(([name]) => `${name}: ${source.match(problems.find((p) => p[0] === name)![1])![0]}`)).toEqual([]);
  });

  it('names every section for Open Design review', () => {
    for (const file of UI) {
      const sections = read(file).match(/<section\b[^\n]*/g) ?? [];
      expect(sections.filter((s) => !s.includes('data-od-id')), file).toEqual([]);
    }
  });

  it('uses the accent fill only for the main button and the logo', () => {
    const users = UI.filter((f) => /\b(bg|text|border|ring|fill|stroke)-accent\b/.test(read(f)));
    expect(users).toEqual(['components/ui.tsx']);
  });

  it('gives each file at most one main button per screen state', () => {
    for (const file of UI) {
      expect(read(file).match(/\bbtn-primary\b/g)?.length ?? 0, file).toBeLessThanOrEqual(1);
    }
  });
});

describe('colours drawn outside the page match the tokens', () => {
  it('browser and install theme colours are the page background', () => {
    expect(read('app/layout.tsx')).toContain(value(light, 'bg'));
    expect(read('app/layout.tsx')).toContain(value(dark, 'bg'));
    expect(read('app/manifest.ts')).toContain(value(dark, 'bg'));
  });
  it('icons use the brand accent', () => {
    for (const file of ['app/icon.svg', 'app/apple-icon.tsx']) {
      expect(read(file)).toContain(value(dark, 'accent'));
      expect(read(file)).toContain(value(dark, 'accent-on'));
    }
  });
});

describe('the component preview', () => {
  it('carries the current tokens', () => {
    expect(read('design-systems/nextset/components.html')).toContain(tokens.trim());
  });
});
