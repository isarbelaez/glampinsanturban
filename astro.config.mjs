// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

import vercel from '@astrojs/vercel';

// https://astro.build/config
export default defineConfig({
  site: 'https://glampingsanturban.com',

  // Despliegue en Vercel
  output: 'static',

  integrations: [react(), mdx(), sitemap()],
  compressHTML: true,
  prefetch: true,

  vite: {
    plugins: [tailwindcss()],
    // Pre-bundle libraries that are only imported dynamically so the dev server does not
    // re-optimize (504 Outdated Optimize Dep) the first time a lightbox or carousel loads.
    optimizeDeps: {
      include: [
        'photoswipe',
        'photoswipe/lightbox',
        'embla-carousel',
        'motion',
        'react-day-picker',
        'date-fns',
        'date-fns/locale',
        'react-hook-form',
        '@hookform/resolvers/zod',
        'zod',
        'lucide-react',
        'maplibre-gl',
      ],
    },
  },

  adapter: vercel(),
});
