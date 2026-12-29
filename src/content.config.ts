import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The file path is the address: pages/about/family.md is /about/family/.
const generateId = ({ entry }: { entry: string }) => entry.replace(/\.md$/, '');
// The CMS saves an emptied optional field as ''.
const optional = z.string().nullish().transform((v) => v || undefined);

const base = {
  title: z.string(),
  date: z.coerce.date(),
  description: optional,
  image: optional,
  imageAlt: optional,
  draft: z.boolean().default(false),
};

export const collections = {
  posts: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/posts', generateId }),
    schema: z.object({ ...base, categories: z.array(z.string()).nullish().transform((v) => v ?? []), tags: z.array(z.string()).nullish().transform((v) => v ?? []) }),
  }),
  pages: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/pages', generateId }),
    schema: z.object({ ...base, tags: z.array(z.string()).nullish().transform((v) => v ?? []) }),
  }),
  home: defineCollection({
    loader: glob({ pattern: 'home.md', base: './src/content', generateId }),
    schema: z.object({ title: z.string(), description: optional }),
  }),
};
