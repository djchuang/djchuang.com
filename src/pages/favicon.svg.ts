import { colors } from '../lib/colors';

export const GET = () =>
  new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="${colors.accent}"/><text x="16" y="22" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="16" fill="${colors.onAccent}">DJ</text></svg>`,
    { headers: { 'Content-Type': 'image/svg+xml' } },
  );
