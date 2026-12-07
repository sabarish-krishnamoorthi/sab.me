import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { resumeSchema, experienceSchema, skillSchema } from '../../src/lib/schemas';

const root = join(__dirname, '../../src/content');
const files = readdirSync(join(root, 'resume')).filter((f) => f.endsWith('.yaml'));
const resume = resumeSchema.parse(parse(readFileSync(join(root, 'resume/staff-qe.yaml'), 'utf8')));
const symplr = experienceSchema.parse(
  parse(readFileSync(join(root, 'experience/symplr.yaml'), 'utf8')),
);
const current = symplr.roles.find((r) => r.end === null)!;
const skills = (parse(readFileSync(join(root, 'skills/skills.yaml'), 'utf8')) as unknown[]).map(
  (s) => skillSchema.parse(s),
);
const text = (b: { text: string }) => b.text;

describe('the single public résumé', () => {
  it('is the only résumé record', () => {
    expect(files).toEqual(['staff-qe.yaml']);
  });

  it('carries the held title and names no aspirational title', () => {
    expect(resume.headline).toBe('Staff Quality Engineer');
    const all = JSON.stringify(resume) + current.bullets.map(text).join(' ');
    expect(all).not.toMatch(/\bPrincipal\b/);
    expect(all).not.toMatch(/\bArchitect\b/);
  });

  it('opens with the measurable regression result, in the summary and the first bullet', () => {
    for (const figure of ['four-day', 'three-engineer', '90-minute']) {
      expect(resume.summary.includes(figure), `summary: ${figure}`).toBe(true);
    }
    for (const figure of ['sole quality engineer', 'twelve engineer-days', '90-minute', '200']) {
      expect(current.bullets[0]!.text.includes(figure), `first bullet: ${figure}`).toBe(true);
    }
    // Stated once in the experience section, not repeated across bullets.
    expect(current.bullets.filter((b) => b.text.includes('90-minute')).length).toBe(1);
  });

  it('shows influence beyond the team: adoption by other products and teams is stated', () => {
    const all = current.bullets.map(text).join(' ');
    expect(all).toMatch(/two additional products/);
    expect(all).toMatch(/eight to ten further teams/);
    // Cadence is stated as what happened after automation, not as a claimed cause.
    expect(all).toMatch(/moved from quarterly to monthly after automation/);
  });

  it('groups the current role into at most three groups, every bullet grouped', () => {
    expect(resume.capabilities.length).toBeLessThanOrEqual(3);
    expect(current.bullets.every((b) => b.capability)).toBe(true);
    for (const c of resume.capabilities) {
      const n = current.bullets.filter((b) => b.capability === c.id).length;
      expect(n, c.id).toBeGreaterThanOrEqual(2);
      expect(n, c.id).toBeLessThanOrEqual(6);
    }
  });

  it('keeps regression manually initiated before merge, and never claims a CI trigger', () => {
    const bullets = current.bullets.map(text).join(' ');
    expect(bullets).toMatch(/manually initiated/);
    expect(bullets).toMatch(/before each feature merge/);
    expect(bullets).not.toMatch(/(triggered|runs|run) (automatically|by CI|in CI|on every merge)/i);
  });

  it('distinguishes cloud validation from cloud development', () => {
    const cloud = current.bullets.map(text).find((t) => t.includes('AWS Lambda'))!;
    expect(cloud).toMatch(/quality validation/);
    expect(cloud).not.toMatch(/\b(built|developed|implemented|deployed)\b/i);
    // On the résumé the cloud services sit under a category that says what the work was.
    expect(skills.find((s) => s.id === 'aws-lambda')!.category).toMatch(/Validation/);
    expect(skills.find((s) => s.id === 'amazon-s3')!.category).toMatch(/Validation/);
  });

  it('does not overstate authority: no management claim, standards are contributed to', () => {
    const all = resume.summary + ' ' + current.bullets.map(text).join(' ');
    expect(all).not.toMatch(/\b(manage[sd]?|managing|led|lead) (four|the four|4)\b/i);
    expect(all).not.toMatch(
      /\b(define|defined|set|sets|own|owns) the (testing|coding|engineering) standards\b/i,
    );
    expect(all).toMatch(/contribute to shared testing and coding standards/i);
  });

  it('AI accomplishment carries no numeric savings', () => {
    const ai = current.bullets.map(text).find((t) => t.includes('prompt templates'))!;
    expect(ai).not.toMatch(/\d/);
  });

  it('contains no percentages, multipliers or conversational filler', () => {
    const all = resume.summary + ' ' + symplr.roles.flatMap((r) => r.bullets.map(text)).join(' ');
    expect(all).not.toMatch(/\d+(\.\d+)?\s?%/);
    expect(all).not.toMatch(/\b\d+(\.\d+)?x\b/i);
    expect(all).not.toMatch(
      /\b(afterward it lasted|had been exhausting|Ask for|Build testability in early)\b/,
    );
  });

  it('the summary is four short paragraphs', () => {
    expect(resume.summary.split(/\n\s*\n/).filter((p) => p.trim()).length).toBe(4);
  });

  it('skills are categorized: every current skill has a category, with 3 to 6 categories', () => {
    const cats = new Set(skills.filter((s) => s.status === 'current').map((s) => s.category));
    expect(cats.size).toBeGreaterThanOrEqual(3);
    expect(cats.size).toBeLessThanOrEqual(6);
  });
});
