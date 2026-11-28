import type { APIRoute } from 'astro';
import { PRODUCTION_URL } from '../lib/site';

export const prerender = true;

// Built from the configured site so the sitemap URL is always the real domain.
export const GET: APIRoute = ({ site }) =>
  new Response(
    `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site ?? PRODUCTION_URL).href}\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
  );
