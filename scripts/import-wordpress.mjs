// Converts a WordPress export (WXR .xml) to Markdown in src/content.
//
//   npm run import:wordpress -- djchuang.com.xml --alt djchuang.wordpress.com.*.xml
//
// Everything after --alt comes from the second blog, djchuang.wordpress.com.
// Those posts and pages get the tag "alt".
//
// Only published posts, published pages and the published church-directory
// links are written. Drafts, private and pending items, comments, email
// addresses of commenters and submitters, and plugin data are never written.
// Keep the .xml itself out of this repository: it contains all of those.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { XMLParser } from 'fast-xml-parser';
import TurndownService from 'turndown';
import { gfm } from '@joplin/turndown-plugin-gfm';
import { autop } from '@wordpress/autop';
import { stringify } from 'yaml';

const args = process.argv.slice(2);
const split = args.includes('--alt') ? args.indexOf('--alt') : args.length;
const [mainFiles, altFiles] = [args.slice(0, split), args.slice(split + 1)];
if (!mainFiles.length) throw new Error('Usage: npm run import:wordpress -- export.xml [--alt other-export.xml ...]');
const OUT = 'src/content';
// Routes the site builds itself, in src/pages.
const BUILT_IN = new Set(['/blog/', '/blog/archives/', '/search/']);

const list = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);
const text = (x) => String((x && typeof x === 'object' ? x['#text'] : x) ?? '');
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const decode = (s) =>
  s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e) =>
    e[0] !== '#' ? (NAMED[e] ?? m) : String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1)),
  );
const plain = (s) => decode(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const attr = (tag, name) => decode(tag.match(new RegExp(`\\b${name}\\s*=\\s*["']?([^"'\\s>\\]]+)`, 'i'))?.[1] ?? '');

// ---------------------------------------------------------------- read
const read = (alt) => (file) =>
  list(
    new XMLParser({ ignoreAttributes: false, parseTagValue: false, processEntities: false, trimValues: false }).parse(
      // WordPress can emit control characters that are not legal in XML.
      readFileSync(file, 'utf8').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, ''),
    ).rss.channel.item,
  ).map((i) => ({
    alt,
    type: text(i['wp:post_type']),
    status: text(i['wp:status']),
    password: text(i['wp:post_password']),
    id: text(i['wp:post_id']),
    slug: text(i['wp:post_name']),
    title: plain(text(i.title)),
    link: decode(text(i.link)),
    date: text(i['wp:post_date_gmt']).replace(' ', 'T') + 'Z',
    html: text(i['content:encoded']),
    excerpt: plain(text(i['excerpt:encoded'])),
    file: text(i['wp:attachment_url']),
    terms: list(i.category).map((c) => ({ kind: c['@_domain'], name: decode(text(c)) })),
    meta: Object.fromEntries(list(i['wp:postmeta']).map((m) => [text(m['wp:meta_key']), text(m['wp:meta_value'])])),
  }));
const items = [...mainFiles.flatMap(read(false)), ...altFiles.flatMap(read(true))];

