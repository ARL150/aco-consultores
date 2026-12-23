/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CONFIGURACIÓN CENTRAL DE ACO CONSULTORES
 * ─────────────────────────────────────────────────────────────────────────────
 *  Toda la información comercial del sitio vive aquí.
 *
 *  Convención: cada dato que aún no ha sido validado por el cliente lleva
 *  `confirmed: false` (o `verified: false`). Los componentes lo respetan:
 *   - Datos de contacto y WhatsApp sin confirmar: solo se muestran en modo
 *     revisión, con la etiqueta «Por confirmar»; en producción se ocultan.
 *   - Coordenadas sin verificar: el mapa no coloca marcador.
 *   - Contenido «propuesto» (servicios, metodología, misión…): se muestra con
 *     la nota de borrador mientras `contentApproved` sea false.
 *
 *  Para aprobar algo, basta con cambiar su bandera a `true`.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { PUBLIC_REVIEW_MODE } from 'astro:env/client';

/** Modo revisión: noindex, robots bloqueado y aviso de versión preliminar. */
export const reviewMode = PUBLIC_REVIEW_MODE !== 'false';

export interface ConfirmableValue {
  value: string;
  /** true solo cuando el cliente haya validado que el dato es vigente. */
  confirmed: boolean;
}

export const site = {
  name: 'ACO Consultores',
  shortName: 'ACO',
  /** Significado de las siglas ACO. */
  fullName: 'Asesoría para la Calidad de las Organizaciones',
  tagline: 'Consultoría empresarial en Xalapa, Veracruz',
  description:
    'ACO Consultores ofrece consultoría y acompañamiento empresarial en Xalapa, Veracruz: análisis, planeación y soluciones estratégicas para organizaciones que buscan avanzar.',
  locale: 'es_MX',
  lang: 'es-MX',
  foundingYear: null as number | null, // PENDIENTE: no publicar sin confirmación.

  /**
   * Bandera global de contenido institucional (servicios, metodología,
   * misión, visión, valores, sectores). Mientras sea false se muestran
   * notas discretas de «propuesta pendiente de validación».
   */
  contentApproved: true,

  address: {
    street: 'Calle Río Tesechoacan 51',
    neighborhood: 'Colonia Cuauhtémoc',
    postalCode: '91069',
    city: 'Xalapa-Enríquez',
    state: 'Veracruz',
    stateCode: 'VER',
    country: 'México',
    countryCode: 'MX',
  },

  /**
   * GEOLOCALIZACIÓN
   * `mapsQuery` es la dirección en el formato que Google Maps reconoce (verificado en dic. 2026:
   * Google la resuelve como «C. Río Tesechoacan 51, Cuauhtémoc, 91069 Xalapa-Enríquez» y coloca su pin).
   * Si el cliente confirma las coordenadas exactas de la puerta, escríbalas en `pin` y ponga
   * `verified: true`: los enlaces de mapas y el JSON-LD usarán las coordenadas.
   */
  geo: {
    mapsQuery: 'C. Río Tesechoacan 51, Cuauhtémoc, 91069 Xalapa-Enríquez, Ver., México',
    verified: false,
    pin: null as { lat: number; lng: number } | null,
  },

  contact: {
    /** Teléfono de contacto. Formato E.164 sin «+». */
    phone: { value: '522282243637', display: '228 224 3637', confirmed: true },
    /** Correo de contacto. */
    email: { value: 'vargasrubin@hotmail.com', confirmed: true } satisfies ConfirmableValue,
    /** WhatsApp: 228 104 9913 (distinto del teléfono). Formato internacional sin «+». */
    whatsapp: {
      number: '522281049913',
      confirmed: true,
      // El mensaje predeterminado está en src/i18n/ui.ts (whatsapp.message), en ambos idiomas.
    },
  },

  /** Horario: PENDIENTE. Mientras sea null no se publica en ningún lugar. */
  openingHours: null as string | null,

  /** Perfiles sociales verificados. Vacío: no se inventan perfiles. */
  social: [] as { label: string; href: string }[],

  /**
   * LOGOTIPO
   * El identificador «ACO / Consultores» del componente Logo.astro es PROVISIONAL.
   * Cuando el cliente entregue su logotipo oficial, coloque el SVG en
   * src/assets/logo.svg y sustitúyalo en Logo.astro.
   */
  logoIsProvisional: true,

  /** Responsable del tratamiento de datos para el aviso de privacidad. PENDIENTE. */
  privacyOwner: null as string | null,
} as const;

/** Secciones navegables (los textos están en src/i18n/ui.ts). */
export const navIds = ['inicio', 'nosotros', 'servicios', 'metodologia', 'ubicacion', 'contacto'] as const;
export type NavId = (typeof navIds)[number];

/** Servicios PROPUESTOS — pendientes de validación. Textos en src/i18n/ui.ts. */
export const serviceIcons = {
  'consultoria-empresarial': 'Compass',
  'administracion-gestion': 'Building2',
  'analisis-costos': 'ChartPie',
  'planeacion-presupuestos': 'CalendarRange',
  'organizacion-empresarial': 'Network',
  'optimizacion-procesos': 'Workflow',
  'asesoria-estrategica': 'Target',
} as const;
export type ServiceSlug = keyof typeof serviceIcons;

/** Sectores PROPUESTOS — no implican clientes o proyectos comprobados. */
export const sectorIcons = ['Store', 'Landmark', 'Sprout', 'TrendingUp'] as const;

/* ───────────────────────── Utilidades derivadas ───────────────────────── */

const a = site.address;
export const fullAddress = `${a.street}, ${a.neighborhood}, C.P. ${a.postalCode}, ${a.city}, ${a.state}, ${a.country}`;
export const addressLines = [a.street, `${a.neighborhood}, C.P. ${a.postalCode}`, `${a.city}, ${a.state}, ${a.country}`];

/** Muestra un dato de contacto solo si está confirmado, o en modo revisión. */
export const canShow = (item: { confirmed: boolean }) => item.confirmed || reviewMode;

const q = encodeURIComponent(site.geo.mapsQuery);
const pin = site.geo.verified ? site.geo.pin : null;

/** Enlaces de mapas: por coordenadas si están verificadas; si no, por la dirección completa. */
export const mapLinks = {
  google: pin
    ? `https://www.google.com/maps/search/?api=1&query=${pin.lat},${pin.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${q}`,
  directions: pin
    ? `https://www.google.com/maps/dir/?api=1&destination=${pin.lat},${pin.lng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${q}`,
  apple: pin
    ? `https://maps.apple.com/?ll=${pin.lat},${pin.lng}&q=${encodeURIComponent(site.name)}`
    : `https://maps.apple.com/?address=${q}&q=${encodeURIComponent(site.name)}`,
  waze: pin
    ? `https://waze.com/ul?ll=${pin.lat},${pin.lng}&navigate=yes`
    : `https://waze.com/ul?q=${q}&navigate=yes`,
};



/** Mapa de Google embebido (sin API key). Google ubica la dirección completa por sí mismo. */
export const googleEmbed = (lang: 'es' | 'en') =>
  pin
    ? `https://www.google.com/maps?q=${pin.lat},${pin.lng}&hl=${lang}&z=17&output=embed`
    : `https://www.google.com/maps?q=${q}&hl=${lang}&z=17&output=embed`;
