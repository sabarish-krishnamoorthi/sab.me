import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import {
  careerFactSchema,
  experienceSchema,
  skillSchema,
  resumeSchema,
  caseStudySchema,
  expertiseSchema,
} from './lib/schemas';

/**
 * Everything under src/content is public by construction. Private material lives in .private/ only.
 * Build-time guarantees: schemas (src/lib/schemas.ts); cross-record integrity in
 * tests/unit/content.test.ts; output scan in scripts/check-dist.mjs.
 */
const facts = defineCollection({
  loader: file('src/content/facts/facts.yaml'),
  schema: careerFactSchema,
});

const experience = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/experience' }),
  schema: experienceSchema,
});

const skills = defineCollection({
  loader: file('src/content/skills/skills.yaml'),
  schema: skillSchema,
});

const resume = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/resume' }),
  schema: resumeSchema,
});

const caseStudies = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/case-studies' }),
  schema: caseStudySchema,
});

const expertise = defineCollection({
  loader: file('src/content/expertise/expertise.yaml'),
  schema: expertiseSchema,
});

export const collections = { facts, experience, skills, resume, caseStudies, expertise };
