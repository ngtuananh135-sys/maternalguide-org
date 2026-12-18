// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkCitations from './src/plugins/remark-citations.mjs';

export default defineConfig({
  site: 'https://maternalguide.org',
  output: 'static',
  trailingSlash: 'always',
  integrations: [mdx(), sitemap()],
  markdown: {
    remarkPlugins: [remarkCitations],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
