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

/** The five capabilities the résumé balances. Used to group bullets of the current role. */
export const capability = z.enum(['integration', 'automation', 'leadership', 'standards', 'ai']);

export const roleSchema = z.object({
  title: z.string(),
  entity: z.string().optional(),
  start: yearMonth,
  end: yearMonth.nullable(),
  bullets: z.array(
    z.object({
      text: z.string(),
      factIds: z.array(z.string()).default([]),
      capability: capability.optional(),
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
  /** Optional. Empty by default: achievements live once, in the experience section. */
  highlightFactIds: z.array(z.string()).default([]),
  /** Capability labels, in display order, for grouping the current role's bullets. */
  capabilities: z.array(z.object({ id: capability, label: z.string() })).default([]),
  education: z.array(z.object({ degree: z.string(), institution: z.string(), date: z.string() })),
});

export const caseStudySchema = z.object({
  title: z.string(),
  summary: z.string().min(40),
  order: z.number().int(),
  approvalStatus,
  updatedAt: isoDate,
  role: z.string(),
  period: z.string(),
  stack: z.array(z.string()).min(1),
  /** Approved public facts this study rests on. Rendered as the Evidence section. */
  evidenceIds: z.array(z.string().regex(/^F-\d{3}$/)).min(1),
  /** Generalized flow, rendered as an ordered diagram. Never the employer's real topology. */
  diagram: z.object({
    title: z.string(),
    caption: z.string(),
    /** Heading of the annotation column beside the stages. */
    annotationLabel: z.string().optional(),
    steps: z.array(z.object({ label: z.string(), detail: z.string() })).min(3),
    /** Optional split at the end of the flow, e.g. into several downstream products. */
    fanOut: z.object({ label: z.string(), targets: z.array(z.string()).min(2).max(3) }).optional(),
  }),
  lessons: z.array(z.string()).min(2),
  /** What the study deliberately does not claim. */
  limits: z.array(z.string()).min(1),
});
