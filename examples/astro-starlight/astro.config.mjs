import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  output: 'static',
  base: '/syntyr-starlight/',
  site: 'https://example.com',
  integrations: [
    starlight({
      title: 'Syntyr Documentation',
      customCss: ['./src/styles/syntyr.css'],
      head: [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex' } }],
      sidebar: [{ label: 'Start here', items: [{ label: 'Overview', slug: '' }, { label: 'Getting started', slug: 'getting-started' }] }],
    }),
  ],
});
