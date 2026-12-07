import { useId, useRef, useState, type SubmitEvent } from 'react';
import { ArrowRight, CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react';
import { validateContact, type ContactPayload, type FieldErrors } from '@/lib/validation';
import type { Dict, Lang } from '@/i18n/ui';

interface Props {
  services: string[];
  lang: Lang;
  t: Dict['form'];
  privacyHref: string;
}

type Status = 'idle' | 'sending' | 'success' | 'error';

const empty: ContactPayload = { name: '', company: '', email: '', phone: '', service: '', message: '', website: '' };

export default function ContactFormIsland({ services, lang, t, privacyHref }: Props) {
  const fields: { key: keyof ContactPayload; label: string; type?: string; autoComplete?: string; optional?: boolean; inputMode?: 'tel' | 'email' }[] = [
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
  const [touched, setTouched] = useState<Partial<Record<keyof ContactPayload, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState('');

  const id = (k: string) => `${uid}-${k}`;

  const update = (k: keyof ContactPayload, v: string) => {
    const next = { ...values, [k]: v };
    setValues(next);
    if (touched[k]) setErrors((prev) => ({ ...prev, [k]: validateContact(next, services, lang)[k] }));
  };
  const blur = (k: keyof ContactPayload) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors((prev) => ({ ...prev, [k]: validateContact(values, services, lang)[k] }));
  };

  async function onSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === 'sending') return;
    const errs = validateContact(values, services, lang);
    setErrors(errs);
    setTouched({ name: true, company: true, email: true, phone: true, service: true, message: true });
    const firstInvalid = (Object.keys(errs) as (keyof ContactPayload)[])[0];
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#${CSS.escape(id(firstInvalid))}`)?.focus();
      return;
    }

    setStatus('sending');
    setServerError('');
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
      if (data.errors) setErrors(data.errors);
      setServerError(data.error ?? t.generic);
      setStatus('error');
    } catch {
      setServerError(t.network);
      setStatus('error');
    }
    requestAnimationFrame(() => statusRef.current?.focus());
  }

  const inputCls = (k: keyof ContactPayload) =>
    [
      'peer w-full rounded-[2px] border bg-white px-4 pb-2.5 pt-6 text-[0.98rem] text-navy outline-none transition-[border-color,box-shadow] duration-300',
      'placeholder-transparent focus:border-navy focus:shadow-[0_0_0_3px_rgb(20_39_53/0.12)]',
      errors[k] ? 'border-[#a33a2b]' : 'border-navy/15 hover:border-navy/35',
    ].join(' ');
  const labelCls =
    'pointer-events-none absolute left-4 top-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-graphite-500 transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-[0.95rem] peer-placeholder-shown:font-normal peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:top-2 peer-focus:text-[0.7rem] peer-focus:font-semibold peer-focus:uppercase peer-focus:tracking-[0.14em] peer-focus:text-navy';

  const ErrorText = ({ k }: { k: keyof ContactPayload }) =>
    errors[k] ? (
      <p id={id(`${k}-error`)} className="mt-1.5 flex items-center gap-1.5 text-[0.82rem] text-[#a33a2b]">
        <CircleAlert size={14} aria-hidden="true" /> {errors[k]}
      </p>
    ) : null;

  if (status === 'success') {
    return (
        <div
          ref={statusRef}
          tabIndex={-1}
          role="status"
          className="form-success flex min-h-[28rem] flex-col items-start justify-center rounded-[2px] border border-navy/10 bg-white p-10 outline-none"
        >
          <CircleCheck size={40} strokeWidth={1.4} className="text-gold-ink" aria-hidden="true" />
          <h3 className="mt-6 font-serif text-3xl text-navy">{t.successTitle}</h3>
          <p className="mt-4 max-w-md leading-relaxed text-graphite-500">{t.successText}</p>
          <button type="button" onClick={() => setStatus('idle')} className="btn btn-ghost mt-8">
            {t.again}
          </button>
        </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} method="post" action="/api/contact" noValidate aria-describedby={id('required-note')} className="rounded-[2px] border border-navy/10 bg-white/60 p-6 sm:p-10">
      <p id={id('required-note')} className="mb-6 text-sm text-graphite-500">
        {t.required} <span aria-hidden="true" className="text-gold-ink">*</span>
        <span className="sr-only">{t.asterisk}</span> {t.requiredEnd}
      </p>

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
                className={inputCls(f.key)}
              />
              <label htmlFor={id(f.key)} className={labelCls}>
                {f.label}
                {f.optional ? <span className="normal-case tracking-normal font-normal"> {t.optional}</span> : <span aria-hidden="true" className="text-gold-ink"> *</span>}
              </label>
            </div>
            <ErrorText k={f.key} />
          </div>
        ))}

        <div className="sm:col-span-2">
          <label htmlFor={id('service')} className="mb-2 block text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-graphite-500">
            {t.service} <span aria-hidden="true" className="text-gold-ink">*</span>
          </label>
          <select
            id={id('service')}
            name="service"
            value={values.service}
            required
            aria-required
            aria-invalid={!!errors.service}
            aria-describedby={errors.service ? id('service-error') : undefined}
            onChange={(e) => update('service', e.target.value)}
            onBlur={() => blur('service')}
            className={inputCls('service').replace('pb-2.5 pt-6', 'py-3.5') + ' appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2716%27%20height=%2716%27%20fill=%27none%27%20stroke=%27%23142735%27%20stroke-width=%271.5%27%3E%3Cpath%20d=%27m4%206%204%204%204-4%27/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10'}
          >
            <option value="" disabled>
              {t.choose}
            </option>
            {services.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <ErrorText k="service" />
        </div>

        <div className="sm:col-span-2">
          <div className="relative">
            <textarea
              id={id('message')}
              name="message"
              rows={5}
              placeholder={t.message}
              value={values.message}
              required
              aria-required
              aria-invalid={!!errors.message}
              aria-describedby={errors.message ? id('message-error') : undefined}
              onChange={(e) => update('message', e.target.value)}
              onBlur={() => blur('message')}
              className={inputCls('message') + ' resize-y'}
            />
            <label htmlFor={id('message')} className={labelCls}>
              {t.message} <span aria-hidden="true" className="text-gold-ink">*</span>
            </label>
          </div>
          <ErrorText k="message" />
        </div>

        <input type="hidden" name="lang" value={lang} />
        {/* Honeypot anti-spam (oculto para personas y lectores de pantalla) */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor={id('website')}>{t.honeypot}</label>
          <input id={id('website')} name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => update('website', e.target.value)} />
        </div>
      </div>

      <div ref={statusRef} tabIndex={-1} aria-live="assertive" className="outline-none">
        {status === 'error' && serverError && (
          <p role="alert" className="mt-6 flex items-start gap-2 rounded-[2px] border border-[#a33a2b]/30 bg-[#a33a2b]/5 p-4 text-sm text-[#7d2a1f]">
            <CircleAlert size={18} className="mt-px shrink-0" aria-hidden="true" />
            {serverError}
          </p>
        )}
      </div>

      <div className="mt-8 flex flex-col-reverse gap-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xs text-xs leading-relaxed text-graphite-500">
          {t.consent}{' '}
          <a href={privacyHref} className="underline underline-offset-2 hover:text-navy">
            {t.privacy}
          </a>
          .
        </p>
        <button type="submit" disabled={status === 'sending'} aria-busy={status === 'sending'} className="btn btn-primary min-w-[13rem] disabled:cursor-wait disabled:opacity-80">
          {status === 'sending' ? (
            <>
              <LoaderCircle size={18} className="animate-spin motion-reduce:animate-none" aria-hidden="true" /> {t.sending}
            </>
          ) : (
            <>
              {t.submit} <ArrowRight size={17} className="arrow" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