const files = new Map(items.filter((i) => i.type === 'attachment').map((i) => [`${i.alt} ${i.id}`, i]));
const pathOf = (url) => new URL(url).pathname;
const letters = (html) => plain(html.replace(/<!--[\s\S]*?-->/g, '')).replace(/[^\p{L}\p{N}]/gu, '');
const entries = [];
const byPath = new Map();
// What an address on the second blog became here.
const altPaths = new Map([['/archives/', '/blog/archives/']]);
const skipped = [];
for (const e of items) {
  if (!['post', 'page'].includes(e.type) || e.status !== 'publish' || e.password) continue;
  e.path = pathOf(e.link);
  if (e.alt) {
    const old = e.path;
    if (altPaths.has(old)) { skipped.push(`${old} (replaced by ${altPaths.get(old)})`); continue; }
    if (!letters(e.html) && !/<img/.test(e.html)) { skipped.push(`${old} (no text)`); continue; }
    // djchuang.wordpress.com puts posts under /2008/07/20/. Here they are at the top, like the rest.
    if (e.type === 'post') e.path = `/${decodeURIComponent(e.slug).replace(/[^\w-]+/g, '').replace(/--+/g, '-')}/`;
    const twin = byPath.get(e.path);
    if (twin && letters(twin.html) === letters(e.html)) { altPaths.set(old, e.path); skipped.push(`${old} (same as ${e.path})`); continue; }
    if (twin || BUILT_IN.has(e.path)) e.path = e.path.replace(/\/$/, '-alt/');
    altPaths.set(old, e.path);
  }
  if (byPath.has(e.path)) throw new Error(`Two entries at ${e.path}`);
  byPath.set(e.path, e);
  entries.push(e);
}
const known = new Set(['/', '/blog/', '/blog/archives/', ...byPath.keys()]);
for (const e of entries) for (const t of e.terms) if (/^(category|post_tag)$/.test(t.kind)) known.add(`/${t.kind === 'category' ? 'category' : 'tag'}/${slugify(t.name)}/`);

