// @ts-check
import { readFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import remarkNewsList from './src/plugins/remark-news-list.mjs';
import remarkCitations from './src/plugins/remark-citations.mjs';
import remarkTableScroll from './src/plugins/remark-table-scroll.mjs';

// Read the date from the published article so the sitemap and JSON-LD agree.
// Do not assign a build timestamp to evergreen navigation or tool pages.
const articleSitemap = sitemap({
  async serialize(item) {
    const path = new URL(item.url).pathname;
    if (!/^\/(?:es\/)?(?:stage-[^/]+|updates)\/[a-z0-9-]+\/$/.test(path)) return item;
    const html = await readFile(new URL(`./dist${path}index.html`, import.meta.url), 'utf8');
    for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      const data = JSON.parse(block[1]);
      if (['MedicalWebPage', 'NewsArticle'].includes(data['@type']) && data.url === item.url) {
        return { ...item, lastmod: data.dateModified };
      }
    }
    return item;
  },
});

export default defineConfig({
  site: 'https://maternalguide.org',
  output: 'static',
  trailingSlash: 'always',
  integrations: [mdx(), articleSitemap],
  markdown: {
    remarkPlugins: [remarkCitations, remarkTableScroll, remarkNewsList],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
