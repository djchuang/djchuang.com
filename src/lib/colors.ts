import choice from '../data/colors.json';

// The schemes offered in the CMS under Site > Colors. To add one, give its main
// color here and list it in public/admin/config.yml. Everything else is worked
// out from the main color and kept easy to read, in light and dark mode.
const schemes: Record<string, string> = {
  orange: '#f47b20',
  blue: '#1f5fbf',
  teal: '#0f766e',
  green: '#2f6b3c',
  plum: '#7a3b8f',
  red: '#b3312c',
  gold: '#f2b632',
  slate: '#43536b',
};

type RGB = number[];
const parse = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const format = (c: RGB) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a: string, b: string, share: number) => {
  const to = parse(b);
  return format(parse(a).map((v, i) => v * share + to[i] * (1 - share)));
};
const luminance = (hex: string) => {
  const [r, g, b] = parse(hex).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};
/** The color itself, or the nearest mix with black or white that stands out enough from the background. */
const fit = (color: string, background: string, ratio: number) => {
  const end = luminance(background) > 0.18 ? '#000000' : '#ffffff';
  for (let share = 1; share > 0; share -= 0.02) {
    const c = mix(color, end, share);
    if (contrast(c, background) >= ratio) return c;
  }
  return end;
};

export function palette(accent: string) {
  // The original orange scheme keeps its hand-picked colors.
  if (accent === schemes.orange)
    return {
      accent, onAccent: '#1f1a17',
      light: { mark: accent, link: '#a8430a', ink: '#1f1a17', soft: '#635b55', paper: '#ffffff', line: '#e4dfdb' },
      dark: { mark: accent, link: '#ff9d55', ink: '#f1ece8', soft: '#b3aaa3', paper: '#1b1715', line: '#3b3430' },
    };
  const paper = mix(accent, '#171717', 0.04);
  const ink = mix(accent, '#1a1a1a', 0.06);
  return {
    accent,
    onAccent: contrast('#ffffff', accent) >= 4.5 ? '#ffffff' : contrast(ink, accent) >= 4.5 ? ink : '#000000',
    light: { mark: fit(accent, '#ffffff', 2.5), link: fit(accent, '#ffffff', 5.5), ink, soft: mix(accent, '#5c5c5c', 0.08), paper: '#ffffff', line: mix(accent, '#e2e2e2', 0.06) },
    dark: { mark: fit(accent, paper, 3), link: fit(accent, paper, 7), ink: mix(accent, '#f0f0f0', 0.04), soft: mix(accent, '#adadad', 0.06), paper, line: mix(accent, '#383838', 0.08) },
  };
}

const { scheme, custom } = choice as { scheme: string; custom?: string };
export const accent =
  scheme === 'custom' && /^#[0-9a-f]{6}/i.test(custom ?? '') ? custom!.slice(0, 7).toLowerCase() : schemes[scheme] ?? schemes.orange;
export const colors = palette(accent);

const vars = (set: Record<string, string>) => Object.entries(set).map(([k, v]) => `--${k}:${v}`).join(';');
const dark = `color-scheme:dark;${vars(colors.dark)}`;
// Dark mode follows the visitor's device, unless they used the button in the header.
export const colorCss =
  `:root{color-scheme:light;--accent:${colors.accent};--on-accent:${colors.onAccent};${vars(colors.light)}}` +
  `@media (prefers-color-scheme:dark){:root:not([data-theme=light]){${dark}}}` +
  `:root[data-theme=dark]{${dark}}`;
