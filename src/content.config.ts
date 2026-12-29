import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const visualKind = z.enum(['multisensory', 'bandit', 'rtms', 'geospatial', 'semantic']);

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    summary: z.string(),
    year: z.string(),
    role: z.string(),
    stack: z.array(z.string()),
    visual: visualKind.default('multisensory'),
    featured: z.boolean().default(false),
    order: z.number().default(99),
    repoUrl: z.string().url().optional(),
    paperUrl: z.string().url().optional(),
    paperLabel: z.string().optional(),
    hasMath: z.boolean().default(false),
    hasInteractive: z.boolean().default(false),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    kind: z.enum(['Visual Explainer', 'Interactive Essay', 'Research Note', 'Engineering']).default('Visual Explainer'),
    visual: visualKind.default('multisensory'),
    featured: z.boolean().default(false),
    hasMath: z.boolean().default(false),
    hasInteractive: z.boolean().default(false),
    relatedPaperUrl: z.string().url().optional(),
    relatedCodeUrl: z.string().url().optional(),
  }),
});

export const collections = { projects, writing };
