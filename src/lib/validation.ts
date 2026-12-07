/** Validación compartida entre el formulario (cliente) y /api/contact (servidor). */

export interface ContactPayload {
  name: string;
  company: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  /** Campo trampa anti-spam: debe llegar vacío. */
  website?: string;
  /** Idioma de la página que envía. */
  lang?: string;
}

export type FieldErrors = Partial<Record<keyof ContactPayload, string>>;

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
    msgEmpty: 'Briefly tell us what you need.',
    msgShort: 'Please add a bit more detail (at least 15 characters).',
    msgLong: 'The message is too long (maximum 3000 characters).',
  },
} as const;

export function validateContact(p: ContactPayload, allowedServices: readonly string[], lang: 'es' | 'en' = 'es'): FieldErrors {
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

  const msg = p.message.trim();
  if (!msg) e.message = m.msgEmpty;
  else if (msg.length < 15) e.message = m.msgShort;
  else if (msg.length > 3000) e.message = m.msgLong;

  return e;
}
