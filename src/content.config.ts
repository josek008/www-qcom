import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

function solutions(locale: 'en' | 'es') {
  return defineCollection({
    loader: glob({
      base: `./src/content/solutions/${locale}`,
      pattern: '**/*.md',
    }),
    schema: z.object({
      title: z.string().trim().min(1),
      description: z.string().trim().min(1),
      status: z.enum(['proposed', 'available']),
    }),
  });
}

const text = z.string().trim().min(1);
const summary = z.object({ title: text, description: text });
const section = summary.extend({ link: text });
const offer = section.extend({
  status: z.enum(['proposed', 'available']),
  items: z.array(summary).min(1),
});

const page = summary.extend({ lang: z.enum(['en', 'es']) });
const product = summary.extend({ status: z.enum(['proposed', 'available']) });
export const collections = {
  legal: defineCollection({
    loader: glob({ base: './src/content/legal', pattern: '**/*.md' }),
    schema: summary,
  }),
  blog: defineCollection({
    loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
    schema: summary,
  }),
  pages: defineCollection({
    loader: glob({ base: './src/content/pages', pattern: '**/*.md' }),
    schema: z.union([
      page.extend({ page: z.enum(['contact', 'pricing']) }),
      page.extend({
        page: z.enum(['solutions', 'features', 'fintech', 'industries', 'compliance']),
        groups: z.array(z.object({
          title: text,
          items: z.array(product).min(1),
        })).min(1),
      }),
      page.extend({
        page: z.literal('lifeline'),
        status: z.literal('available'),
        rows: z.array(z.tuple([text, text, text])).length(3),
      }),
    ]),
  }),
  home: defineCollection({
    loader: glob({ base: './src/content/home', pattern: '*.md' }),
    schema: z.object({
      solutions: offer.extend({ items: z.array(summary).length(2) }),
      fintech: offer,
      lifeline: offer.extend({ items: z.array(summary).length(3) }),
      features: section.extend({ status: z.enum(['proposed', 'available']) }),
      compliance: section,
      industries: section,
      closing: summary,
    }),
  }),
  solutionsEn: solutions('en'),
  solutionsEs: solutions('es'),
};
