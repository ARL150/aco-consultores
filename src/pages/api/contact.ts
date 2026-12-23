import type { APIRoute } from 'astro';
import { FORMSPREE_FORM_ID } from 'astro:env/server';
import { site } from '@/config/site';
import { allServiceOptions, routes, ui } from '@/i18n/ui';
import { formatDate, needsDate, normalizePhone, validateContact, type ContactPayload } from '@/lib/validation';

/** Esta ruta se ejecuta en el servidor (función de Vercel); el resto del sitio es estático. */
export const prerender = false;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

/** Envío nativo (sin JavaScript): se responde con redirección, nunca con datos en la URL. */
const redirect = (estado: 'ok' | 'error' | 'invalido', lang: 'es' | 'en') =>
  new Response(null, { status: 303, headers: { Location: `${routes.request[lang]}?estado=${estado}`, 'Cache-Control': 'no-store' } });

export const POST: APIRoute = async ({ request }) => {
  const type = request.headers.get('content-type') ?? '';
  const isForm = type.includes('application/x-www-form-urlencoded') || type.includes('multipart/form-data');
  if (!isForm && !type.includes('application/json')) {
    return json({ ok: false, error: 'Formato de solicitud no válido.' }, 415);
  }

  let body: Partial<ContactPayload>;
  try {
    body = isForm ? (Object.fromEntries(await request.formData()) as Partial<ContactPayload>) : await request.json();
  } catch {
    return isForm ? redirect('error', 'es') : json({ ok: false, error: 'No se pudo leer la solicitud.' }, 400);
  }
  const lang = body.lang === 'en' ? 'en' : 'es';
  const result = await handle(body, lang, !isForm);
  if (isForm) return redirect(result.status === 200 ? 'ok' : result.status === 422 ? 'invalido' : 'error', lang);
  return result;
};

const serverMsg = {
  es: {
    disabled: 'El formulario aún no está habilitado. Por favor, inténtalo más tarde.',
    failed: 'No pudimos enviar tu solicitud en este momento. Inténtalo de nuevo en unos minutos.',
  },
  en: {
    disabled: 'The form is not enabled yet. Please try again later.',
    failed: 'We could not send your request right now. Please try again in a few minutes.',
  },
};

async function handle(body: Partial<ContactPayload>, lang: 'es' | 'en', requireSchedule: boolean): Promise<Response> {
  const m = serverMsg[lang];

  const payload: ContactPayload = {
    name: String(body.name ?? ''),
    company: String(body.company ?? ''),
    email: String(body.email ?? ''),
    phone: String(body.phone ?? ''),
    service: String(body.service ?? ''),
    message: String(body.message ?? ''),
    website: String(body.website ?? ''),
    meeting: String(body.meeting || 'reply'),
    date: String(body.date ?? ''),
    slot: String(body.slot ?? ''),
    platform: String(body.platform || 'any'),
  };

  // Honeypot: los bots suelen llenar todos los campos. Se responde 200 sin reenviar.
  if (payload.website) return json({ ok: true });

  const errors = validateContact(payload, allServiceOptions, lang, requireSchedule);
  if (Object.keys(errors).length) return json({ ok: false, errors }, 422);

  if (!FORMSPREE_FORM_ID) {
    console.error('[contact] FORMSPREE_FORM_ID no está configurado.');
    return json({ ok: false, error: m.disabled }, 503);
  }

  const f = ui.es.form;
  const meeting = f.meetings[payload.meeting as keyof typeof f.meetings];
  const schedule = needsDate(payload.meeting)
    ? {
        fecha_preferida: payload.date ? formatDate(payload.date, 'es') : 'Por acordar',
        horario_preferido: f.slots[payload.slot as keyof typeof f.slots] ?? 'Por acordar',
        ...(payload.meeting === 'video' ? { plataforma: f.platforms[payload.platform as keyof typeof f.platforms] } : {}),
      }
    : {};

  try {
    const res = await fetch(`https://formspree.io/f/${encodeURIComponent(FORMSPREE_FORM_ID)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: `${needsDate(payload.meeting) ? `Solicitud de ${meeting.toLowerCase()}` : 'Nueva solicitud de información'} — ${site.name}`,
        _replyto: payload.email.trim(),
        nombre: payload.name.trim(),
        organizacion: payload.company.trim() || '—',
        email: payload.email.trim(),
        telefono: normalizePhone(payload.phone),
        servicio: payload.service,
        atencion: meeting,
        ...schedule,
        mensaje: payload.message.trim(),
        idioma: lang,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error('[contact] Formspree respondió', res.status, await res.text().catch(() => ''));
      return json({ ok: false, error: m.failed }, 502);
    }
    return json({ ok: true });
  } catch (err) {
    console.error('[contact] Error de red con Formspree', err);
    return json({ ok: false, error: m.failed }, 502);
  }
}

export const ALL: APIRoute = () => json({ ok: false, error: 'Método no permitido.' }, 405);
