import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { cabinOgPages, ogSlug, planOgPages, staticOgPages, type OgPage } from '../../data/og';

export const prerender = true;

const WIDTH = 1200;
const HEIGHT = 630;
const root = process.cwd();

export const getStaticPaths = (async () => {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).map(
    (post): OgPage => ({
      slug: `blog-${ogSlug(post.id)}`,
      title: post.data.title,
      subtitle: post.data.description,
      photo: post.data.heroImage ?? '/images/principal.webp',
    })
  );
  return [...staticOgPages, ...cabinOgPages, ...planOgPages, ...posts].map((page) => ({
    params: { slug: page.slug },
    props: { page },
  }));
}) satisfies GetStaticPaths;

const dataUri = (buffer: Buffer, mime: string) =>
  `data:${mime};base64,${buffer.toString('base64')}`;

const publicDir = path.join(root, 'public');

/** Resolves a public/ path, refusing anything (e.g. `../` in front matter) that escapes public/. */
const publicFile = (file: string) => {
  const resolved = path.join(publicDir, file);
  if (!resolved.startsWith(publicDir + path.sep)) {
    throw new Error(`OG image path "${file}" resolves outside public/`);
  }
  return resolved;
};

/** Photo behind the text, cropped to the card size. satori reads jpeg and png, not webp. */
const photoUri = async (photo: string) =>
  dataUri(
    await sharp(publicFile(photo))
      .resize(WIDTH, HEIGHT, { fit: 'cover' })
      .jpeg({ quality: 82 })
      .toBuffer(),
    'image/jpeg'
  );

const logoUri = async () =>
  dataUri(
    await sharp(path.join(root, 'public/images/logo.png')).resize(88, 88).png().toBuffer(),
    'image/png'
  );

const fontFile = (weight: 400 | 600) =>
  readFile(
    path.join(root, `node_modules/@fontsource/outfit/files/outfit-latin-${weight}-normal.woff`)
  );

export const GET: APIRoute = async ({ props }) => {
  const { page } = props as { page: OgPage };
  const [photo, logo, regular, semibold] = await Promise.all([
    photoUri(page.photo),
    logoUri(),
    fontFile(400),
    fontFile(600),
  ]);

  const titleSize = page.title.length > 40 ? 58 : 72;

  // satori takes a plain element tree; no JSX needed.
  const tree = {
    type: 'div',
    props: {
      style: {
        display: 'flex',
        width: WIDTH,
        height: HEIGHT,
        position: 'relative',
        background: '#0E1A2B',
      },
      children: [
        {
          type: 'img',
          props: {
            src: photo,
            width: WIDTH,
            height: HEIGHT,
            style: { position: 'absolute', top: 0, left: 0 },
          },
        },
        {
          type: 'div',
          props: {
            style: {
              position: 'absolute',
              top: 0,
              left: 0,
              width: WIDTH,
              height: HEIGHT,
              backgroundImage:
                'linear-gradient(to top, rgba(14,26,43,0.92) 0%, rgba(14,26,43,0.55) 45%, rgba(14,26,43,0.15) 100%)',
            },
          },
        },
        {
          type: 'div',
          props: {
            style: {
              position: 'absolute',
              top: 48,
              left: 64,
              display: 'flex',
              alignItems: 'center',
              gap: 20,
            },
            children: [
              {
                type: 'img',
                props: { src: logo, width: 72, height: 72, style: { borderRadius: 36 } },
              },
              {
                type: 'div',
                props: {
                  style: { color: '#F5F1EA', fontSize: 34, fontWeight: 600, letterSpacing: 1 },
                  children: 'Glamping Santurbán',
                },
              },
            ],
          },
        },
        {
          type: 'div',
          props: {
            style: {
              position: 'absolute',
              left: 64,
              right: 64,
              bottom: 56,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    color: '#FFFFFF',
                    fontSize: titleSize,
                    fontWeight: 600,
                    lineHeight: 1.05,
                  },
                  children: page.title,
                },
              },
              {
                type: 'div',
                props: {
                  style: { color: '#2BA3C4', fontSize: 34, fontWeight: 400, lineHeight: 1.25 },
                  children: page.subtitle,
                },
              },
            ],
          },
        },
      ],
    },
  };

  const svg = await satori(tree as Parameters<typeof satori>[0], {
    width: WIDTH,
    height: HEIGHT,
    fonts: [
      { name: 'Outfit', data: regular, weight: 400, style: 'normal' },
      { name: 'Outfit', data: semibold, weight: 600, style: 'normal' },
    ],
  });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } }).render().asPng();

  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
