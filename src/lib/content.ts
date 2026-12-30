import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export type Listed = Post | CollectionEntry<'pages'>;
export const byDate = (a: Listed, b: Listed) => +b.data.date - +a.data.date;
const live = ({ data }: { data: { draft: boolean } }) => !data.draft || import.meta.env.DEV;

export const getPages = () => getCollection('pages', live);
export const getPosts = async () =>
  (await getCollection('posts', live)).sort(byDate);

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const zone = { timeZone: 'America/Los_Angeles' } as const;
export const longDate = (d: Date) => d.toLocaleDateString('en-US', { ...zone, year: 'numeric', month: 'long', day: 'numeric' });
export const shortDate = (d: Date) => d.toLocaleDateString('en-US', { ...zone, month: 'short', day: 'numeric' });
export const year = (d: Date) => d.toLocaleDateString('en-US', { ...zone, year: 'numeric' });

export function groupBy<T extends Listed>(posts: T[], keys: (p: T) => string[]) {
  const groups = new Map<string, { name: string; posts: T[] }>();
  for (const post of posts)
    for (const name of keys(post)) {
      const slug = slugify(name);
      if (!groups.has(slug)) groups.set(slug, { name, posts: [] });
      groups.get(slug)!.posts.push(post);
    }
  return groups;
}

const listCategories = async () =>
  [...groupBy(await getPosts(), (p) => p.data.categories)]
    .map(([slug, { name }]) => ({ name, url: `/category/${slug}/` }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
let categories: ReturnType<typeof listCategories> | undefined;
/** Every category in use, A to Z. Worked out once per build, because each page's footer lists them. */
export const getCategories = () => (import.meta.env.DEV ? listCategories() : (categories ??= listCategories()));

/** The entry's own description, or the opening words of its text. */
export function summary(entry: { body?: string; data: { description?: string } }, max = 180) {
  if (entry.data.description) return entry.data.description;
  const text = (entry.body ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/^[#>\-\s|]+/gm, '')
    .replace(/\\(.)/g, '$1')
    .replace(/[*~`]|\[\s*\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length <= max ? text : text.slice(0, max).replace(/\s\S*$/, '') + '…';
}
