import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react';
import {
  ArrowRight,
  Building2,
  CalendarRange,
  ChartPie,
  Check,
  CircleAlert,
  CircleHelp,
  Compass,
  LoaderCircle,
  Mail,
  MessageCircle,
  Network,
  Target,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import { validateContact, type ContactPayload, type FieldErrors } from '@/lib/validation';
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

type Status = 'idle' | 'sending' | 'success' | 'error';
type Key = keyof ContactPayload;

const empty: ContactPayload = { name: '', company: '', email: '', phone: '', service: '', message: '', website: '' };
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

  const id = (k: string) => `${uid}-${k}`;

  // Preselección desde la sección de servicios («Solicitar este servicio»).
  useEffect(() => {
    const onPick = (e: Event) => {
      const service = (e as CustomEvent<string>).detail;
      if (!services.includes(service)) return;
      setStatus((st) => (st === 'success' ? 'idle' : st));
      setValues((v) => ({ ...v, service }));
      setErrors((prev) => ({ ...prev, service: undefined }));
    };
    window.addEventListener('aco:pick-service', onPick);
    return () => window.removeEventListener('aco:pick-service', onPick);
  }, [services]);
  const validNow = validateContact(values, services, lang);
  const done = REQUIRED.filter((k) => !validNow[k]).length;
  const pct = Math.round((done / REQUIRED.length) * 100);

  const update = (k: Key, v: string) => {
    const next = { ...values, [k]: v };
    setValues(next);
    if (touched[k] || k === 'service') setErrors((prev) => ({ ...prev, [k]: validateContact(next, services, lang)[k] }));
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
    setTouched({ name: true, company: true, email: true, phone: true, service: true, message: true });
    const firstInvalid = (Object.keys(errs) as Key[])[0];
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(firstInvalid))}`)?.focus();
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
      `${t.lblName}: ${values.name}`,
      values.company && `${t.lblCompany}: ${values.company}`,
      `${t.lblEmail}: ${values.email}`,
      `${t.lblPhone}: ${values.phone}`,
      `${t.lblService}: ${values.service}`,
      '',
      values.message,
    ]
      .filter((l): l is string => typeof l === 'string')
      .join('\n');

  const ErrorText = ({ k }: { k: Key }) =>
    errors[k] ? (
      <p id={id(`${k}-error`)} className="form-error mt-1.5 flex items-center gap-1.5 text-[0.82rem] text-[#a33a2b]">
        <CircleAlert size={14} aria-hidden="true" /> {errors[k]}
      </p>
    ) : null;

  const StepTitle = ({ n, children }: { n: number; children: string }) => (
    <span className="mb-5 flex items-center gap-3">
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-[0.8rem] font-bold text-paper ring-4 ring-gold/20">{n}</span>
      <span className="font-serif text-xl text-navy">{children}</span>
      <span className="h-px flex-1 bg-navy/10" aria-hidden="true" />
    </span>
  );

  if (status === 'success') {
    return (
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        className="form-success relative flex min-h-[32rem] flex-col items-start justify-center overflow-hidden rounded-[2px] border border-navy/10 bg-white p-10 outline-none sm:p-14"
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
      'peer w-full rounded-[2px] border bg-white px-4 pb-2.5 pt-6 text-[0.98rem] text-navy outline-none transition-[border-color,box-shadow] duration-300',
      'placeholder-transparent focus:border-navy focus:shadow-[0_0_0_4px_rgb(183_155_105/0.18)]',
      errors[k] ? 'border-[#a33a2b]' : 'border-navy/15 hover:border-navy/35',
    ].join(' ');
  const labelCls =
    'pointer-events-none absolute left-4 top-2 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-graphite-500 transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-[0.95rem] peer-placeholder-shown:font-normal peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:top-2 peer-focus:text-[0.68rem] peer-focus:font-semibold peer-focus:uppercase peer-focus:tracking-[0.14em] peer-focus:text-gold-ink';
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
      className="relative overflow-hidden rounded-[2px] border border-navy/10 bg-white/70 p-6 shadow-[0_40px_80px_-50px_rgb(20_39_53/0.45)] backdrop-blur sm:p-10"
    >
      {/* Barra de progreso */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-4 text-xs">
          <span className="font-semibold uppercase tracking-[0.18em] text-gold-ink">{t.progress}</span>
          <span className="tabular-nums text-graphite-500" aria-live="polite">
            {done} {t.progressOf} {REQUIRED.length} {t.progressDone}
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
            <div className="relative">
              <input
                id={id(f.key)}
                name={f.key}
                type={f.type ?? 'text'}
                inputMode={f.inputMode}
                autoComplete={f.autoComplete}
                placeholder={f.label}
                value={values[f.key]}
                required={!f.optional}
                aria-required={!f.optional}
                aria-invalid={!!errors[f.key]}
                aria-describedby={errors[f.key] ? id(`${f.key}-error`) : undefined}
                onChange={(e) => update(f.key, e.target.value)}
                onBlur={() => blur(f.key)}
                className={inputCls(f.key) + ' pr-10'}
              />
              <label htmlFor={id(f.key)} className={labelCls}>
                {f.label}
                {f.optional ? <span className="font-normal normal-case tracking-normal"> {t.optional}</span> : <span aria-hidden="true" className="text-gold-ink"> *</span>}
              </label>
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
        <legend className="w-full">
          <StepTitle n={2}>{t.step2}</StepTitle>
        </legend>
        <p id={id('service-hint')} className="-mt-2 mb-4 text-sm text-graphite-500">
          {t.serviceHint} <span aria-hidden="true" className="text-gold-ink">*</span>
        </p>
        <div className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 md:grid-cols-4 md:gap-2.5">
          {services.map((s, i) => {
            const Icon = serviceIcons[i] ?? CircleHelp;
            const checked = values.service === s;
            return (
              <label
                key={s}
                className={[
                  'service-chip group relative flex cursor-pointer items-center gap-3 rounded-[2px] border px-4 py-3 min-[480px]:min-h-[6.5rem] min-[480px]:flex-col min-[480px]:items-stretch min-[480px]:justify-between min-[480px]:p-3.5 text-[0.84rem] font-medium leading-snug transition-[border-color,background-color,color,transform,box-shadow] duration-300 hover:-translate-y-0.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-ink',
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
                <span className="contents min-[480px]:flex min-[480px]:items-center min-[480px]:justify-between">
                  <Icon size={18} strokeWidth={1.6} className={checked ? 'text-navy' : 'text-gold-ink'} aria-hidden="true" />
                  <span
                    className={[
                      'order-last inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 min-[480px]:order-none',
                      checked ? 'border-gold bg-gold text-navy-900' : 'border-navy/25',
                    ].join(' ')}
                    aria-hidden="true"
                  >
                    {checked && <Check size={10} strokeWidth={3.5} />}
                  </span>
                </span>
                <span className="flex-1 min-[480px]:flex-none">{s}</span>
              </label>
            );
          })}
        </div>
        <ErrorText k="service" />
      </fieldset>

      {/* 3. Mensaje */}
      <div className="mt-10">
        <StepTitle n={3}>{t.step3}</StepTitle>
        <div className="relative">
          <textarea
            id={id('message')}
            name="message"
            rows={5}
            maxLength={MAX_MSG}
            placeholder={t.message}
            value={values.message}
            required
            aria-required
            aria-invalid={!!errors.message}
            aria-describedby={[id('message-count'), errors.message ? id('message-error') : ''].filter(Boolean).join(' ')}
            onChange={(e) => update('message', e.target.value)}
            onBlur={() => blur('message')}
            className={inputCls('message') + ' resize-y pb-8'}
          />
          <label htmlFor={id('message')} className={labelCls}>
            {t.message} <span aria-hidden="true" className="text-gold-ink">*</span>
          </label>
          <span id={id('message-count')} className="pointer-events-none absolute bottom-3 right-4 text-[0.7rem] tabular-nums text-graphite-500">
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
          <div role="alert" className="form-error mt-6 rounded-[2px] border border-gold/40 bg-gold/[0.08] p-5">
            <p className="font-serif text-xl text-navy">{t.fallbackTitle}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-graphite-500">{t.fallbackText}</p>
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              {whatsapp && (
                <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(summary())}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary gap-2.5">
                  <MessageCircle size={17} aria-hidden="true" /> {t.viaWhatsapp}
                </a>
              )}
              {email && (
                <a href={`mailto:${email}?subject=${encodeURIComponent(t.mailSubject)}&body=${encodeURIComponent(summary())}`} className="btn btn-ghost gap-2.5">
                  <Mail size={17} aria-hidden="true" /> {t.viaEmail}
                </a>
              )}
            </div>
          </div>
        )}
        {status === 'error' && !fallback && serverError && (
          <p role="alert" className="form-error mt-6 flex items-start gap-2 rounded-[2px] border border-[#a33a2b]/30 bg-[#a33a2b]/5 p-4 text-sm text-[#7d2a1f]">
            <CircleAlert size={18} className="mt-px shrink-0" aria-hidden="true" />
            {serverError}
          </p>
        )}
      </div>

      <div className="mt-8 flex flex-col-reverse gap-5 border-t border-navy/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xs text-xs leading-relaxed text-graphite-500">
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
          className="btn btn-primary group/send min-w-[14rem] gap-3 py-0 pl-7 pr-2 disabled:cursor-wait disabled:opacity-80"
        >
          {status === 'sending' ? (
            <>
              <LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> {t.sending}
            </>
          ) : (
            <>
              {t.submit}
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gold text-navy-900 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/send:rotate-[-45deg]">
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
