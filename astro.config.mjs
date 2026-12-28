import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://djchuang.com',
  // WordPress addresses end in a slash. Keeping them means old links still work.
  trailingSlash: 'always',
  integrations: [sitemap()],
});
