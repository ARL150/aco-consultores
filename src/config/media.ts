/**
 * FOTOGRAFÍA
 * El sitio usa composiciones gráficas propias (curvas topográficas generadas en build)
 * mientras no exista fotografía autorizada. Para usar fotografía real:
 *   1. Coloque la imagen en src/assets/ (JPG/PNG de al menos 1600 px de ancho).
 *   2. Impórtela aquí, p. ej.:  import hero from '@/assets/hero.jpg';
 *   3. Asígnela:                export const heroImage = { src: hero, alt: 'Descripción precisa' };
 * Astro la convertirá automáticamente a AVIF/WebP con dimensiones explícitas.
 * Use solo fotografías propias o con licencia, sin personas no autorizadas.
 */
import type { ImageMetadata } from 'astro';

export interface SiteImage {
  src: ImageMetadata;
  alt: string;
}

export const heroImage: SiteImage | null = null;
export const aboutImage: SiteImage | null = null;
