import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// Note: When hosting on GitHub Pages under https://swathianil.github.io/swathianil-site/
// keep `site` and `base` as below. If you later attach a custom domain (e.g. https://swathianil.com),
// change `site` to 'https://swathianil.com' and `base` to '/'.
export default defineConfig({
  site: 'https://swathianil.github.io',
  base: '/swathianil-site',
  trailingSlash: 'ignore',
  integrations: [
    mdx(),
    preact(),
    sitemap({
      filter: (page) => !page.endsWith('/preview/'),
    }),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
      wrap: true,
    },
  },
});
