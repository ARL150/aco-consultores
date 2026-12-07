import type { APIRoute } from 'astro';
import { reviewMode } from '@/config/site';

/** En modo revisión se bloquea la indexación; en producción se permite y se declara el sitemap. */
export const GET: APIRoute = ({ site }) => {
  const body = reviewMode
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
