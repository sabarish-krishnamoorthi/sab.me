import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { caseStudySchema, careerFactSchema } from '../../src/lib/schemas';
import { loadBannedTerms } from '../../scripts/banned-terms.mjs';

const root = join(__dirname, '../../src/content');
const dir = join(root, 'case-studies');
const files = readdirSync(dir).filter((f) => f.endsWith('.md'));

function load(file: string) {
  const raw = readFileSync(join(dir, file), 'utf8');
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: missing frontmatter`);
  return { file, data: caseStudySchema.parse(parse(match[1]!)), body: match[2]!, raw };
}
const studies = files.map(load);

const facts = (parse(readFileSync(join(root, 'facts/facts.yaml'), 'utf8')) as unknown[]).map((f) =>
  careerFactSchema.parse(f),
);
const publicIds = new Set(
  facts
    .filter((f) => f.approvalStatus === 'approved' && f.visibility === 'public')
    .map((f) => f.id),
);

describe('case studies', () => {
  it('there are exactly three, with unique orders', () => {
    expect(studies.length).toBe(3);
    expect(new Set(studies.map((s) => s.data.order)).size).toBe(3);
  });

  for (const s of studies) {
    describe(s.file, () => {
      it('cites only approved public facts', () => {
        for (const id of s.data.evidenceIds) expect(publicIds.has(id), id).toBe(true);
      });
      it('follows the agreed section order', () => {
        const headings = [...s.body.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
        expect(headings).toEqual([
          'Problem',
          'Constraints',
          'My contribution',
          'Approach and trade-offs',
        ]);
      });
      it('states its limits and lessons', () => {
        expect(s.data.limits.length).toBeGreaterThan(0);
        expect(s.data.lessons.length).toBeGreaterThanOrEqual(2);
      });
      it('labels its diagram as generalized or as a practice', () => {
        expect(s.data.diagram.caption).toMatch(/generalized|not a product/i);
      });
      it('contains no banned terms and no unsupported precision', () => {
        const sentinel = new Set(['PRIVATE-TEST-SENTINEL', 'F-999']);
        for (const term of loadBannedTerms().terms.filter((t: string) => !sentinel.has(t))) {
          expect(s.raw.includes(term), term).toBe(false);
        }
        // Percentages and speed-up multipliers are forbidden unless a fact carries them.
        expect(s.raw).not.toMatch(/\d+(\.\d+)?\s?%/);
        expect(s.raw).not.toMatch(/\b\d+(\.\d+)?x\b/i);
      });
    });
  }
});
