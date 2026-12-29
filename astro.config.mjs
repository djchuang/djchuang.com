import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://djchuang.com',
  // WordPress addresses end in a slash. Keeping them means old links still work.
  trailingSlash: 'always',
  // Short links such as /meeting/, and old addresses that WordPress forwarded.
  redirects: JSON.parse(readFileSync(new URL('./src/data/redirects.json', import.meta.url), 'utf8')),
  integrations: [sitemap()],
});
