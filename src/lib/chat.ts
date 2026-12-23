/** Lógica del asistente: menú guiado, búsqueda por palabras clave y solicitud para WhatsApp. */
import type { ServiceSlug } from '@/config/site';
import type { ChatData } from '@/components/ChatAssistant.astro';
import { formatDate, mexicoDate } from '@/lib/validation';
import { serviceKeywords, topicKeywords, type TopicId } from '@/i18n/chat';

type Option = { label: string; run: () => void };
type Link = { label: string; href: string; external?: boolean; wa?: boolean };
type Stage = 'service' | 'org' | 'name' | 'detail' | 'date' | 'slot' | 'platform' | null;

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const data = JSON.parse($('chat-data').textContent!) as ChatData;
const { t } = data;
const dialog = $<HTMLDialogElement>('chat-dialog');
const openBtn = $<HTMLButtonElement>('chat-open');
const log = $('chat-log');
const input = $<HTMLInputElement>('chat-input');
const mobile = matchMedia('(max-width: 639px)');
const slugs = Object.keys(data.services) as ServiceSlug[];

let stage: Stage = null;
let draft: { video?: boolean; service?: string; org?: string; name?: string; detail?: string; date?: string; slot?: string; platform?: string } = {};
let timer: ReturnType<typeof setTimeout> | undefined;

/* ───────── Mensajes ───────── */

const el = (tag: string, className: string, text = '') => {
  const n = document.createElement(tag);
  n.className = className;
  n.textContent = text;
  return n;
};

function bubble(who: 'bot' | 'user', text: string) {
  const b = el('div', `chat-msg chat-${who}`);
  b.append(el('span', 'sr-only', `${who === 'bot' ? t.bot : t.you} `), text);
  log.append(b);
  return b;
}

const toEnd = () => { log.scrollTop = log.scrollHeight; };

function clearOptions() {
  // Si el foco estaba en una opción que desaparece, se conserva dentro del chat.
  const hadFocus = document.activeElement?.closest('.chat-options');
  log.querySelectorAll('.chat-options').forEach((n) => n.remove());
  if (hadFocus) log.focus({ preventScroll: true });
}

function say(text: string, options: Option[] = [], links: Link[] = []) {
  clearTimeout(timer);
  log.querySelector('.chat-typing')?.remove();
  const typing = el('div', 'chat-msg chat-bot chat-typing');
  typing.setAttribute('aria-hidden', 'true');
  typing.append(el('i', ''), el('i', ''), el('i', ''));
  log.append(typing);
  toEnd();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a11y-motion');
  timer = setTimeout(() => {
    typing.remove();
    const b = bubble('bot', text);
    if (links.length) {
      const row = el('div', 'chat-actions');
      links.forEach((l) => {
        const a = el('a', 'chat-link', l.label) as HTMLAnchorElement;
        a.href = l.href;
        if (l.wa) a.dataset.wa = '';
        if (l.external) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.append(el('span', 'sr-only', ` ${t.newTab}`));
        }
        row.append(a);
      });
      log.append(row);
    }
    if (options.length) {
      const row = el('div', 'chat-actions chat-options');
      options.forEach((o) => {
        const btn = el('button', 'chat-option', o.label) as HTMLButtonElement;
        btn.type = 'button';
        btn.addEventListener('click', () => {
          clearOptions();
          bubble('user', o.label);
          o.run();
        });
        row.append(btn);
      });
      log.append(row);
    }
    toEnd();
    // Respuestas largas: que se lea desde el principio.
    if (b.offsetTop - log.offsetTop < log.scrollTop) log.scrollTop = b.offsetTop - log.offsetTop - 12;
  }, reduced ? 0 : 450);
}

/* ───────── Enlaces y opciones ───────── */

const waLink = (label: string, text: string): Link[] =>
  data.wa ? [{ label, href: `${data.wa}?text=${encodeURIComponent(text)}`, external: true, wa: true }] : [];
const callLink = (): Link[] => (data.tel ? [{ label: `${t.links.call}: ${data.phone}`, href: data.tel }] : []);
const formLink = (): Link => ({ label: t.links.form, href: data.form });

const topicOption = (id: keyof typeof t.options): Option => ({ label: t.options[id], run: () => answer(id) });
const mainMenu = () => (['diagnose', 'services', 'quote', 'video', 'price', 'location', 'method', 'about', 'human'] as const).map(topicOption);
const menuOption = (): Option => ({ label: t.menu, run: () => { setStage(null); say(t.menuAgain, mainMenu()); } });

/* ───────── Temas ───────── */

