// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkCitations from './src/plugins/remark-citations.mjs';
import remarkTableScroll from './src/plugins/remark-table-scroll.mjs';

export default defineConfig({
  site: 'https://maternalguide.org',
  output: 'static',
  trailingSlash: 'always',
  integrations: [mdx(), sitemap()],
  markdown: {
    remarkPlugins: [remarkCitations, remarkTableScroll],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
