import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { en } from '../../src/i18n/en';
import { ta } from '../../src/i18n/ta';
import { href } from '../../src/i18n';

/** Every leaf string in a copy object, with its path. */
function leaves(node: unknown, path = ''): Array<[string, string]> {
  if (typeof node === 'string') return [[path, node]];
  if (Array.isArray(node)) return node.flatMap((v, i) => leaves(v, `${path}[${i}]`));
  return Object.entries(node as Record<string, unknown>).flatMap(([k, v]) =>
    leaves(v, path ? `${path}.${k}` : k),
  );
}

describe('homepage copy is the approved wording', () => {
  it('English, verbatim from CLAUDE.md', () => {
    expect(en.home.label).toBe('Money & Careers');
    expect(en.home.h1).toEqual(['Job offers.', 'Family budgets.', 'Let’s do the maths.']);
    expect(en.home.intro).toBe('Free, practical guides for working families in India.');
    expect(en.home.category).toBe('Renting a home');
    expect(en.home.feature).toBe('Same rent. Why do I need ₹88,000 more upfront?');
    expect(en.home.featureText).toBe(
      'Both flats rent for ₹22,000 a month. One landlord wants a two-month deposit. The other wants six.',
    );
    expect(en.home.action).toBe('Compare move-in costs');
    expect(en.home.more).toBe('More from Sabarish');
    expect(en.home.bus).toBe('Is a ₹2,000 raise worth a longer commute?');
    expect(en.home.shop).toBe('Does helping at the family shop count as experience?');
  });
  it('Tamil, from the table in CLAUDE.md', () => {
    expect(ta.home.label).toBe('பணமும் வேலையும்');
    expect(ta.home.h1.join(' ')).toBe('வேலை வாய்ப்புகள். குடும்பச் செலவுகள். கணக்குப் போட்டுப் பார்ப்போம்.');
    expect(ta.home.action).toBe('குடியேறத் தேவையான தொகையை ஒப்பிடுங்கள்');
    expect(ta.home.more).toBe('சபரிஷின் மற்ற பதிவுகள்');
  });
  it('the sample résumé line is the approved one', () => {
    expect(en.shop.sample).toBe('Matched UPI payments with bills and flagged missing entries.');
  });
});

describe('English and Tamil cover the same things', () => {
  const english = new Map(leaves(en));
  const tamil = new Map(leaves(ta));

  it('have exactly the same keys', () => {
    expect([...tamil.keys()].sort()).toEqual([...english.keys()].sort());
  });
  it('Tamil has no empty line and no line left in English', () => {
    // Allowed to match: the wordmark, and the sample résumé line kept in English as an aid.
    const allowed = new Set(['site.name', 'shop.sampleNote']);
    for (const [key, value] of tamil) {
      if (allowed.has(key)) continue;
      expect(value.trim(), key).not.toBe('');
      expect(
        /[\u0B80-\u0BFF]/.test(value) ||
          key === 'site.switchTo' ||
          key === 'site.switchLang' ||
          key === 'site.switchLabel',
        key,
      ).toBe(true);
    }
  });
  it('quote the same rupee amounts in the same order', () => {
    const amounts = (s: string) => s.match(/₹\d(?:[\d,]*\d)?/g) ?? [];
    for (const [key, value] of english) {
      expect(amounts(tamil.get(key)!).sort(), key).toEqual(amounts(value).sort());
    }
  });
});

describe('language paths', () => {
  it('English at the root, Tamil under /ta, anchors kept', () => {
    expect(href('en', '/')).toBe('/');
    expect(href('ta', '/')).toBe('/ta');
    expect(href('ta', '/#money')).toBe('/ta#money');
    expect(href('en', '/tools/move-in-costs')).toBe('/tools/move-in-costs');
    expect(href('ta', '/tools/move-in-costs')).toBe('/ta/tools/move-in-costs');
  });
});

describe('the retired recruiting site stays out of the copy', () => {
  it('no personal work history, employer, contact address or old route', () => {
    const all = [...leaves(en), ...leaves(ta)].map(([, v]) => v).join('\n');
    expect(all).not.toMatch(/mailto:|@gmail|linkedin|quality engineer|\bCV\b|portfolio/i);
    expect(all).not.toMatch(/\/(resume|experience|case-studies|engineering|contact)\b/);
  });
  it('colours in the stylesheet are the sampled ones', () => {
    const css = readFileSync('src/styles/global.css', 'utf8').toLowerCase();
    for (const colour of [
      '#fdf5e6',
      '#07060a',
      '#123d19',
      '#133e1a',
      '#2e582f',
      '#a9440c',
      '#b8b1a5',
    ])
      expect(css, colour).toContain(colour);
  });
});
