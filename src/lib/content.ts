import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Fact = CollectionEntry<'facts'>['data'];

/** The only path pages may use to read facts: approved AND public. */
export async function getPublicFacts(): Promise<Fact[]> {
  const all = await getCollection('facts');
  return all
    .map((e) => e.data)
    .filter((f) => f.approvalStatus === 'approved' && f.visibility === 'public');
}

/** Resolve a fact id, failing the build if it is missing or not publishable. */
export async function requireFact(id: string): Promise<Fact> {
  const facts = await getPublicFacts();
  const fact = facts.find((f) => f.id === id);
  if (!fact)
    throw new Error(`Fact ${id} is missing, unapproved or private; it cannot be rendered.`);
  return fact;
}

export async function getMetrics(ids: string[]) {
  const facts = await Promise.all(ids.map(requireFact));
  return facts.map((f) => {
    if (!f.metric) throw new Error(`Fact ${f.id} has no metric block.`);
    return { id: f.id, ...f.metric };
  });
}

export async function getExperience() {
  const entries = await getCollection('experience');
  return entries.map((e) => e.data).sort((a, b) => a.order - b.order);
}

export async function getSkillsByStatus() {
  const entries = await getCollection('skills');
  const skills = entries.map((e) => e.data).sort((a, b) => a.order - b.order);
  return {
    current: skills.filter((s) => s.status === 'current'),
    historical: skills.filter((s) => s.status === 'historical'),
    learning: skills.filter((s) => s.status === 'learning'),
  };
}

export async function getResume(id = 'staff-qe') {
  const entry = await getEntry('resume', id);
  if (!entry || !entry.data.published) throw new Error(`Résumé ${id} is not published.`);
  return entry.data;
}

/**
 * Draft content is excluded from production builds by status. SHOW_DRAFTS=true is used only for
 * the owner's local review build (npm run build:drafts), which is never deployed.
 */
export const showDrafts = process.env['SHOW_DRAFTS'] === 'true';

export async function getCaseStudies() {
  const entries = await getCollection('caseStudies');
  return entries
    .filter((e) => e.data.approvalStatus === 'approved' || showDrafts)
    .sort((a, b) => a.data.order - b.data.order);
}

export async function getExpertise() {
  const entries = await getCollection('expertise');
  return entries.map((e) => e.data).sort((a, b) => a.order - b.order);
}

export { yearsOfExperience, formatYearMonth, formatRange, formatDate } from './dates';
