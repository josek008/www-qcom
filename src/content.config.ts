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

export const collections = {
  solutionsEn: solutions('en'),
  solutionsEs: solutions('es'),
};
