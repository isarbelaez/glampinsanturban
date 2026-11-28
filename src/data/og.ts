import { cabins } from './cabins';
import { plansData } from './plans';
import { formatCop, getCabinStartingPrice, getStartingPrice } from '../lib/pricing';

/** Everything an Open Graph image needs: the page's own photo plus its real title and subtitle. */
export interface OgPage {
  slug: string;
  title: string;
  subtitle: string;
  /** Path under public/, used as the photo behind the text. */
  photo: string;
}

/** URL-safe slug: lowercase, no accents, hyphens only. Shared by the generator and the Layout. */
export const ogSlug = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Maps a page pathname to the slug of its image. Unknown pages use the home image. */
export function ogSlugForPath(pathname: string): string {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return 'home';
  if (parts[0] === 'cabanas' && parts[1]) return `cabana-${ogSlug(parts[1])}`;
  if (parts[0] === 'planes' && parts[1]) return `plan-${ogSlug(parts[1])}`;
  if (parts[0] === 'blog' && parts[1]) return `blog-${ogSlug(parts[1])}`;
  const slug = ogSlug(parts[0]);
  return knownStaticSlugs.has(slug) ? slug : 'home';
}

export const staticOgPages: OgPage[] = [
  {
    slug: 'home',
    title: 'Escapa a la naturaleza sin perder el confort',
    subtitle: 'Cabañas, fogata y planes en el páramo de Santurbán',
    photo: '/images/el-cielo/cielo-7.webp',
  },
  {
    slug: 'reservar',
    title: 'Reserva tu estadía',
    subtitle: 'Elige cabaña, plan y fechas. Confirmamos por WhatsApp',
    photo: '/images/el-cielo/cielo-1.webp',
  },
  {
    slug: 'experiencias',
    title: 'Experiencias en el páramo',
    subtitle: 'Hostal, camping, glamping y pasadías en Santurbán',
    photo: '/images/paisaje.webp',
  },
  {
    slug: 'nosotros',
    title: 'Nuestra historia',
    subtitle: 'De una fundación del agua a un glamping en el páramo',
    photo: '/images/cabaña.webp',
  },
  {
    slug: 'blog',
    title: 'Blog de Glamping Santurbán',
    subtitle: 'Historias y consejos del páramo',
    photo: '/images/principal.webp',
  },
];

const knownStaticSlugs = new Set(staticOgPages.map((page) => page.slug));

export const cabinOgPages: OgPage[] = cabins.map((cabin) => ({
  slug: `cabana-${cabin.slug}`,
  title: cabin.name,
  subtitle: `Desde ${formatCop(getCabinStartingPrice(cabin.slug))} por noche`,
  photo: cabin.image,
}));

export const planOgPages: OgPage[] = plansData.map((plan) => ({
  slug: `plan-${ogSlug(plan.slug)}`,
  title: plan.title,
  subtitle: `Desde ${getStartingPrice(plan).replace(/\s*\(.*\)/, '')} por noche`,
  photo: plan.image,
}));
