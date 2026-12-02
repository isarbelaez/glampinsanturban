import { asset } from '../utils/assets';

export type CabinSlug = 'entre-nubes' | 'el-cielo';

export interface Cabin {
  slug: CabinSlug;
  name: string;
  tagline: string;
  description: string;
  image: string;
  gallery: string[];
  highlights: string[];
  /** Recently added cabin: shows a small "Nueva" badge. */
  isNew?: boolean;
}

export const cabins: Cabin[] = [
  {
    slug: 'entre-nubes',
    name: 'Cabaña Entre Nubes',
    tagline: 'La cabaña original, con calefacción y vista a la montaña.',
    description:
      'Nuestra primera cabaña, pensada para descansar en el páramo con calefacción, baño privado y una zona de estar con vista panorámica.',
    image: asset('/images/cabaña.webp'),
    // Cover and living room first, then exteriors alternate with interiors so look-alikes never sit together.
    gallery: [
      asset('/images/cabaña.webp'),
      asset('/images/paisaje.webp'),
      ...[5, 6, 7].map((n) => asset(`/images/entre-nubes/entre-nubes-${n}.webp`)),
      asset('/images/cama.webp'),
      ...[8, 1, 9, 3, 2, 10, 4].map((n) => asset(`/images/entre-nubes/entre-nubes-${n}.webp`)),
    ],
    highlights: [
      'Calefacción',
      'Baño privado',
      'Nevera minibar',
      'Wifi',
      'Smart TV',
      'Malla catamarán',
      'Fogatero',
      'Chimenea',
      'Sofá cama',
      'Comedor',
      'Cafetera',
      'Vista a la montaña',
    ],
  },
  {
    slug: 'el-cielo',
    isNew: true,
    name: 'Cabaña El Cielo',
    tagline: 'La más nueva: madera oscura, ventanal y terraza sobre el páramo.',
    description:
      'Nuestra cabaña más reciente, con interior en madera, ventanal hacia la terraza y baño privado, rodeada de montañas.',
    image: asset('/images/el-cielo/cielo-5.webp'),
    gallery: [1, 5, 8, 9, 6, 10, 2, 12, 11, 4, 3].map((n) =>
      asset(`/images/el-cielo/cielo-${n}.webp`)
    ),
    highlights: ['Interior en madera', 'Ventanal y terraza', 'Baño privado'],
  },
];

export const getCabin = (slug: string) => cabins.find((c) => c.slug === slug);
