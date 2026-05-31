import { defineConfig } from 'astro/config';
import remarkGfm from 'remark-gfm';
import { remarkWikiImages } from './src/plugins/remark-wiki-images.js';

export default defineConfig({
  site: 'https://alexzeh.com',
  trailingSlash: 'always',
  markdown: {
    remarkPlugins: [remarkGfm, remarkWikiImages],
  },
});
