import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    description: z.string().optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    series: z.string().optional(),
    format: z.enum(['essay', 'talk', 'update', 'excerpt']).default('essay'),
    category: z.string().optional(),
    tags: z.array(z.string()).default([]),
    origin: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    photo: z.string().optional(),
    photoAlt: z.string().optional(),
    photoCaption: z.string().optional(),
  }),
});

export const collections = { blog, pages };
