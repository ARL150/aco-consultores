import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react';
import {
  ArrowRight,
  Building2,
  CalendarRange,
  ChartPie,
  Check,
  ChevronDown,
  CircleAlert,
  CircleHelp,
  Compass,
  LoaderCircle,
  Mail,
  MapPin,
  MessageCircle,
  Network,
  Target,
  Video,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import { formatDate, MAX_DAYS, MEETINGS, mexicoDate, needsDate, PLATFORMS, SLOTS, validateContact, type ContactPayload, type FieldErrors } from '@/lib/validation';
import type { Dict, Lang } from '@/i18n/ui';

interface Props {
  services: string[];
  lang: Lang;
  t: Dict['form'];
  privacyHref: string;
  /** Respaldo si el envío automático no está disponible. */
  whatsapp?: string;
  email?: string;
}

type Status = 'idle' | 'whatsapp' | 'sending' | 'success' | 'error';
type Key = keyof ContactPayload;

const empty: ContactPayload = { name: '', company: '', email: '', phone: '', service: '', message: '', website: '', meeting: 'reply', date: '', slot: '', platform: 'any' };
const meetingIcons = { reply: Mail, video: Video, office: MapPin };
/** Iconos en el mismo orden que serviceOptions() (7 servicios + «Otro»). */
const serviceIcons: LucideIcon[] = [Compass, Building2, ChartPie, CalendarRange, Network, Workflow, Target, CircleHelp];
const REQUIRED: Key[] = ['name', 'email', 'phone', 'service', 'message'];
const MAX_MSG = 3000;

export default function ContactFormIsland({ services, lang, t, privacyHref, whatsapp, email }: Props) {
  const fields: { key: Key; label: string; type?: string; autoComplete?: string; optional?: boolean; inputMode?: 'tel' | 'email' }[] = [
    { key: 'name', label: t.name, autoComplete: 'name' },
    { key: 'company', label: t.company, autoComplete: 'organization', optional: true },
    { key: 'email', label: t.email, type: 'email', autoComplete: 'email', inputMode: 'email' },
    { key: 'phone', label: t.phone, type: 'tel', autoComplete: 'tel', inputMode: 'tel' },
  ];
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState<ContactPayload>(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState('');
  const [fallback, setFallback] = useState(false);

  /** Límites de fecha: se calculan en el navegador porque la página es estática. */
  const [range, setRange] = useState<{ min?: string; max?: string }>({});
  useEffect(() => setRange({ min: mexicoDate(1), max: mexicoDate(MAX_DAYS) }), []);

  const id = (k: string) => `${uid}-${k}`;

  // Preselección desde la sección de servicios («Solicitar este servicio»).
  useEffect(() => {
    const onPick = (e: Event) => {
      const service = (e as CustomEvent<string>).detail;
      if (!services.includes(service)) return;
      setStatus((st) => (st === 'success' || st === 'whatsapp' ? 'idle' : st));
      setValues((v) => ({ ...v, service }));
      setErrors((prev) => ({ ...prev, service: undefined }));
    };
    window.addEventListener('aco:pick-service', onPick);
    return () => window.removeEventListener('aco:pick-service', onPick);
  }, [services]);
  // Preselección desde la sección de videoconferencia.
  useEffect(() => {
    const onPick = (e: Event) => {
      const meeting = (e as CustomEvent<string>).detail;
      if (!(MEETINGS as readonly string[]).includes(meeting)) return;
      setStatus((st) => (st === 'success' || st === 'whatsapp' ? 'idle' : st));
      setValues((v) => ({ ...v, meeting }));
    };
    window.addEventListener('aco:pick-meeting', onPick);
    return () => window.removeEventListener('aco:pick-meeting', onPick);
  }, []);
  const scheduled = needsDate(values.meeting);
  const required: Key[] = scheduled ? [...REQUIRED, 'date', 'slot'] : REQUIRED;
  const validNow = validateContact(values, services, lang);
  const done = required.filter((k) => !validNow[k]).length;
  const pct = Math.round((done / required.length) * 100);

  const update = (k: Key, v: string) => {
    const next = { ...values, [k]: v };
    setValues(next);
    if (touched[k] || k === 'service' || k === 'slot') setErrors((prev) => ({ ...prev, [k]: validateContact(next, services, lang)[k] }));
  };
  const blur = (k: Key) => {
    setTouched((p) => ({ ...p, [k]: true }));
    setErrors((prev) => ({ ...prev, [k]: validateContact(values, services, lang)[k] }));
  };

  async function onSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'sending') return;
    const errs = validateContact(values, services, lang);
    setErrors(errs);
    setTouched({ name: true, company: true, email: true, phone: true, service: true, message: true, date: true, slot: true });
    const firstInvalid = (Object.keys(errs) as Key[])[0];
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(firstInvalid))}`)?.focus();
      return;
    }

    // Envío principal: abre WhatsApp con el mensaje redactado; la persona lo confirma allí.
    if (whatsapp) {
      const win = window.open(waHref(), '_blank');
      if (win) win.opener = null;
      setStatus('whatsapp');
      requestAnimationFrame(() => {
        statusRef.current?.focus({ preventScroll: true });
        statusRef.current?.scrollIntoView({ block: 'start' });
      });
      return;
    }

    setStatus('sending');
    setServerError('');
    setFallback(false);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, lang }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; errors?: FieldErrors };
      if (res.ok && data.ok) {
        setStatus('success');
        setValues(empty);
        setTouched({});
        requestAnimationFrame(() => statusRef.current?.focus());
        return;
      }
      if (res.status === 503 && (whatsapp || email)) {
        setFallback(true);
        setStatus('error');
        requestAnimationFrame(() => statusRef.current?.focus());
        return;
      }
      if (data.errors) setErrors(data.errors);
      setServerError(data.error ?? t.generic);
      setStatus('error');
    } catch {
      setServerError(t.network);
      setStatus('error');
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  const summary = () =>
    [
      values.meeting === 'video' ? t.waIntroVideo : values.meeting === 'office' ? t.waIntroOffice : t.waIntro,
      '',
      `${t.lblName}: ${values.name}`,
      !!values.company.trim() && `${t.lblCompany}: ${values.company}`,
      `${t.lblEmail}: ${values.email}`,
      `${t.lblPhone}: ${values.phone}`,
      `${t.lblService}: ${values.service}`,
      `${t.lblMeeting}: ${t.meetings[values.meeting as keyof typeof t.meetings]}`,
      scheduled && `${t.lblDate}: ${formatDate(values.date, lang)}`,
      scheduled && `${t.lblSlot}: ${t.slots[values.slot as keyof typeof t.slots]}`,
      values.meeting === 'video' && `${t.platform}: ${t.platforms[values.platform as keyof typeof t.platforms]}`,
      '',
      values.message,
    ]
      .filter((l): l is string => typeof l === 'string')
      .join('\n');

  const waHref = () => `https://wa.me/${whatsapp}?text=${encodeURIComponent(summary())}`;
  const mailHref = () => `mailto:${email}?subject=${encodeURIComponent(t.mailSubject)}&body=${encodeURIComponent(summary())}`;

  const ErrorText = ({ k }: { k: Key }) =>
    errors[k] ? (
      <p id={id(`${k}-error`)} className="form-error mt-1.5 flex items-start gap-1.5 text-sm leading-snug text-[#a33a2b]">
        <CircleAlert size={15} className="mt-0.5 shrink-0" aria-hidden="true" /> {errors[k]}
      </p>
    ) : null;

  const StepTitle = ({ n, children }: { n: number; children: string }) => (
    <span className="pb-5 flex items-center gap-3">
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-[0.8rem] font-bold text-paper ring-4 ring-gold/20">{n}</span>
      <span className="min-w-0 font-serif text-xl leading-snug text-navy">{children}</span>
      <span className="hidden h-px flex-1 bg-navy/10 sm:block" aria-hidden="true" />
    </span>
  );

  if (status === 'whatsapp') {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="form-success rounded-xl border border-navy/10 bg-white p-6 outline-none sm:p-12">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#1f7a4d] text-[#fff]">
          <MessageCircle size={26} aria-hidden="true" />
        </span>
        <h3 className="mt-6 font-serif text-[1.75rem] leading-tight text-navy sm:text-4xl">{t.waTitle}</h3>
        <p className="mt-3 max-w-md leading-relaxed text-graphite">{t.waText}</p>
        <p className="mt-6 whitespace-pre-line border-l-2 border-gold pl-4 text-[0.95rem] leading-relaxed text-graphite-500 [overflow-wrap:anywhere]">{summary()}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href={waHref()} target="_blank" rel="noopener noreferrer" className="btn bg-[#1f7a4d] text-[#fff] hover:bg-[#196540]">
            <MessageCircle size={17} aria-hidden="true" /> {t.waOpen}
          </a>
          {email && (
            <a href={mailHref()} className="btn btn-ghost">
              <Mail size={17} aria-hidden="true" /> {t.viaEmail}
            </a>
          )}
          <button type="button" onClick={() => setStatus('idle')} className="btn btn-ghost">{t.waEdit}</button>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        className="form-success relative flex min-h-[32rem] flex-col items-start justify-center overflow-hidden rounded-xl border border-navy/10 bg-white p-10 outline-none sm:p-14"
      >
        <svg viewBox="0 0 64 64" className="success-check h-16 w-16" aria-hidden="true">
          <circle cx="32" cy="32" r="30" fill="none" stroke="#B79B69" strokeWidth="2" />
          <path d="M20 33 l8 8 l16 -18" fill="none" className="stroke-navy" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h3 className="mt-8 font-serif text-3xl text-navy sm:text-4xl">{t.successTitle}</h3>
        <p className="mt-4 max-w-md leading-relaxed text-graphite-500">{t.successText}</p>
        <button type="button" onClick={() => setStatus('idle')} className="btn btn-ghost mt-10">
          {t.again}
        </button>
      </div>
    );
  }

  const inputCls = (k: Key) =>
    [
      'block min-h-12 w-full rounded-xl border bg-white px-4 py-3 text-base text-navy outline-none transition-[border-color,box-shadow] duration-300',
      'focus:border-navy focus:shadow-[0_0_0_4px_rgb(183_155_105/0.18)]',
      errors[k] ? 'border-[#a33a2b]' : 'border-navy/15 hover:border-navy/35',
    ].join(' ');
  // Etiqueta fija sobre el campo: nunca se encima con el texto, el autocompletado ni la letra ampliada.
  const labelCls = 'mb-2 block text-sm font-semibold leading-snug text-navy';
  const choiceCls = (checked: boolean, error = false) =>
    [
      'flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-[0.95rem] font-medium leading-snug text-navy transition-colors duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-ink',
      checked ? 'border-gold bg-gold/15 shadow-[0_0_0_1px_var(--color-gold)]' : error ? 'border-[#a33a2b]/50 bg-white' : 'border-navy/15 bg-white hover:border-navy/40',
    ].join(' ');
  const okMark = (k: Key) =>
    touched[k] && !validNow[k] && values[k] ? (
      <span className="field-ok pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#2f7a52]" aria-hidden="true">
        <Check size={16} strokeWidth={2.5} />
      </span>
    ) : null;

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      method="post"
      action="/api/contact"
      noValidate
      aria-describedby={id('required-note')}
      className="relative overflow-hidden rounded-xl border border-navy/10 bg-white/70 p-5 shadow-[0_40px_80px_-50px_rgb(20_39_53/0.45)] backdrop-blur sm:p-10"
    >
      {/* Barra de progreso */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs">
          <span className="font-semibold uppercase tracking-[0.18em] text-gold-ink">{t.progress}</span>
          <span className="tabular-nums text-graphite-500" aria-live="polite">
            {done} {t.progressOf} {required.length} {t.progressDone}
          </span>
        </div>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-stone" role="progressbar" aria-label={t.progress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <div className="h-full rounded-full bg-gradient-to-r from-navy to-gold transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ width: `${pct}%` }} />
        </div>
        <p id={id('required-note')} className="mt-3 text-xs text-graphite-500">
          {t.required} <span aria-hidden="true" className="text-gold-ink">*</span>
          <span className="sr-only">{t.asterisk}</span> {t.requiredEnd}
        </p>
      </div>

      {/* 1. Datos */}
      <StepTitle n={1}>{t.step1}</StepTitle>
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key}>
            <label htmlFor={id(f.key)} className={labelCls}>
              {f.label}
              {f.optional ? <span className="font-normal normal-case tracking-normal"> {t.optional}</span> : <span aria-hidden="true" className="text-gold-ink"> *</span>}
            </label>
            <div className="relative">
              <input
                id={id(f.key)}
                name={f.key}
                type={f.type ?? 'text'}
                inputMode={f.inputMode}
                autoComplete={f.autoComplete}
                value={values[f.key]}
                required={!f.optional}
                aria-required={!f.optional}
                aria-invalid={!!errors[f.key]}
                aria-describedby={errors[f.key] ? id(`${f.key}-error`) : undefined}
                onChange={(e) => update(f.key, e.target.value)}
                onBlur={() => blur(f.key)}
                className={inputCls(f.key) + ' pr-10'}
              />
              {!f.optional && okMark(f.key)}
            </div>
            <ErrorText k={f.key} />
          </div>
        ))}
      </div>

      {/* 2. Servicio */}
      <fieldset
        className="mt-10"
        aria-describedby={[id('service-hint'), errors.service ? id('service-error') : ''].filter(Boolean).join(' ')}
        aria-invalid={!!errors.service}
      >
        <legend className="block w-full p-0">
          <StepTitle n={2}>{t.step2}</StepTitle>
        </legend>
        <p id={id('service-hint')} className="mb-4 text-sm text-graphite-500">
          {t.serviceHint} <span aria-hidden="true" className="text-gold-ink">*</span>
        </p>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-2 md:grid-cols-4 md:gap-2.5">
          {services.map((s, i) => {
            const Icon = serviceIcons[i] ?? CircleHelp;
            const checked = values.service === s;
            return (
              <label
                key={s}
                className={[
                  'service-chip group relative flex min-h-[5.75rem] cursor-pointer flex-col items-stretch justify-between gap-3 rounded-xl border p-3 text-[0.84rem] sm:min-h-[6.5rem] sm:p-3.5 font-medium leading-snug transition-[border-color,background-color,color,transform,box-shadow] duration-300 hover:-translate-y-0.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-ink',
                  checked
                    ? 'border-gold bg-gold/15 text-navy shadow-[0_0_0_1px_var(--color-gold),0_14px_30px_-18px_rgb(0_0_0/0.5)]'
                    : errors.service
                      ? 'border-[#a33a2b]/50 bg-white text-navy hover:border-navy/40'
                      : 'border-navy/15 bg-white text-navy hover:border-navy/40',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="service"
                  value={s}
                  id={i === 0 ? id('service') : undefined}
                  checked={checked}
                  onChange={() => update('service', s)}
                  className="sr-only"
                />
                <span className="flex items-center justify-between">
                  <Icon size={18} strokeWidth={1.6} className={`shrink-0 ${checked ? 'text-navy' : 'text-gold-ink'}`} aria-hidden="true" />
                  <span
                    className={[
                      'inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-300',
                      checked ? 'border-gold bg-gold text-navy-900' : 'border-navy/25',
                    ].join(' ')}
                    aria-hidden="true"
                  >
                    {checked && <Check size={10} strokeWidth={3.5} />}
                  </span>
                </span>
                <span className="chip-text min-w-0 [overflow-wrap:anywhere]">{s}</span>
              </label>
            );
          })}
        </div>
        <ErrorText k="service" />
      </fieldset>

      {/* 3. Forma de atención */}
      <fieldset className="mt-10">
        <legend className="block w-full p-0">
          <StepTitle n={3}>{t.step3}</StepTitle>
        </legend>
        <div className="grid gap-2 sm:grid-cols-3 sm:gap-2.5">
          {MEETINGS.map((k) => {
            const Icon = meetingIcons[k];
            return (
              <label key={k} className={choiceCls(values.meeting === k)}>
                <input type="radio" name="meeting" value={k} checked={values.meeting === k} onChange={() => update('meeting', k)} className="sr-only" />
                <Icon size={18} strokeWidth={1.6} className="shrink-0 text-gold-ink" aria-hidden="true" />
                <span className="min-w-0 flex-1">{t.meetings[k]}</span>
                {values.meeting === k && <Check size={16} strokeWidth={2.5} className="shrink-0 text-gold-ink" aria-hidden="true" />}
              </label>
            );
          })}
        </div>
        {scheduled && (
          <div className="form-success mt-4 border-l-2 border-gold pl-4 sm:pl-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor={id('date')} className={labelCls}>
                  {t.date} <span aria-hidden="true" className="text-gold-ink">*</span>
                </label>
                <input
                  id={id('date')}
                  name="date"
                  type="date"
                  min={range.min}
                  max={range.max}
                  value={values.date}
                  required
                  aria-invalid={!!errors.date}
                  aria-describedby={errors.date ? id('date-error') : undefined}
                  onChange={(e) => update('date', e.target.value)}
                  onBlur={() => blur('date')}
                  className={inputCls('date') + ' min-w-0 appearance-none text-left'}
                />
                <ErrorText k="date" />
              </div>
              {values.meeting === 'video' && (
                <div className="min-w-0">
                  <label htmlFor={id('platform')} className={labelCls}>{t.platform}</label>
                  <div className="relative">
                  <select id={id('platform')} name="platform" value={values.platform} onChange={(e) => update('platform', e.target.value)} className={inputCls('platform') + ' appearance-none pr-11'}>
                    {PLATFORMS.map((k) => <option key={k} value={k}>{t.platforms[k]}</option>)}
                  </select>
                  <ChevronDown size={18} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gold-ink" aria-hidden="true" />
                  </div>
                </div>
              )}
            </div>
            <fieldset className="mt-5" aria-describedby={errors.slot ? id('slot-error') : undefined}>
              <legend className={labelCls.replace('mb-2', 'pb-2')}>
                {t.slot} <span aria-hidden="true" className="text-gold-ink">*</span>
              </legend>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-2">
                {SLOTS.map((k, i) => (
                  <label key={k} className={choiceCls(values.slot === k, !!errors.slot)}>
                    <input id={i === 0 ? id('slot') : undefined} type="radio" name="slot" value={k} checked={values.slot === k} onChange={() => update('slot', k)} className="sr-only" />
                    <span className="min-w-0 flex-1">
                      {t.slots[k].split(' (')[0]}
                      <span className="mt-0.5 block text-xs font-normal text-graphite-500">{t.slots[k].split(' (')[1]?.replace(')', '')}</span>
                    </span>
                    {values.slot === k && <Check size={16} strokeWidth={2.5} className="shrink-0 text-gold-ink" aria-hidden="true" />}
                  </label>
                ))}
              </div>
              <ErrorText k="slot" />
            </fieldset>
            <p className="mt-4 text-sm leading-relaxed text-graphite-500">{t.meetingNote}</p>
          </div>
        )}
      </fieldset>

      {/* 4. Mensaje */}
      <div className="mt-10">
        <StepTitle n={4}>{t.step4}</StepTitle>
        <label htmlFor={id('message')} className={labelCls}>
          {t.message} <span aria-hidden="true" className="text-gold-ink">*</span>
        </label>
        <div>
          <textarea
            id={id('message')}
            name="message"
            rows={5}
            maxLength={MAX_MSG}
            value={values.message}
            required
            aria-required
            aria-invalid={!!errors.message}
            aria-describedby={[id('message-count'), errors.message ? id('message-error') : ''].filter(Boolean).join(' ')}
            onChange={(e) => update('message', e.target.value)}
            onBlur={() => blur('message')}
            className={inputCls('message') + ' min-h-36 resize-y'}
          />
          <span id={id('message-count')} className="mt-1.5 block text-right text-xs tabular-nums text-graphite-500">
            {values.message.length} / {MAX_MSG} {t.chars}
          </span>
        </div>
        <ErrorText k="message" />
      </div>

      {/* Honeypot anti-spam (oculto para personas y lectores de pantalla) */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <input type="hidden" name="lang" value={lang} />
        <label htmlFor={id('website')}>{t.honeypot}</label>
        <input id={id('website')} name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => update('website', e.target.value)} />
      </div>

      <div ref={statusRef} tabIndex={-1} aria-live="assertive" className="outline-none">
        {status === 'error' && fallback && (
          <div role="alert" className="form-error mt-6 rounded-xl border border-gold/40 bg-gold/[0.08] p-5">
            <p className="font-serif text-xl text-navy">{t.fallbackTitle}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-graphite-500">{t.fallbackText}</p>
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              {whatsapp && (
                <a href={waHref()} target="_blank" rel="noopener noreferrer" className="btn btn-primary gap-2.5">
                  <MessageCircle size={17} aria-hidden="true" /> {t.viaWhatsapp}
                </a>
              )}
              {email && (
                <a href={mailHref()} className="btn btn-ghost gap-2.5">
                  <Mail size={17} aria-hidden="true" /> {t.viaEmail}
                </a>
              )}
            </div>
          </div>
        )}
        {status === 'error' && !fallback && serverError && (
          <p role="alert" className="form-error mt-6 flex items-start gap-2 rounded-xl border border-[#a33a2b]/30 bg-[#a33a2b]/5 p-4 text-sm text-[#7d2a1f]">
            <CircleAlert size={18} className="mt-px shrink-0" aria-hidden="true" />
            {serverError}
          </p>
        )}
      </div>

      <div className="mt-8 flex flex-col-reverse gap-5 border-t border-navy/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xs text-xs leading-relaxed text-graphite-500">
          {whatsapp && <>{t.waHint} </>}
          {t.consent}{' '}
          <a href={privacyHref} className="underline underline-offset-2 hover:text-navy">
            {t.privacy}
          </a>
          .
        </p>
        <button
          type="submit"
          disabled={status === 'sending'}
          aria-busy={status === 'sending'}
          className="btn btn-primary group/send w-full sm:w-auto sm:min-w-[14rem] gap-3 py-0 pl-5 pr-2 min-[360px]:pl-7 disabled:cursor-wait disabled:opacity-80"
        >
          {status === 'sending' ? (
            <>
              <LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> {t.sending}
            </>
          ) : (
            <>
              {whatsapp ? t.submitWa : t.submit}
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-navy-900 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/send:rotate-[-45deg]">
                {whatsapp ? <MessageCircle size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
              </span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
