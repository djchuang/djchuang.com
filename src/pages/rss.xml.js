import rss from '@astrojs/rss';
import site from '../data/site.json';
import { getPosts, summary } from '../lib/content';

export async function GET(context) {
  const posts = (await getPosts()).slice(0, 30);
  return rss({
    title: site.title,
    description: site.tagline,
    site: context.site,
    items: posts.map((p) => ({ title: p.data.title, pubDate: p.data.date, description: summary(p, 400), link: `/${p.id}/`, categories: p.data.categories })),
  });
}
