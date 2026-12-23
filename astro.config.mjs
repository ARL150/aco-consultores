// @ts-check
import { defineConfig, envField } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

/**
 * URL pública (canonical, Open Graph, sitemap).
 * Prioridad: PUBLIC_SITE_URL → dominio de producción de Vercel → valor local.
 */
const site =
  process.env.PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:4321');

export default defineConfig({
  site,
  // Todo el sitio es estático; solo /api/contact se ejecuta como función (prerender = false).
  output: 'static',
  adapter: vercel(),
  trailingSlash: 'never',
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: { prefixDefaultLocale: false },
  },
  compressHTML: true,
  build: { inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  integrations: [
    react(),
    sitemap({
      filter: (page) => !/\/(404|solicitud|request)\/?$/.test(page),
      i18n: { defaultLocale: 'es', locales: { es: 'es-MX', en: 'en' } },
    }),
  ],
  env: {
    schema: {
      // Formspree: ID del formulario (p. ej. "xyzabcd"). Solo se lee en el servidor.
      FORMSPREE_FORM_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      // "false" para la versión pública definitiva (indexable). Cualquier otro valor = modo revisión.
      PUBLIC_REVIEW_MODE: envField.string({ context: 'client', access: 'public', optional: true, default: 'true' }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