function answer(id: TopicId) {
  setStage(null);
  const after = [topicOption('quote'), menuOption()];
  switch (id) {
    case 'greeting': return say(t.welcome, mainMenu());
    case 'services': return say(t.answers.services, [...slugs.map((s) => ({ label: data.services[s].title, run: () => showService(s) })), menuOption()]);
    case 'diagnose': return say(t.answers.diagnose, [...t.needs.map((n) => ({ label: n.label, run: () => showService(n.service, true, n.label) })), menuOption()]);
    case 'method': return say(`${t.answers.method}\n\n${data.steps.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`).join('\n')}`, after);
    case 'location': return say(`${t.answers.location}\n${data.address}`, [topicOption('human'), menuOption()], [{ label: t.links.directions, href: data.directions, external: true }]);
    case 'about': return say(t.answers.about, [topicOption('services'), menuOption()]);
    case 'price': return say(t.answers.price, after);
    case 'hours': return say(t.answers.hours, [menuOption()], [...waLink(t.links.whatsapp, data.waMessage), ...callLink()]);
    case 'human': return say(t.answers.human, [menuOption()], [...waLink(t.links.whatsapp, data.waMessage), ...callLink()]);
    case 'contact': return say(t.answers.contact, [menuOption()], [
      ...waLink(t.links.whatsapp, data.waMessage),
      ...callLink(),
      ...(data.email ? [{ label: t.links.email, href: `mailto:${data.email}` }] : []),
      formLink(),
    ]);
    case 'privacy': return say(t.answers.privacy, [menuOption()]);
    case 'thanks': return say(t.answers.thanks, [menuOption()]);
    case 'story': return say(t.answers.story, [topicOption('about'), topicOption('video'), menuOption()]);
    case 'video': draft = { video: true }; return nextStep(t.answers.video);
    case 'quote': draft = {}; return nextStep();
  }
}

function showService(slug: ServiceSlug, recommended = false, need?: string) {
  setStage(null);
  const s = data.services[slug];
  say(recommended ? `${t.recommend} ${s.title}.\n\n${s.description}` : `${s.title}\n\n${s.description}`, [
    { label: t.requestThis, run: () => { draft = { service: s.title, detail: need }; nextStep(); } },
    { label: t.otherServices, run: () => answer('services') },
    menuOption(),
  ]);
}

/* ───────── Solicitud guiada ───────── */

function setStage(s: Stage) {
  stage = s;
  const label = s === 'name' ? t.namePlaceholder : s === 'detail' ? t.detailPlaceholder : s === 'date' ? t.datePlaceholder : t.placeholder;
  input.placeholder = label;
  input.setAttribute('aria-label', label);
}

/** Próximos cinco días entre semana desde mañana, sin Navidad ni Año Nuevo. */
function nextDays() {
  const days: string[] = [];
  for (let i = 1; days.length < 5; i++) {
    const iso = mexicoDate(i);
    if (![0, 6].includes(new Date(`${iso}T12:00:00Z`).getUTCDay()) && !/-(12-25|01-01)$/.test(iso)) days.push(formatDate(iso, data.lang));
  }
  return days;
}

function nextStep(intro = '') {
  const pick = (key: 'service' | 'org' | 'date' | 'slot' | 'platform', labels: string[]): Option[] =>
    [...labels.map((label) => ({ label, run: () => { draft[key] = label; nextStep(); } })), menuOption()];
  if (!draft.service) {
    setStage('service');
    return say(intro ? `${intro}\n\n${t.askService}` : t.askService, pick('service', [...slugs.map((s) => data.services[s].title), data.serviceOther]));
  }
  if (!draft.org) {
    setStage('org');
    return say(t.askOrg, pick('org', [...data.sectors, t.orgOther]));
  }
  if (!draft.name) {
    setStage('name');
    return say(t.askName, [menuOption()]);
  }
  if (draft.detail === undefined) {
    setStage('detail');
    return say(t.askDetail, [{ label: t.skip, run: () => { draft.detail = ''; nextStep(); } }, menuOption()]);
  }
  if (draft.video) {
    if (!draft.date) { setStage('date'); return say(t.askDate, pick('date', nextDays())); }
    if (!draft.slot) { setStage('slot'); return say(t.askSlot, pick('slot', data.slots)); }
    if (!draft.platform) { setStage('platform'); return say(t.askPlatform, pick('platform', data.platforms)); }
  }
  setStage(null);
  const s = t.summary;
  const lines = [`${s.name}: ${draft.name}`, `${s.service}: ${draft.service}`, `${s.org}: ${draft.org}`];
  if (draft.detail) lines.push(`${s.detail}: ${draft.detail}`);
  if (draft.video) lines.push(`${data.labels.date}: ${draft.date}`, `${data.labels.slot}: ${draft.slot}`, `${data.labels.platform}: ${draft.platform}`);
  const again: TopicId = draft.video ? 'video' : 'quote';
  const message = `${draft.video ? s.introVideo : s.intro}\n\n${lines.join('\n')}`;
  const mail: Link[] = data.email
    ? [{ label: t.sendEmail, href: `mailto:${data.email}?subject=${encodeURIComponent(t.mailSubject)}&body=${encodeURIComponent(message)}` }]
    : [];
  const links = [...waLink(t.sendWhatsapp, message), ...mail];
  say(`${t.ready}\n\n${lines.join('\n')}`, [{ label: t.edit, run: () => answer(again) }, menuOption()], links.length ? links : [formLink()]);
}

/* ───────── Texto libre ───────── */

const normalize = (s: string) =>
  ` ${s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ-]+/g, ' ').trim()} `;

function best<K extends string>(text: string, table: Record<K, string[]>): { id: K; score: number } | null {
  let top: { id: K; score: number } | null = null;
  for (const id of Object.keys(table) as K[]) {
    const score = Math.max(0, ...table[id].filter((k) => text.includes(` ${k}`)).map((k) => k.trim().length));
    if (score > (top?.score ?? 0)) top = { id, score };
  }
  return top;
}

function handleText(raw: string) {
  clearOptions();
  bubble('user', raw);
  if (stage === 'name') { draft.name = raw.slice(0, 80); return nextStep(); }
  if (stage === 'detail') { draft.detail = raw; return nextStep(); }
  if (stage === 'date' || stage === 'slot' || stage === 'platform') { draft[stage] = raw.slice(0, 120); return nextStep(); }
  if (stage === 'org') { draft.org = raw.slice(0, 120); return nextStep(); }

  const text = normalize(raw);
  const service = best(text, serviceKeywords);
  if (stage === 'service') { draft.service = service ? data.services[service.id].title : raw.slice(0, 120); return nextStep(); }

  // Saludos y agradecimientos solo cuentan si no hay una pregunta más concreta.
  const { greeting, thanks, ...specific } = topicKeywords;
  const topic = best(text, specific);
  if (service && service.score > (topic?.score ?? 0)) return showService(service.id);
  const found = topic ?? best(text, { greeting, thanks });
  if (found) return answer(found.id);

  const wa = waLink(t.askWhatsapp, `${t.questionIntro}\n\n${raw}`);
  say(t.unknown, mainMenu(), wa.length ? wa : [formLink()]);
}

$<HTMLFormElement>('chat-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = input.value.trim();
  if (!v) return;
  input.value = '';
  handleText(v);
});

/* ───────── Apertura y cierre ───────── */

function start() {
  clearTimeout(timer);
  log.replaceChildren();
  draft = {};
  setStage(null);
  say(t.welcome, mainMenu());
}

/** Mantiene el panel por encima del teclado en celular. */
const vv = window.visualViewport;
function fit() {
  const keyboard = dialog.open && mobile.matches && vv ? innerHeight - vv.height - vv.offsetTop : 0;
  const active = keyboard > 80;
  dialog.style.bottom = active ? `${keyboard}px` : '';
  dialog.style.height = active ? `${vv!.height - 8}px` : '';
  if (active) toEnd();
}
vv?.addEventListener('resize', fit);
vv?.addEventListener('scroll', fit);

openBtn.addEventListener('click', () => {
  if (dialog.open) return dialog.close();
  if (mobile.matches) {
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    log.focus({ preventScroll: true }); // sin abrir el teclado
  } else {
    dialog.show();
    input.focus({ preventScroll: true });
  }
  openBtn.setAttribute('aria-expanded', 'true');
  if (!log.childElementCount) start();
});
$('chat-close').addEventListener('click', () => dialog.close());
$('chat-restart').addEventListener('click', start);
dialog.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); dialog.close(); } });
dialog.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;
  if (target === dialog && mobile.matches) return dialog.close(); // clic en el fondo
  const link = target.closest('a');
  if (link && !link.target && link.hash) dialog.close(); // enlaces a secciones de la página
});
dialog.addEventListener('close', () => {
  document.body.style.overflow = '';
  openBtn.setAttribute('aria-expanded', 'false');
  fit();
  openBtn.focus({ preventScroll: true });
});
mobile.addEventListener('change', () => { if (dialog.open) dialog.close(); });
