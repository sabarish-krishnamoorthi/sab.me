import { z } from 'astro/zod';

/**
 * Content schemas (see docs/content-model.md). Kept free of Astro virtual modules so unit tests
 * can import them directly. src/content.config.ts wires them into collections.
 */
export const approvalStatus = z.enum(['approved', 'draft']);
export const visibility = z.enum(['public', 'private']);
export const sourceType = z.enum(['owner', 'resume-2017', 'document']);

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD');
const yearMonth = z.string().regex(/^\d{4}-\d{2}$/, 'YYYY-MM');

export const careerFactSchema = z.object({
  id: z.string().regex(/^F-\d{3}$/),
  text: z.string().min(8),
  sourceType,
  approvalStatus,
  visibility,
  updatedAt: isoDate,
  /** Present only for facts shown as headline metrics. */
  metric: z
    .object({
      value: z.string(),
      label: z.string(),
      explanation: z.string().min(10),
    })
    .optional(),
});

export const roleSchema = z.object({
  title: z.string(),
  entity: z.string().optional(),
  start: yearMonth,
  end: yearMonth.nullable(),
  bullets: z.array(
    z.object({
      text: z.string(),
      factIds: z.array(z.string()).default([]),
    }),
  ),
});

export const experienceSchema = z.object({
  order: z.number().int(),
  company: z.string(),
  note: z.string().optional(),
  clientsNote: z.string().optional(),
  roles: z.array(roleSchema).min(1),
});

export const skillStatus = z.enum(['current', 'historical', 'learning']);

export const skillSchema = z.object({
  order: z.number().int(),
  id: z.string(),
  name: z.string(),
  category: z.string(),
  status: skillStatus,
  evidenceFactId: z.string().optional(),
});

export const resumeSchema = z.object({
  roleFocus: z.string(),
  published: z.boolean(),
  updatedAt: isoDate,
  pdfPath: z.string().startsWith('/'),
  headline: z.string(),
  summary: z.string(),
  highlightFactIds: z.array(z.string()).min(1),
  education: z.array(z.object({ degree: z.string(), institution: z.string(), date: z.string() })),
});
