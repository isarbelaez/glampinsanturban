import type { APIRoute } from 'astro';
import { PRODUCTION_URL } from '../lib/site';

export const prerender = true;

// Only the production domain is indexable; develop/staging previews and local dev block crawlers.
export const GET: APIRoute = ({ site }) => {
  const origin = site ?? new URL(PRODUCTION_URL);
  const body =
    origin.origin === PRODUCTION_URL
      ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', origin).href}\n`
      : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
