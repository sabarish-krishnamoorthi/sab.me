import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import {
  resumeSchema,
  experienceSchema,
  skillSchema,
  careerFactSchema,
} from '../../src/lib/schemas';
import { plain } from '../../src/lib/emphasis';

const root = join(__dirname, '../../src/content');
const load = (p: string) => parse(readFileSync(join(root, p), 'utf8'));
const files = readdirSync(join(root, 'resume')).filter((f) => f.endsWith('.yaml'));
const resume = resumeSchema.parse(load('resume/staff-qe.yaml'));
const companies = readdirSync(join(root, 'experience'))
  .filter((f) => f.endsWith('.yaml'))
  .map((f) => experienceSchema.parse(load(`experience/${f}`)))
  .sort((a, b) => a.order - b.order);
const symplr = companies[0]!;
const current = symplr.roles.find((r) => r.end === null)!;
const skills = (load('skills/skills.yaml') as unknown[]).map((s) => skillSchema.parse(s));
const facts = (load('facts/facts.yaml') as unknown[]).map((f) => careerFactSchema.parse(f));
const publicIds = new Set(
  facts
    .filter((f) => f.approvalStatus === 'approved' && f.visibility === 'public')
    .map((f) => f.id),
);
const text = (b: { text: string }) => plain(b.text);
const impactText = resume.impact.map((i) => plain(i.text)).join(' ');
const visible = current.bullets.filter((b) => b.onResume);
const visibleText = visible.map((b) => plain(b.resumeText ?? b.text)).join(' ');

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

  it('the summary is at most two sentences and carries no outcome figures', () => {
    const sentences = resume.summary.split(/(?<=\.)\s+/).filter((s) => s.trim());
    expect(sentences.length).toBeLessThanOrEqual(2);
    for (const f of ['90-minute', 'twelve', 'quarterly', 'eight to ten']) {
      expect(resume.summary.includes(f), f).toBe(false);
    }
  });

  it('opens with a selected-impact section of three or four cited outcomes', () => {
    expect(resume.impact.length).toBeGreaterThanOrEqual(3);
    expect(resume.impact.length).toBeLessThanOrEqual(4);
    for (const i of resume.impact) {
      for (const id of i.factIds) expect(publicIds.has(id), id).toBe(true);
    }
    const first = plain(resume.impact[0]!.text);
    for (const f of ['twelve engineer-days', 'three engineers', '90-minute', '200']) {
      expect(first.includes(f), f).toBe(true);
    }
  });

  it('promotes adoption and release cadence, without claiming sole credit', () => {
    expect(impactText).toMatch(/two additional products/);
    expect(impactText).toMatch(/eight to ten further teams/);
    expect(impactText).toMatch(/from quarterly to monthly after the regression was automated/);
    expect(impactText).not.toMatch(/(because of|thanks to|enabled by) (me|my)/i);
  });

  it('does not repeat impact items in the experience section', () => {
    for (const f of ['90-minute', 'eight to ten', 'quarterly', 'two additional products']) {
      expect(visibleText.includes(f), f).toBe(false);
    }
  });

  it('groups the current role into at most three groups, every bullet grouped', () => {
    expect(resume.capabilities.length).toBeLessThanOrEqual(3);
    expect(current.bullets.every((b) => b.capability)).toBe(true);
    for (const c of resume.capabilities) {
      const n = visible.filter((b) => b.capability === c.id).length;
      expect(n, c.id).toBeGreaterThanOrEqual(2);
      expect(n, c.id).toBeLessThanOrEqual(4);
    }
  });

  it('keeps regression manually initiated before merge, and never claims a CI trigger', () => {
    expect(visibleText).toMatch(/manually initiated/);
    expect(visibleText).toMatch(/before each feature merge/);
    expect(visibleText + impactText).not.toMatch(
      /(triggered|runs|run) (automatically|by CI|in CI|on every merge)/i,
    );
  });

  it('distinguishes cloud validation from cloud development', () => {
    const cloud = current.bullets.map(text).find((t) => t.includes('AWS Lambda'))!;
    expect(cloud).toMatch(/quality validation/);
    expect(cloud).not.toMatch(/\b(built|developed|implemented|deployed)\b/i);
    expect(skills.find((s) => s.id === 'aws-lambda')!.category).toMatch(/Validation/);
  });

  it('does not overstate authority: no management claim, standards are contributed to', () => {
    const all = resume.summary + ' ' + impactText + ' ' + current.bullets.map(text).join(' ');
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
    const all =
      resume.summary +
      ' ' +
      impactText +
      ' ' +
      symplr.roles.flatMap((r) => r.bullets.map(text)).join(' ');
    expect(all).not.toMatch(/\d+(\.\d+)?\s?%/);
    expect(all).not.toMatch(/\b\d+(\.\d+)?x\b/i);
    expect(all).not.toMatch(/\b(afterward it lasted|had been exhausting|Ask for)\b/);
  });

  it('shorter résumé wording keeps the same facts and its own emphasis balanced', () => {
    for (const b of current.bullets.filter((b) => b.resumeText)) {
      expect(plain(b.resumeText!).length).toBeLessThan(plain(b.text).length);
      expect((b.resumeText!.match(/\*\*/g) ?? []).length % 2).toBe(0);
    }
  });

  it('uses bold sparingly and well-formed', () => {
    const sources = [...resume.impact.map((i) => i.text), ...current.bullets.map((b) => b.text)];
    let bold = 0;
    for (const s of sources) {
      const markers = (s.match(/\*\*/g) ?? []).length;
      expect(markers % 2, s.slice(0, 40)).toBe(0);
      bold += markers / 2;
    }
    const shown = [
      ...resume.impact.map((i) => i.text),
      ...visible.map((b) => b.resumeText ?? b.text),
    ];
    const shownBold = shown.reduce((n, s) => n + (s.match(/\*\*/g) ?? []).length / 2, 0);
    expect(shownBold).toBeGreaterThanOrEqual(3);
    expect(shownBold).toBeLessThanOrEqual(6);
    expect(bold).toBeGreaterThanOrEqual(shownBold);
  });

  it('older roles are condensed to one cited line each, with titles and dates kept', () => {
    for (const c of companies.slice(1)) {
      expect(c.resumeLine, c.company).toBeTruthy();
      for (const r of c.roles) expect(r.start, `${c.company} ${r.title}`).toMatch(/^\d{4}-\d{2}$/);
    }
  });

  it('every employer states the owner-confirmed country', () => {
    expect(Object.fromEntries(companies.map((c) => [c.company, c.location]))).toEqual({
      symplr: 'United States (remote)',
      'Hexaware Technologies': 'United States and India',
      Capgemini: 'India',
      'iGATE Global Solutions': 'India',
    });
  });

  it('skills fit four résumé lines plus previous experience', () => {
    expect(resume.skillGroups.length).toBeLessThanOrEqual(4);
    const covered = new Set(resume.skillGroups.flatMap((g) => g.categories));
    for (const s of skills.filter((s) => s.status === 'current')) {
      expect(covered.has(s.category), `${s.name} (${s.category}) is not on the résumé`).toBe(true);
    }
  });
});
