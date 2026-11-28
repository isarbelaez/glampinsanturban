/** Public production origin. Canonical URLs, sitemap and share images use it in production. */
export const PRODUCTION_URL = 'https://glampingsanturban.com';

/**
 * Origin used to build absolute URLs. In `astro dev` it is the local server (so share images,
 * canonical and og:url can be tested on localhost); in a build it is the configured `site`.
 */
export function getSiteUrl(astro: { url: URL; site?: URL }): URL {
  return import.meta.env.DEV ? new URL(astro.url.origin) : new URL(astro.site ?? PRODUCTION_URL);
}
