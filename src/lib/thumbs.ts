import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Listed } from './content';

// Listings show a small cropped copy of each featured image, made fresh on every build by
// src/pages/thumbs/[id].webp.ts. The originals can be several megabytes each.
export const width = 720;
export const height = 480;

/** Where a featured image chosen in the CMS sits on disk. Its address may have %-codes in it. */
export function imageFile({ data: { image } }: Listed) {
  if (!image?.startsWith('/')) return;
  let path = image;
  try { path = decodeURIComponent(image); } catch {}
  return [path, image].map((p) => join(process.cwd(), 'public', p)).find((p) => existsSync(p));
}

/** The image to show beside an entry in a listing, or undefined when it has none. */
export function thumb(post: Listed) {
  if (post.collection !== 'posts') return;
  if (/^https?:/.test(post.data.image ?? '')) return post.data.image;
  return imageFile(post) && `/thumbs/${post.id}.webp`;
}
