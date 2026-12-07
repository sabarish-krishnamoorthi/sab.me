import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { resumeSchema, experienceSchema } from '../../src/lib/schemas';

const root = join(__dirname, '../../src/content');
const files = readdirSync(join(root, 'resume')).filter((f) => f.endsWith('.yaml'));
const resume = resumeSchema.parse(parse(readFileSync(join(root, 'resume/staff-qe.yaml'), 'utf8')));
const symplr = experienceSchema.parse(
  parse(readFileSync(join(root, 'experience/symplr.yaml'), 'utf8')),
);
const current = symplr.roles.find((r) => r.end === null)!;

describe('the single public résumé', () => {
  it('is the only résumé record', () => {
    expect(files).toEqual(['staff-qe.yaml']);
  });

  it('carries the held title and names no aspirational title', () => {
    expect(resume.headline).toBe('Staff Quality Engineer');
    const text = JSON.stringify(resume);
    expect(text).not.toMatch(/\bPrincipal\b/);
    expect(text).not.toMatch(/\bArchitect\b/);
  });

  it('balances five capabilities, each backed by at least one bullet in the current role', () => {
    expect(resume.capabilities.map((c) => c.id)).toEqual([
      'integration',
      'automation',
      'leadership',
      'standards',
      'ai',
    ]);
    for (const c of resume.capabilities) {
      const n = current.bullets.filter((b) => b.capability === c.id).length;
      expect(n, c.id).toBeGreaterThanOrEqual(1);
      expect(n, `${c.id} dominates`).toBeLessThanOrEqual(3);
    }
    expect(current.bullets.every((b) => b.capability)).toBe(true);
  });

  it('does not repeat achievements: the summary carries no figures that the experience states', () => {
    expect(resume.highlightFactIds).toEqual([]);
    for (const figure of [
      'four working days',
      '90-minute',
      '90 minutes',
      '200',
      'three engineers',
      'ten days',
    ]) {
      expect(resume.summary.includes(figure), figure).toBe(false);
    }
  });

  it('no two bullets in the current role say the same thing', () => {
    const openings = current.bullets.map((b) =>
      b.text.split(' ').slice(0, 5).join(' ').toLowerCase(),
    );
    expect(new Set(openings).size).toBe(openings.length);
    // The headline regression figure appears exactly once.
    expect(current.bullets.filter((b) => b.text.includes('four working days')).length).toBe(1);
  });
});
