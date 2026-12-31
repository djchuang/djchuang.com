import type { APIRoute, GetStaticPaths } from 'astro';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { getPosts } from '../../lib/content';
import { height, imageFile, width } from '../../lib/thumbs';

export const getStaticPaths = (async () =>
  (await getPosts()).flatMap((post) => {
    const file = imageFile(post);
    return file ? [{ params: { id: post.id }, props: { file } }] : [];
  })) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const original = await readFile(props.file);
  try {
    const small = await sharp(original)
      .rotate()
      .resize(width, height, { fit: 'cover', position: sharp.strategy.attention })
      .flatten({ background: '#ffffff' })
      .webp({ quality: 75 })
      .toBuffer();
    return new Response(new Uint8Array(small));
  } catch (error) {
    // One odd file should not stop the whole site from publishing.
    console.warn(`Could not shrink ${props.file}, so listings use it as it is:`, error);
    return new Response(new Uint8Array(original));
  }
};
