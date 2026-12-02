// @ts-check
import { defineConfig, envField } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

import vercel from '@astrojs/vercel';

// Public origin per environment: canonical URLs, sitemap, robots and share images all read `site`.
// SITE_URL overrides it (e.g. a fixed staging domain); Vercel previews (develop) use the branch URL;
// production uses the real domain. `astro dev` ignores it and uses the local server.
const site =
  process.env.SITE_URL ??
  (process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_BRANCH_URL
    ? `https://${process.env.VERCEL_BRANCH_URL}`
    : 'https://glampingsanturban.com');

// https://astro.build/config
export default defineConfig({
  site,

  // Despliegue en Vercel
  output: 'static',

  integrations: [react(), mdx(), sitemap()],

  env: {
    schema: {
      // Private Google Calendar feed with the booked stays. Server secret: never bundled for the client.
      CALENDAR_ICS_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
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
        '@tanstack/react-form',
        '@tanstack/react-query',
        'zod',
        // Imported by every React island (cn(), button variants, shadcn primitives): missing them here
        // made /reservar/ fail to hydrate in dev, leaving the one-month server render on desktop.
        'clsx',
        'tailwind-merge',
        'class-variance-authority',
        'radix-ui',
        '@base-ui/react/number-field',
        'lucide-react',
        'maplibre-gl',
      ],
    },
  },

  adapter: vercel(),
});
