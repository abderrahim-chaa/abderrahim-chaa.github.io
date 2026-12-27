import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import typographie from './typographie.mjs';

export default defineConfig({
  markdown: { syntaxHighlight: false },
  site: 'https://abderrahim-chaa.github.io',
  trailingSlash: 'always',
  integrations: [mdx(), typographie()],
  build: { inlineStylesheets: 'never' },
});
