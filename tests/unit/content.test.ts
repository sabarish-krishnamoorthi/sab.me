import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { careerFactSchema, roleSchema } from '../../src/lib/schemas';
import { loadBannedTerms } from '../../scripts/banned-terms.mjs';

const root = join(__dirname, '../../src/content');
const facts = parse(readFileSync(join(root, 'facts/facts.yaml'), 'utf8')) as unknown[];
const experienceFiles = readdirSync(join(root, 'experience')).filter((f) => f.endsWith('.yaml'));
const experience = experienceFiles.map((f) =>
  parse(readFileSync(join(root, 'experience', f), 'utf8')),
);
const skills = parse(readFileSync(join(root, 'skills/skills.yaml'), 'utf8')) as {
  id: string;
  evidenceFactId?: string;
}[];
const resume = parse(readFileSync(join(root, 'resume/staff-qe.yaml'), 'utf8')) as {
  highlightFactIds?: string[];
};

const parsedFacts = facts.map((f) => careerFactSchema.parse(f));
const publicIds = new Set(
  parsedFacts
    .filter((f) => f.approvalStatus === 'approved' && f.visibility === 'public')
    .map((f) => f.id),
);

describe('career facts', () => {
  it('all parse against the schema', () => {
    expect(parsedFacts.length).toBe(facts.length);
  });
  it('have unique ids', () => {
    const ids = parsedFacts.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('include the private sentinel, and it is excluded from the public set', () => {
    expect(parsedFacts.some((f) => f.id === 'F-999')).toBe(true);
    expect(publicIds.has('F-999')).toBe(false);
  });
  it('metrics carry an explanation', () => {
    for (const f of parsedFacts.filter((f) => f.metric))
      expect(f.metric!.explanation.length).toBeGreaterThan(10);
  });
});

describe('citations', () => {
  it('every experience bullet cites at least one approved public fact', () => {
    for (const company of experience) {
      for (const role of company.roles) {
        roleSchema.parse(role);
        for (const b of role.bullets) {
          expect(
            b.factIds.length,
            `${company.company} / ${role.title}: "${b.text.slice(0, 40)}"`,
          ).toBeGreaterThan(0);
          for (const id of b.factIds)
            expect(publicIds.has(id), `${id} cited but not approved+public`).toBe(true);
        }
      }
    }
  });
  it('every skill cites an approved public fact', () => {
    for (const s of skills)
      expect(publicIds.has(s.evidenceFactId ?? ''), `skill ${s.id}`).toBe(true);
  });
  it('résumé highlights cite approved public facts with no duplicates', () => {
    const ids = resume.highlightFactIds ?? [];
    for (const id of ids) expect(publicIds.has(id), id).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('skill ids are unique', () => {
    const ids = skills.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('expertise groups', () => {
  const groups = parse(readFileSync(join(root, 'expertise/expertise.yaml'), 'utf8')) as {
    id: string;
    evidenceFactIds: string[];
  }[];
  it('cite only approved public facts and have unique ids', () => {
    for (const g of groups)
      for (const id of g.evidenceFactIds) expect(publicIds.has(id), `${g.id}: ${id}`).toBe(true);
    expect(new Set(groups.map((g) => g.id)).size).toBe(groups.length);
  });
});

describe('role dates', () => {
  it('are ordered newest first within a company and do not overlap', () => {
    for (const company of experience) {
      for (let i = 1; i < company.roles.length; i++) {
        const newer = company.roles[i - 1];
        const older = company.roles[i];
        expect(older.end, `${company.company}: older role must have an end`).not.toBeNull();
        expect(
          older.end! <= newer.start,
          `${company.company}: ${older.title} ends after ${newer.title} starts`,
        ).toBe(true);
      }
    }
  });
});

describe('public content hygiene', () => {
  // The private sentinel record lives in the source on purpose; the output scan proves it never ships.
  const sentinel = new Set(['PRIVATE-TEST-SENTINEL', 'F-999']);
  const terms = loadBannedTerms().terms.filter((t: string) => !sentinel.has(t));
  it('contains no banned terms or draft markers', () => {
    const all = [
      readFileSync(join(root, 'facts/facts.yaml'), 'utf8'),
      ...experienceFiles.map((f) => readFileSync(join(root, 'experience', f), 'utf8')),
      readFileSync(join(root, 'skills/skills.yaml'), 'utf8'),
      readFileSync(join(root, 'resume/staff-qe.yaml'), 'utf8'),
    ].join('\n');
    for (const term of terms) expect(all.includes(term), term).toBe(false);
  });
});
