# ACO Consultores — Sitio web corporativo

Sitio corporativo de **ACO Consultores** (Xalapa-Enríquez, Veracruz).
Hecho con Astro 7, TypeScript, Tailwind CSS 4, React (solo en el formulario), Motion, Lucide, y Google Maps (embed).

**Funciones principales**

- Bilingüe: español (`/`) e inglés (`/en`), con selector de idioma, `hreflang` y textos en `src/i18n/ui.ts`.
- Panel de accesibilidad: tamaño de texto (90–140 %), alto contraste, reducir animaciones, subrayar enlaces y espaciado de lectura. Se guarda en el dispositivo.
- Barra de progreso de lectura, botón «volver arriba» con anillo de progreso y header que se oculta al bajar y reaparece al subir.
- Animaciones con Motion: títulos palabra por palabra, apariciones escalonadas, parallax sutil y foco de luz en tarjetas. Respetan `prefers-reduced-motion` y la opción del panel.
- App instalable (PWA) con el nombre «ACO»: `public/site.webmanifest`, `public/sw.js` y `src/components/AppShell.astro`.
- Mapa de Google Maps con carga diferida y botones de Cómo llegar, Google Maps y Apple Maps.
- Header adaptable: si la navegación no cabe (p. ej. con texto ampliado), pasa a menú hamburguesa automáticamente.

> **Estado: versión preliminar para revisión del cliente.** Varios contenidos y datos de contacto están marcados como
> pendientes de confirmación. Consulte la sección «Pendiente de confirmar».

## Ejecutar localmente

```bash
npm install
cp .env.example .env     # complete FORMSPREE_FORM_ID para que el formulario envíe
npm run dev              # http://localhost:4321
npm run build            # astro check + build de producción
npm run preview
npm run brand            # regenera iconos e imagen para compartir
```

Requiere Node.js 22 o superior.

## Variables de entorno

| Variable | Contexto | Descripción |
| --- | --- | --- |
| `FORMSPREE_FORM_ID` | Servidor (secreta) | ID del formulario de Formspree (lo que sigue a `/f/`). Sin ella, `/api/contact` responde 503 con un mensaje claro: **nunca simula un envío exitoso**. |
| `PUBLIC_REVIEW_MODE` | Pública | `true` por defecto: `noindex`, `robots.txt` bloqueado y etiquetas «Por confirmar». Cambie a `false` solo cuando el cliente valide el contenido. |
| `PUBLIC_SITE_URL` | Build | URL pública definitiva (canonical, Open Graph, sitemap). En Vercel se usa el dominio de producción si se omite. |

## Formulario de contacto

`src/pages/api/contact.ts` es la única ruta de servidor (función de Vercel). Valida los datos de nuevo en el servidor
(`src/lib/validation.ts`), descarta bots con un campo trampa y reenvía a Formspree. El ID del formulario nunca llega al
navegador. Si JavaScript no está disponible, el formulario hace POST y redirige a `/solicitud?estado=…`.

**Envío principal:** el formulario abre WhatsApp (`site.contact.whatsapp`) con el mensaje redactado. `/api/contact` y Formspree
quedan como respaldo si no hay WhatsApp configurado o si el navegador no tiene JavaScript.

Configuración de Formspree: cree una cuenta, cree un formulario con el correo de destino que confirme el cliente
y copie el ID en `FORMSPREE_FORM_ID`.

## Desplegar en Vercel

1. Importe el repositorio en Vercel. Se detecta Astro automáticamente (adaptador `@astrojs/vercel` ya configurado).
2. En **Settings → Environment Variables**, agregue `FORMSPREE_FORM_ID` y, para la versión pública, `PUBLIC_REVIEW_MODE=false` y `PUBLIC_SITE_URL`.
3. Haga el deploy. Asigne el dominio definitivo en **Settings → Domains**.

## Dónde editar la información

- **`src/config/site.ts`**: datos del negocio (dirección, coordenadas, teléfono, correo, WhatsApp, iconos de servicios, banderas de aprobación).
- **`src/i18n/ui.ts`**: todos los textos en español e inglés (servicios, metodología, sectores, misión, visión, valores, formularios…).

Cada dato no confirmado tiene `confirmed: false` / `verified: false`:

- Teléfono, correo y WhatsApp sin confirmar: se muestran con la etiqueta «Por confirmar» solo en modo revisión y se **ocultan** en producción.
- Coordenadas sin verificar: el mapa y los botones usan la dirección (`geo.mapsQuery`) y Google coloca su propio pin.
- `contentApproved: false`: servicios, metodología, sectores y misión/visión/valores muestran una nota de «propuesta».
- `geo.mapsQuery`: consulta de la dirección en el formato que Google Maps reconoce.

Fotografía: `src/config/media.ts` (instrucciones dentro). Logotipo: `src/config/logo.ts` y `src/components/Logo.astro`; tras modificarlo, `npm run brand` regenera los iconos y la imagen para compartir.

## Pendiente de confirmar con el cliente

1. **Ubicación exacta.** Google Maps reconoce «C. Río Tesechoacan 51, Cuauhtémoc, 91069 Xalapa-Enríquez» y coloca su pin (se usa en el mapa y los botones). El cliente debe confirmar que el pin de Google está en la puerta correcta; si no, copiar las coordenadas exactas en `site.geo.pin` con `verified: true`.
2. **Teléfono y WhatsApp** 228 212 3906: confirmado (dic. 2026).
3. **Correo** vargasrubin@acoconsultores.com: verificar que el buzón ya exista y reciba mensajes.
4. **Servicios** propuestos (7 áreas).
5. **Metodología**, **sectores**, **misión, visión y valores**.
6. **Logotipo oficial**: aplicado. Está vectorizado a partir de un JPG; si el cliente tiene el archivo original (AI/SVG), conviene usarlo.
7. **Fotografía** autorizada para hero y sección Nosotros.
8. **Aviso de privacidad**: responsable del tratamiento y revisión jurídica.
9. Redes sociales y dominio definitivo (no se publicó nada de esto).
10. Cualquier mención a integrantes del equipo (no se publicó ninguna).
