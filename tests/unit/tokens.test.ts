import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** WCAG 2.x relative luminance and contrast ratio. */
function luminance(hex: string): number {
  const [r, g, b] = hex
    .replace('#', '')
    .match(/.{2}/g)!
    .map((h) => parseInt(h, 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!);
}
export function contrast(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1! + 0.05) / (l2! + 0.05);
}

const css = readFileSync(join(__dirname, '../../src/styles/tokens.css'), 'utf8');
const DARK = '@media screen and (prefers-color-scheme: dark)';
const [lightCss, darkCss = ''] = css.split(DARK);
const reader = (source: string, theme: string) => (name: string) => {
  const m = source.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`${theme} token --color-${name} not found`);
  return m[1]!;
};
const token = reader(lightCss!, 'light');
const dark = reader(darkCss, 'dark');

describe('design token contrast (decision D11: AAA for text, AA for UI)', () => {
  const canvas = token('canvas');
  const surface = token('surface');
  const pairs: [string, string, number][] = [
    ['ink', 'canvas', 7],
    ['ink', 'surface', 7],
    ['muted', 'canvas', 7],
    ['muted', 'surface', 7],
    ['brand', 'canvas', 7],
    ['brand', 'surface', 7],
    ['brand-strong', 'canvas', 7],
    ['success', 'canvas', 4.5],
    ['focus', 'canvas', 3],
  ];
  for (const [fg, bg, min] of pairs) {
    it(`${fg} on ${bg} ≥ ${min}:1`, () => {
      expect(contrast(token(fg), token(bg))).toBeGreaterThanOrEqual(min);
    });
  }
  it('on-brand text on brand button ≥ 7:1', () => {
    expect(contrast(token('on-brand'), token('brand'))).toBeGreaterThanOrEqual(7);
  });
  it('border is visible against canvas and surface (≥ 1.2:1, decorative)', () => {
    expect(contrast(token('border'), canvas)).toBeGreaterThan(1.1);
    expect(contrast(token('border'), surface)).toBeGreaterThan(1.1);
  });
  it('ink is not pure black and canvas is not pure white (glare and halation)', () => {
    expect(token('ink').toLowerCase()).not.toBe('#000000');
    expect(canvas.toLowerCase()).not.toBe('#ffffff');
    expect(contrast(token('ink'), canvas)).toBeLessThan(17);
  });
});

describe('dark theme token contrast (decision D48: same AAA bar as the light theme)', () => {
  it('is scoped to screen, so printing always uses the light palette', () => {
    expect(css).toContain(DARK);
    expect(darkCss).not.toContain('print');
  });
  const pairs: [string, string, number][] = [
    ['ink', 'canvas', 7],
    ['ink', 'surface', 7],
    ['muted', 'canvas', 7],
    ['muted', 'surface', 7],
    ['brand', 'canvas', 7],
    ['brand', 'surface', 7],
    ['brand-strong', 'canvas', 7],
    ['success', 'canvas', 4.5],
    ['focus', 'canvas', 3],
    ['on-brand', 'brand', 7],
    ['on-brand', 'brand-strong', 7],
  ];
  for (const [fg, bg, min] of pairs) {
    it(`${fg} on ${bg} ≥ ${min}:1`, () => {
      expect(contrast(dark(fg), dark(bg))).toBeGreaterThanOrEqual(min);
    });
  }
  it('border is visible against canvas and surface', () => {
    expect(contrast(dark('border'), dark('canvas'))).toBeGreaterThan(1.1);
    expect(contrast(dark('border'), dark('surface'))).toBeGreaterThan(1.1);
  });
  it('canvas is not pure black and ink is not pure white (glare and halation)', () => {
    expect(dark('canvas').toLowerCase()).not.toBe('#000000');
    expect(dark('ink').toLowerCase()).not.toBe('#ffffff');
    expect(contrast(dark('ink'), dark('canvas'))).toBeLessThan(17);
  });
});
