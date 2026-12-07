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

/** The three groups the résumé uses for the current role's achievements. */
export const capability = z.enum(['automation', 'integration', 'leadership']);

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
      /** False when the bullet is promoted to the résumé's impact section, to avoid repeating it. */
      onResume: z.boolean().default(true),
      /** Shorter wording for the two-page résumé; the website shows the full text. */
      resumeText: z.string().optional(),
    }),
  ),
});

export const experienceSchema = z.object({
  order: z.number().int(),
  company: z.string(),
  /** Country or countries where the work was done, confirmed by the owner. */
  location: z.string(),
  note: z.string().optional(),
  clientsNote: z.string().optional(),
  /** Short label for the homepage credibility row. Defaults to the company name. */
  credibilityLabel: z.string().optional(),
  /** One-line summary used on the résumé instead of the bullets (older roles). */
  resumeLine: z.string().optional(),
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
  /** Selected engineering impact: the strongest outcomes, stated once, near the top. */
  impact: z
    .array(z.object({ text: z.string(), factIds: z.array(z.string().regex(/^F-\d{3}$/)).min(1) }))
    .default([]),
  /** Résumé skill lines: each combines one or more skill categories. */
  skillGroups: z
    .array(z.object({ label: z.string(), categories: z.array(z.string()).min(1) }))
    .default([]),
  education: z.array(z.object({ degree: z.string(), institution: z.string(), date: z.string() })),
});

export const caseStudySchema = z.object({
  title: z.string(),
  summary: z.string().min(40),
  /** Short line for the homepage list. Falls back to the summary. */
  teaser: z.string().optional(),
  /** One-sentence outcome shown as a callout near the top of the study. */
  outcome: z.string().optional(),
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
  /**
   * Optional interactive walkthrough of one workflow, using invented, synthetic data (D46).
   * `note` is the visible label that says so; it must mention synthetic data.
   */
  walkthrough: z
    .object({
      title: z.string(),
      note: z.string().regex(/synthetic/i, 'the walkthrough note must say the data is synthetic'),
      steps: z
        .array(
          z.object({
            label: z.string(),
            does: z.string(),
            example: z.string(),
            why: z.string(),
            /** What this step shows when the visitor simulates a failed check. */
            failExample: z.string().optional(),
            failWhy: z.string().optional(),
          }),
        )
        .min(3),
    })
    .optional(),
  lessons: z.array(z.string()).min(2),
  /** What the study deliberately does not claim. */
  limits: z.array(z.string()).min(1),
});

export const expertiseSchema = z.object({
  order: z.number().int(),
  id: z.string(),
  title: z.string(),
  description: z.string().min(20),
  terms: z.array(z.string()).min(2),
  evidenceFactIds: z.array(z.string().regex(/^F-\d{3}$/)).min(1),
});
