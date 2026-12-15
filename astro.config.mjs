// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

// Served from GitHub Pages at /swg-server-tracker/.
export default defineConfig({
  site: 'https://magaoidh-swg.github.io',
  base: '/swg-server-tracker',
  trailingSlash: 'ignore',
  integrations: [react()],
  vite: { plugins: [tailwindcss()] }
});
