// Copies images, audio and documents that the content still loads from the
// two WordPress blogs into public/, then points the content at
// the copies. Run it while the WordPress site is still online:
//
//   npm run import:media
//
// Safe to run again: only files that are still remote are fetched.
import { createWriteStream } from 'node:fs';
import { mkdir, readdir, readFile, writeFile, rename, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const REMOTE = /https:\/\/djchuang\.(?:wordpress\.)?com\/(?:wp-content|media)\/[^\s"')<>?#]+\.\w+/g;
// Files from the second blog get a folder of their own, so the two cannot overwrite each other.
const local = (url) => new URL(url).pathname.replace(/^\/wp-content\/uploads\//, /wordpress/.test(url) ? '/wp-content/uploads/alt/' : '$&');
const files = (await readdir('src/content', { recursive: true })).filter((f) => f.endsWith('.md')).map((f) => join('src/content', f));
const paths = new Set();
for (const f of files) for (const [p] of (await readFile(f, 'utf8')).matchAll(REMOTE)) paths.add(p);

// Hosts and GitHub reject or struggle with very large files (Cloudflare Pages stops at 25 MB).
const MAX = 20e6;
const have = new Map(); // address in the content -> address of the copy
const failed = [];
const queue = [...paths];
let bytes = 0;
async function copy(p) {
  const to = join('public', decodeURIComponent(local(p)));
  if (!to.startsWith('public/')) throw new Error('unsafe path');
  if (!(await stat(to).catch(() => null))) {
    const res = await fetch(p);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (/text\/html/.test(res.headers.get('content-type') ?? '')) throw new Error('got a web page, not a file');
    const size = Number(res.headers.get('content-length'));
    if (size > MAX) {
      await res.body.cancel();
      throw new Error(`too large (${(size / 1e6).toFixed(0)} MB)`);
    }
    await mkdir(dirname(to), { recursive: true });
    await pipeline(Readable.fromWeb(res.body), createWriteStream(to + '.part'));
    await rename(to + '.part', to);
  }
  bytes += (await stat(to)).size;
}
async function worker() {
  for (let p; (p = queue.pop()); ) {
    // WordPress loses resized copies (name-300x200.jpg) more often than originals, so fall back to those.
    const original = p.replace(/-\d+x\d+(?=\.\w+$)/, '');
    try {
      await copy(p).then(() => have.set(p, local(p)), (e) => {
        if (original === p || !/HTTP 404/.test(e.message)) throw e;
        return copy(original).then(() => have.set(p, local(original)));
      });
    } catch (e) {
      failed.push(`${p}: ${e.cause?.message ?? e.message}`);
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));

for (const f of files) {
  const before = await readFile(f, 'utf8');
  const after = before.replace(REMOTE, (url) => have.get(url) ?? url);
  if (after !== before) await writeFile(f, after);
}
console.log(`${have.size} of ${paths.size} files copied (${(bytes / 1e6).toFixed(1)} MB)`);
if (failed.length) console.log('Not copied, still loaded from the old address:\n' + failed.sort().join('\n'));
