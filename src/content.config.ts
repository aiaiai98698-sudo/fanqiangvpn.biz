import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articleSchema = z.object({
  title: z.string(),
  description: z.string(),
  h1: z.string().optional(),
  category: z.enum(['vpn', 'airports', 'reviews', 'wiki', 'diagnostics', 'pricing']),
  subCategory: z.string().optional(),
  brandSlug: z.string().optional(),
  primaryKeyword: z.string(),
  secondaryKeywords: z.array(z.string()).default([]),
  publishedAt: z.string(),
  updatedAt: z.string(),
  verifiedAt: z.string().optional(),
  evidenceTier: z
    .enum(['site_measured', 'vendor_official', 'user_provided', 'third_party', 'historical', 'editorial', 'unverified'])
    .default('editorial'),
  answerFirst: z.string(),
  faqs: z
    .array(
      z.object({
        q: z.string(),
        a: z.string(),
      })
    )
    .default([]),
  relatedLinks: z
    .array(
      z.object({
        title: z.string(),
        href: z.string(),
      })
    )
    .default([]),
  draft: z.boolean().default(false),
});

export const collections = {
  guides: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/guides' }),
    schema: articleSchema,
  }),
  reviews: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/reviews' }),
    schema: articleSchema,
  }),
  wiki: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/wiki' }),
    schema: articleSchema,
  }),
  diagnostics: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/diagnostics' }),
    schema: articleSchema,
  }),
  pillars: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/pillars' }),
    schema: articleSchema,
  }),
  compare: defineCollection({
    loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/compare' }),
    schema: articleSchema,
  }),
};
