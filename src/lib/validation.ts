/** Validación compartida entre el formulario (cliente) y /api/contact (servidor). */

export interface ContactPayload {
  name: string;
  company: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  /** Tipo de atención: reply (llamada o correo), video u office. */
  meeting: string;
  /** Fecha preferida AAAA-MM-DD (solo video u office). */
  date: string;
  slot: string;
  platform: string;
  /** Campo trampa anti-spam: debe llegar vacío. */
  website?: string;
  /** Idioma de la página que envía. */
  lang?: string;
}

export type FieldErrors = Partial<Record<keyof ContactPayload, string>>;

export const MEETINGS = ['reply', 'video', 'office'] as const;
export const SLOTS = ['morning', 'afternoon'] as const;
export const PLATFORMS = ['any', 'meet', 'zoom', 'teams'] as const;
export const needsDate = (meeting: string) => meeting === 'video' || meeting === 'office';

/** Fecha AAAA-MM-DD en hora del centro de México, a `days` días de hoy. */
export const mexicoDate = (days = 0) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' }).format(Date.now() + days * 86_400_000);
export const MAX_DAYS = 90;

/** AAAA-MM-DD → «lunes, 4 de enero de 2027». */
export const formatDate = (iso: string, lang: 'es' | 'en') =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

/** El despacho atiende de lunes a viernes. */
export const isWeekend = (iso: string) => [0, 6].includes(new Date(`${iso}T12:00:00Z`).getUTCDay());

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Teléfono mexicano: 10 dígitos, opcionalmente con +52 / 52 y separadores. */
export function normalizePhone(raw: string): string {
  let d = raw.replace(/[^\d]/g, '');
  if (d.length === 12 && d.startsWith('52')) d = d.slice(2);
  if (d.length === 13 && d.startsWith('521')) d = d.slice(3);
  return d;
}

const messages = {
  es: {
    nameEmpty: 'Escribe tu nombre completo.',
    nameShort: 'El nombre parece demasiado corto.',
    nameLong: 'El nombre es demasiado largo.',
    companyLong: 'El nombre de la organización es demasiado largo.',
    emailEmpty: 'Escribe tu correo electrónico.',
    emailBad: 'Revisa el formato del correo (ejemplo: nombre@empresa.com).',
    phoneEmpty: 'Escribe un teléfono de contacto.',
    phoneBad: 'Escribe un teléfono de 10 dígitos (puedes incluir +52).',
    serviceEmpty: 'Selecciona un servicio de interés.',
    serviceBad: 'Selecciona una opción de la lista.',
    meetingBad: 'Selecciona una forma de atención.',
    dateEmpty: 'Elige una fecha.',
    dateBad: 'Elige un día de lunes a viernes, entre mañana y los próximos 90 días.',
    slotEmpty: 'Elige un horario.',
    platformBad: 'Selecciona una plataforma de la lista.',
    msgEmpty: 'Cuéntanos brevemente lo que necesitas.',
    msgShort: 'Agrega un poco más de detalle (mínimo 15 caracteres).',
    msgLong: 'El mensaje es demasiado largo (máximo 3000 caracteres).',
  },
  en: {
    nameEmpty: 'Please enter your full name.',
    nameShort: 'The name looks too short.',
    nameLong: 'The name is too long.',
    companyLong: 'The organization name is too long.',
    emailEmpty: 'Please enter your email.',
    emailBad: 'Check the email format (example: name@company.com).',
    phoneEmpty: 'Please enter a contact phone number.',
    phoneBad: 'Enter a 10-digit phone number (you may include +52).',
    serviceEmpty: 'Please select a service of interest.',
    serviceBad: 'Please select an option from the list.',
    meetingBad: 'Please select how you would like to meet.',
    dateEmpty: 'Please choose a date.',
    dateBad: 'Choose a weekday (Monday to Friday) between tomorrow and the next 90 days.',
    slotEmpty: 'Please choose a time of day.',
    platformBad: 'Please select a platform from the list.',
    msgEmpty: 'Briefly tell us what you need.',
    msgShort: 'Please add a bit more detail (at least 15 characters).',
    msgLong: 'The message is too long (maximum 3000 characters).',
  },
} as const;

export function validateContact(p: ContactPayload, allowedServices: readonly string[], lang: 'es' | 'en' = 'es', requireSchedule = true): FieldErrors {
  const m = messages[lang];
  const e: FieldErrors = {};
  const name = p.name.trim();
  if (!name) e.name = m.nameEmpty;
  else if (name.length < 3) e.name = m.nameShort;
  else if (name.length > 120) e.name = m.nameLong;

  if (p.company.trim().length > 160) e.company = m.companyLong;

  const email = p.email.trim();
  if (!email) e.email = m.emailEmpty;
  else if (!EMAIL_RE.test(email) || email.length > 200) e.email = m.emailBad;

  const phone = p.phone.trim();
  if (!phone) e.phone = m.phoneEmpty;
  else if (normalizePhone(phone).length !== 10) e.phone = m.phoneBad;

  if (!p.service) e.service = m.serviceEmpty;
  else if (!allowedServices.includes(p.service)) e.service = m.serviceBad;

  if (!(MEETINGS as readonly string[]).includes(p.meeting)) e.meeting = m.meetingBad;
  else if (needsDate(p.meeting)) {
    if (!p.date) { if (requireSchedule) e.date = m.dateEmpty; }
    else if (!isDate(p.date) || isWeekend(p.date) || p.date < mexicoDate(1) || p.date > mexicoDate(MAX_DAYS)) e.date = m.dateBad;
    if (p.slot ? !(SLOTS as readonly string[]).includes(p.slot) : requireSchedule) e.slot = m.slotEmpty;
    if (p.meeting === 'video' && !(PLATFORMS as readonly string[]).includes(p.platform)) e.platform = m.platformBad;
  }

  const msg = p.message.trim();
  if (!msg) e.message = m.msgEmpty;
  else if (msg.length < 15) e.message = m.msgShort;
  else if (msg.length > 3000) e.message = m.msgLong;

  return e;
}