function slugify(s) {
  return s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// ---------------------------------------------------------------- links
const report = { deadInternal: new Map(), dropped: new Map() };
const note = (map, key) => map.set(key, (map.get(key) ?? 0) + 1);

function fixUrl(url) {
  url = url.trim();
  if (url.startsWith('//')) url = 'https:' + url;
  // WordPress.com's image proxy, in front of this site's own files, and an old folder the site once lived in
  url = url.replace(/^https?:\/\/i\d\.wp\.com\/(?=(?:www\.)?djchuang\.com\/)/, 'https://');
  url = url.replace(/(djchuang\.com)\/rn\/(?=wp-content\/)/, '$1/');
  const alt = url.match(/^https?:\/\/djchuang\.(?:files\.)?wordpress\.com(\/[^?#]*)?(?:\?[^#]*)?(#.*)?$/i);
  if (alt && altFiles.length) {
    const path = alt[1] ?? '/';
    if (path.startsWith('/wp-content/')) return `https://djchuang.wordpress.com${path}`;
    const want = path.replace(/\/*$/, '/');
    const to = altPaths.get(want) ?? (/^\/(category|tag)\//.test(want) && known.has(want) ? want : undefined);
    return to ? to + (/^#(respond|comment)/.test(alt[2]) ? '' : (alt[2] ?? '')) : url;
  }
  const own = url.match(/^(?:https?:\/\/(?:www\.)?djchuang\.com)?(\/[^?#]*)?(\?[^#]*)?(#.*)?$/i);
  if (!own || url.startsWith('#') || !url) return url;
  let [, path = '/', query = '', hash = ''] = own;
  if (/^\/(wp-content|media)\//.test(path)) return `https://djchuang.com${path}`;
  const want = /\.\w+$/.test(path) ? path : path.replace(/\/*$/, '/');
  // Comments are not imported, so links to one go to the post.
  if (/^#(respond|comment)/.test(hash)) hash = '';
  const undated = want.replace(/^\/\d{4}\/(?:\d\d\/){0,2}(?=[^/]*[a-z])/, '/');
  for (const p of [want, undated]) if (known.has(p)) return p + hash;
  // Not in the export (a WordPress redirect, or long gone): leave it pointing at the live site.
  note(report.deadInternal, path);
  return `https://djchuang.com${path}${query}${hash}`;
}

// ---------------------------------------------------------------- embeds
function embed(url) {
  url = decode(url.trim());
  const yt = url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|v\/|shorts\/|live\/))([\w-]{11})/);
  const ytList = url.match(/youtube\.com\/(?:p\/|playlist\?list=|embed\/videoseries\?list=)([\w-]+)/);
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  const frame = (src, title) => `<iframe src="${src}" title="${title}" loading="lazy" allowfullscreen></iframe>`;
  if (yt) return frame(`https://www.youtube.com/embed/${yt[1]}`, 'YouTube video');
  if (ytList) return frame(`https://www.youtube.com/embed/videoseries?list=${/^(PL|UU|FL)/.test(ytList[1]) ? '' : 'PL'}${ytList[1]}`, 'YouTube playlist');
  if (vimeo) return frame(`https://player.vimeo.com/video/${vimeo[1]}`, 'Vimeo video');
  return `<p><a href="${url.replace(/"/g, '%22')}">${url}</a></p>`;
}

function prepare(html, alt) {
  const blocks = html.includes('<!-- wp:');
  html = html
    .replace(/\[embed\](.*?)\[\/embed\]/gs, (_, u) => `\n\n${embed(u)}\n\n`)
    .replace(/\[(?:youtube|vimeo)[= ]\s*([^\s\]]+)[^\]]*\]/g, (_, u) => `\n\n${embed(/^\d+$/.test(u) ? `https://vimeo.com/${u}` : u)}\n\n`)
    .replace(/\[tweet\s+(\S+?)\]/g, (_, u) => `\n\n${embed(u)}\n\n`)
    .replace(/\[caption([^\]]*)\]([\s\S]*?)\[\/caption\]/g, (_, a, inner) => {
      const attr = a.match(/caption="([^"]*)"/)?.[1];
      const [, media, words] = inner.match(/^\s*((?:<a\b[^>]*>\s*)?<img[^>]*>(?:\s*<\/a>)?)([\s\S]*)$/) ?? [, inner, ''];
      return `\n\n<figure>${media}<figcaption>${attr ?? words}</figcaption></figure>\n\n`;
    })
    .replace(/\[audio[\s:]([^\]]*)\]/g, (m) => {
      const src = m.match(/https?:\/\/[^"'\s\]|]+/)?.[0];
      return src ? `\n\n<audio controls src="${src}"></audio>\n\n` : '';
    })
    .replace(/\[gallery[^\]]*?ids="([^"]*)"[^\]]*\]/g, (_, ids) =>
      ids.split(',').map((id) => files.get(`${alt} ${id.trim()}`)).filter(Boolean).map((f) => `<p><img src="${f.file}" alt="${f.meta._wp_attachment_image_alt ?? ''}"></p>`).join('\n'),
    )
    .replace(/\[(formidable|link-library[\w-]*|wpgsi)[^\]]*\]/g, (_, n) => (note(report.dropped, `[${n}]`), ''))
    // wp:embed blocks hold a bare URL on its own line
    .replace(/<div class="wp-block-embed__wrapper">\s*(https?:\/\/\S+)\s*<\/div>/g, (_, u) => embed(u))
    .replace(/<!-- wp:query[ \n][\s\S]*<!-- \/wp:query -->/g, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  html = html
    .replace(/<script\b[^>]*list\.ly\/plugin\/show\?list=(\w+)[^>]*>[\s\S]*?<\/script>/gi, '<p><a href="https://list.ly/list/$1">See the list on list.ly</a></p>')
    .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, (_, n) => (note(report.dropped, `<${n.toLowerCase()}>`), ''))
    .replace(/<ins class="adsbygoogle"[\s\S]*?<\/ins>/gi, '')
    // Flash players: keep YouTube ones as an embed, drop the rest, which no browser can play
    .replace(/<object\b[\s\S]*?<\/object>/gi, (m) => {
      const yt = m.match(/https?:\/\/www\.youtube\.com\/[^"']+/);
      if (yt) return `\n\n${embed(yt[0])}\n\n`;
      note(report.dropped, '<object> (Flash)');
      return '';
    });
  html = blocks ? html : autop(html);
  // Markdown emphasis cannot start or end with a line break or a space, so move those outside.
  for (let before; before !== html; ) {
    before = html;
    html = html
      .replace(/((?:\s|&nbsp;|<br\s*\/?>)+)<\/(em|strong|b|i|del|s)>/gi, '</$2>$1')
      .replace(/<(em|strong|b|i|del|s)((?:\s[^>]*)?)>((?:\s|&nbsp;|<br\s*\/?>)+)/gi, '$3<$1$2>')
      .replace(/<\/(em|strong|b|i)><\1(?:\s[^>]*)?>/gi, '')
      .replace(/<(em|strong|b|i|del|s|div)(?:\s[^>]*)?><\/\1>/gi, '');
  }
  return html;
}

// ---------------------------------------------------------------- html to markdown
const td = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced', emDelimiter: '*' });
td.use(gfm);
td.keep(['sup', 'sub', 'ins', 'u']);
const block = (s) => `\n\n${s}\n\n`;
const cleanAttr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

td.addRule('iframe', {
  filter: 'iframe',
  replacement: (_, n) => {
    const src = n.getAttribute('src') ?? '';
    if (/amazon-adsystem|coveritlive|visibletweets|quizsnack/.test(src)) return note(report.dropped, '<iframe> (dead or ad)'), '';
    const video = embed(src);
    if (video.startsWith('<iframe')) return block(video);
    const h = parseInt(n.getAttribute('height') || n.getAttribute('style')?.match(/(?:^|[;\s])height:\s*(\d+)px/)?.[1] || '400', 10);
    const url = src.replace(/^(?:http:)?\/\//, 'https://');
    return block(`<iframe src="${cleanAttr(url)}" title="${cleanAttr(n.getAttribute('title') || 'Embedded content')}" height="${h}" loading="lazy" allowfullscreen></iframe>`);
  },
});
td.addRule('audio', {
  filter: 'audio',
  replacement: (_, n) => {
    const src = n.getAttribute('src') || n.querySelector('source')?.getAttribute('src');
    return src ? block(`<audio controls src="${cleanAttr(fixUrl(src))}"></audio>`) : '';
  },
});
td.addRule('image', {
  filter: 'img',
  replacement: (_, n) => {
    const src = fixUrl(n.getAttribute('src') || '');
    if (!src || n.getAttribute('width') === '1' || /amazon-adsystem|assoc-amazon|linksynergy\.com\/fs-bin\/show|counter\.theconversation/.test(src)) return '';
    const alt = (n.getAttribute('alt') || '').replace(/[[\]\n]+/g, ' ').trim();
    return `![${alt}](${encodeURI(decodeURI(src.replace(/%(?![\da-f]{2})/gi, '%25'))).replace(/[()]/g, (c) => (c === '(' ? '%28' : '%29'))})`;
  },
});
td.addRule('caption', { filter: 'figcaption', replacement: (c) => (c.trim() ? block(`*${c.trim().replace(/\n+/g, ' ').replace(/^\*+|\*+$/g, '')}*`) : '') });
td.addRule('link', {
  filter: (n) => n.nodeName === 'A',
  replacement: (content, n) => {
    const id = n.getAttribute('name') || n.getAttribute('id');
    const anchor = id ? `<a id="${cleanAttr(id)}"></a>` : '';
    const href = n.getAttribute('href');
    if (!href) return anchor + content;
    if (!content.trim()) return anchor;
    const url = fixUrl(href).replace(/\s/g, '%20').replace(/\(/g, '%28').replace(/\)/g, '%29');
    // A link can wrap a block (a figure); Markdown link text cannot hold blank lines.
    const inner = content.trim().replace(/\s*\n\s*/g, ' ');
    const pad = (re) => (re.test(content) ? ' ' : '');
    return `${anchor}${pad(/^[ \n]/)}[${inner}](${url})${pad(/[ \n]$/)}`;
  },
});
// A heading's own id, so that links such as /about/#bio keep working.
td.addRule('heading', {
  filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
  replacement: (content, n) => {
    const t = content.trim().replace(/\s*\n\s*/g, ' ');
    if (!t) return '';
    const id = n.getAttribute('id');
    // The page title is the only h1.
    return block(`${id && !/^h-/.test(id) ? `<a id="${cleanAttr(id)}"></a>\n\n` : ''}${'#'.repeat(Math.max(2, +n.nodeName[1]))} ${t}`);
  },
});
td.addRule('hr', { filter: 'hr', replacement: (_, n) => block(`${n.id ? `<a id="${n.id}"></a>\n\n` : ''}---`) });

const toMarkdown = (html, alt) =>
  td
    .turndown(prepare(html, alt))
    .replace(/\u00a0/g, ' ')
    .replace(/^[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim() + '\n';

// ---------------------------------------------------------------- write
function write(path, data, body) {
  const fm = Object.fromEntries(Object.entries(data).filter(([, v]) => v && v.length !== 0));
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `---\n${stringify(fm, { lineWidth: 0 })}---\n\n${body}`);
}

for (const d of ['posts', 'pages']) rmSync(join(OUT, d), { recursive: true, force: true });
const count = { post: 0, page: 0 };
for (const e of entries) {
  const { path } = e;
  if (!e.alt && BUILT_IN.has(path)) continue;
  const named = (kind) => e.terms.filter((t) => t.kind === kind).map((t) => t.name);
  const seo = [e.meta._yoast_wpseo_metadesc, e.meta._aioseo_description].map((s) => plain(s ?? '')).find((s) => s && !/[#%]/.test(s));
  const image = files.get(`${e.alt} ${e.meta._thumbnail_id}`)?.file;
  let body = toMarkdown(e.html, e.alt);
  if (path === '/church-directory/') body += directory();
  write(
    join(OUT, e.type === 'post' ? 'posts' : 'pages', path.slice(1, -1) + '.md'),
    {
      title: e.title || opening(e),
      date: e.date,
      description: e.excerpt || seo,
      image: image && encodeURI(decodeURI(fixUrl(image))),
      imageAlt: image && files.get(`${e.alt} ${e.meta._thumbnail_id}`).meta._wp_attachment_image_alt,
      categories: named('category').map((c) => c.toLowerCase().replace(/^asian[ -]american$/, 'Asian American')),
      tags: [...new Set([...named('post_tag'), ...(e.alt ? ['alt'] : [])])],
    },
    body,
  );
  count[e.type]++;
}

// For the short notes that never had a title
function opening(e) {
  const words = plain(e.html.replace(/<!--[\s\S]*?-->|\[[^\]]*\]/g, '')).replace(/https?:\/\/\S+/g, '').trim();
  if (!words) return `Untitled, ${e.date.slice(0, 10)}`;
  return words.length <= 60 ? words : words.slice(0, 60).replace(/\s\S*$/, '') + '…';
}

function directory() {
  const groups = new Map();
  for (const l of items.filter((i) => i.type === 'link_library_links' && i.status === 'publish')) {
    const url = l.meta.link_url || l.link;
    if (!/^https?:/.test(url)) continue;
    const name = l.title.replace(/([[\]\\*_])/g, '\\$1');
    const about = plain(l.meta.link_description ?? '');
    const line = `- [${name}](${encodeURI(decode(url)).replace(/%25/g, '%').replace(/[()]/g, (c) => (c === '(' ? '%28' : '%29'))})${about ? `: ${about.replace(/([[\]<*_])/g, '\\$1')}` : ''}`;
    for (const c of l.terms.length ? l.terms : [{ name: 'other' }]) {
      if (!groups.has(c.name)) groups.set(c.name, []);
      groups.get(c.name).push(line);
    }
  }
  const byName = (a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' });
  return [...groups].sort((a, b) => byName(a[0], b[0])).map(([n, ls]) => `\n## ${n}\n\n${ls.sort(byName).join('\n')}\n`).join('');
}

console.log(count, 'tagged alt:', entries.filter((e) => e.alt).length);
console.log('skipped', skipped);
console.log('dropped', Object.fromEntries(report.dropped));
console.log(`links to djchuang.com paths that are not in the export (${report.deadInternal.size}):`);
console.log([...report.deadInternal].sort((a, b) => b[1] - a[1]).map(([p, n]) => `${n} ${p}`).join('\n'));
