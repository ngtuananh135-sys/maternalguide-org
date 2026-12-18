import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Mirrors data/schema/article-frontmatter.schema.json (the source of truth).
const source = z.object({
  id: z.string().regex(/^S[0-9]+$/),
  organization: z.string(),
  title: z.string(),
  url: z.url(),
});

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

// Same publication states as the Python validation gate. Never emit drafts in production.
const auditStatus = z.enum(['draft', 'cross_audited', 'verified']).refine(
  status => !import.meta.env.PROD || status !== 'draft',
  'Draft content cannot be published',
);

const guideSchema = z.object({
    title: z.string().min(10).max(90),
    description: z.string().min(50).max(170),
    stage: z.enum(['stage-1', 'stage-2', 'stage-3', 'stage-4']),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    country: z.literal('US'),
    evidence_pack_id: z.string().regex(/^ep-s[1-4]-[a-z0-9-]+$/),
    disclaimer_version: z.string(),
    last_verified: date,
    review_interval_months: z.union([z.literal(6), z.literal(12)]),
    next_review_due: date,
    audit_status: auditStatus,
    cover_image: z.string().regex(/^\/images\/[a-z0-9-]+\.(jpg|jpeg|png|webp)$/).optional(),
    cover_alt: z.string().min(10).max(160).optional(),
    age_bands: z.array(z.enum(['0-3m', '4-12m', '12-24m', '24-36m'])).optional(),
    sources: z.array(source).min(2),
});

const guides = defineCollection({
  // Articles live outside web/ in d:\SucKhoe\content\ (owned by the editor).
  loader: glob({ pattern: 'stage-*/*.mdx', base: '../content' }),
  schema: guideSchema,
});

// US Spanish (es-US) guides in content/es/stage-*/*.mdx. Same schema as `guides`.
// The base stays at ../content (which always exists), so an empty or missing
// content/es/ folder just yields zero entries: getCollection('guidesEs') returns [].
const guidesEs = defineCollection({
  loader: glob({ pattern: 'es/stage-*/*.mdx', base: '../content' }),
  schema: guideSchema,
});

const updates = defineCollection({
  // Daily US maternal/family news, safety recalls & practical parenting updates.
  loader: glob({ pattern: 'updates/*.mdx', base: '../content' }),
  schema: z.object({
    title: z.string().min(10).max(100),
    description: z.string().min(50).max(180),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    category: z.enum(['safety-recall', 'health-policy', 'news', 'practical']),
    published_date: date,
    last_verified: date,
    country: z.literal('US'),
    brief_id: z.string().regex(/^ub-[a-z0-9-]+$/),
    disclaimer_version: z.string(),
    audit_status: auditStatus,
    related_stage: z.enum(['stage-1', 'stage-2', 'stage-3', 'stage-4']).optional(),
    cover_image: z.string().regex(/^\/images\/[a-z0-9-]+\.(jpg|jpeg|png|webp)$/).optional(),
    cover_alt: z.string().min(10).max(160).optional(),
    sources: z.array(source).min(1),
  }),
});

export const collections = { guides, guidesEs, updates };
