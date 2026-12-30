import { readFileSync } from 'node:fs';
import { copyFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// @astrojs/sitemap lists every page in sitemap-0.xml, written fresh on each build.
// This also puts that list at /sitemap.xml, the address people and search tools try first.
// (The plugin starts a second file at 45,000 pages. This site has about 4,000.)
const sitemapXml = {
  name: 'sitemap-xml',
  hooks: {
    'astro:build:done': ({ dir }) => copyFile(new URL('sitemap-0.xml', dir), new URL('sitemap.xml', dir)),
  },
};

export default defineConfig({
  site: 'https://djchuang.com',
  // WordPress addresses end in a slash. Keeping them means old links still work.
  trailingSlash: 'always',
  // Short links such as /meeting/, and old addresses that WordPress forwarded.
  redirects: JSON.parse(readFileSync(new URL('./src/data/redirects.json', import.meta.url), 'utf8')),
  // The search page asks search engines not to list it, so it stays out of the sitemap.
  // sitemapXml copies what sitemap() writes, so it has to come second.
  integrations: [sitemap({ filter: (page) => new URL(page).pathname !== '/search/' }), sitemapXml],
});
