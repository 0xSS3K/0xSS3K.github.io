import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkObsidian from './src/lib/remark-obsidian.mjs';
import { buildObsidianMaps, copyAttachments } from './src/lib/obsidian-links.ts';

// Build the title→slug and attachment maps once, then hand them to the remark
// plugin. The plugin runs over ALL markdown (posts + certs); posts use none of
// this syntax so it is a no-op there.
const obsidianMaps = buildObsidianMaps();
copyAttachments(obsidianMaps);

export default defineConfig({
  site: 'https://ss3k.ss3k.workers.dev',
  output: 'static',
  integrations: [sitemap()],
  markdown: {
    remarkPlugins: [[remarkObsidian, obsidianMaps]],
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
