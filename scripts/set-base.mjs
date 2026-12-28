// Links in the content are written from the top of the site: /about/. When the
// site is published in a subfolder, as GitHub Pages does without a custom
// domain, this puts the folder in front of them in the finished files.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const base = (process.env.BASE_PATH ?? '').replace(/\/+$/, '');
if (base) {
  const files = (await readdir('dist', { recursive: true })).filter((f) => /\.(html|css)$/.test(f) && !f.startsWith('admin'));
  for (const f of files) {
    const path = join('dist', f);
    const before = await readFile(path, 'utf8');
    const after = f.endsWith('.css')
      ? before.replace(/url\((["']?)\/(?!\/)/g, `url($1${base}/`)
      : before.replace(/(<[a-z][^<>]*?\s(?:href|src)=")\/(?!\/)/g, `$1${base}/`);
    if (after !== before) await writeFile(path, after);
  }
  console.log(`Links now start with ${base}/`);
}
