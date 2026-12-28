// Copies images, audio and documents that the content still loads from the
// WordPress site into public/, at the same address, then points the content at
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

const REMOTE = /https:\/\/djchuang\.com(\/(?:wp-content|media)\/[^\s"')<>?#]+\.\w+)/g;
const files = (await readdir('src/content', { recursive: true })).filter((f) => f.endsWith('.md')).map((f) => join('src/content', f));
const paths = new Set();
for (const f of files) for (const [, p] of (await readFile(f, 'utf8')).matchAll(REMOTE)) paths.add(p);

const have = new Set();
const failed = [];
const queue = [...paths];
let bytes = 0;
async function worker() {
  for (let p; (p = queue.pop()); ) {
    const to = join('public', decodeURIComponent(p));
    try {
      if (!to.startsWith('public/')) throw new Error('unsafe path');
      if (!(await stat(to).catch(() => null))) {
        const res = await fetch('https://djchuang.com' + p);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        if (/text\/html/.test(res.headers.get('content-type') ?? '')) throw new Error('got a web page, not a file');
        await mkdir(dirname(to), { recursive: true });
        await pipeline(Readable.fromWeb(res.body), createWriteStream(to + '.part'));
        await rename(to + '.part', to);
      }
      bytes += (await stat(to)).size;
      have.add(p);
    } catch (e) {
      failed.push(`${p}: ${e.cause?.message ?? e.message}`);
    }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));

for (const f of files) {
  const before = await readFile(f, 'utf8');
  const after = before.replace(REMOTE, (url, p) => (have.has(p) ? p : url));
  if (after !== before) await writeFile(f, after);
}
console.log(`${have.size} of ${paths.size} files copied (${(bytes / 1e6).toFixed(1)} MB)`);
if (failed.length) console.log('Not copied, still loaded from djchuang.com:\n' + failed.sort().join('\n'));
