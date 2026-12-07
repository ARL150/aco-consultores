/**
 * Animaciones del sitio con Motion (API vanilla, sin React).
 *  data-reveal                → aparece con desplazamiento sutil al entrar en pantalla.
 *  data-reveal="fade"         → solo opacidad.
 *  data-reveal="stagger"      → sus hijos [data-reveal-item] aparecen escalonados.
 *  data-reveal-delay="0.2"    → retraso en segundos.
 *  data-split                 → título que aparece palabra por palabra.
 *  data-parallax="-60"        → desplazamiento vertical sutil ligado al scroll (px).
 *  data-spotlight             → foco de luz que sigue al cursor (tarjetas).
 *  data-draw                  → los trazos <path> del SVG se dibujan una vez.
 * Respeta prefers-reduced-motion y la opción «Reducir animaciones» del panel de accesibilidad.
 */
import { animate, inView, scroll, stagger } from 'motion';

const root = document.documentElement;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('a11y-motion');
const ease = [0.22, 1, 0.36, 1] as const;

/** Envuelve cada palabra en <span class="split-word"><span>…</span></span>, conservando <em> y demás etiquetas. */
function splitWords(el: HTMLElement) {
  const walk = (node: Node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = (child.textContent ?? '').split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) return frag.append(document.createTextNode(p));
          const outer = document.createElement('span');
          outer.className = 'split-word';
          const inner = document.createElement('span');
          inner.textContent = p;
          outer.append(inner);
          frag.append(outer);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) walk(child);
    });
  };
  walk(el);
}

if (!reduced()) {
  // Títulos palabra por palabra
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    splitWords(el);
    const words = el.querySelectorAll<HTMLElement>('.split-word > span');
    words.forEach((w) => (w.style.transform = 'translateY(110%)'));
    inView(el, () => {
      animate(words, { y: ['110%', '0%'] }, { duration: 0.9, ease, delay: stagger(0.045) });
    }, { amount: 0.4 });
  });

  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    const mode = el.dataset.reveal;
    const delay = Number(el.dataset.revealDelay ?? 0);

    if (mode === 'stagger') {
      el.style.opacity = '1';
      const items = el.querySelectorAll<HTMLElement>('[data-reveal-item]');
      items.forEach((i) => (i.style.opacity = '0'));
      inView(el, () => {
        animate(items, { opacity: [0, 1], y: [26, 0] }, { duration: 0.85, ease, delay: stagger(0.08, { startDelay: delay }) });
      }, { amount: 0.12 });
      return;
    }

    inView(el, () => {
      const keyframes = mode === 'fade' ? { opacity: [0, 1] } : { opacity: [0, 1], y: [28, 0] };
      animate(el, keyframes, { duration: mode === 'fade' ? 1.1 : 0.9, ease, delay });
    }, { amount: 0.2 });
  });

  // Trazos que se dibujan una vez
  document.querySelectorAll<SVGPathElement>('[data-draw] path').forEach((p, i) => {
    const len = p.getTotalLength();
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = `${len}`;
    inView(p.ownerSVGElement ?? p, () => {
      animate(p, { strokeDashoffset: [len, 0] }, { duration: 2.4, ease, delay: 0.15 + (i % 14) * 0.06 });
    });
  });

  // Parallax sutil (solo con puntero fino, evita trabajo extra en móviles)
  if (matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
      const dist = Number(el.dataset.parallax) || -40;
      const target = el.closest('section') ?? el;
      scroll(animate(el, { y: [0, dist] }, { ease: 'linear' }), { target, offset: ['start start', 'end start'] });
    });
  }
}

// Foco de luz en tarjetas (se activa aunque se reduzca el movimiento: no desplaza nada)
document.querySelectorAll<HTMLElement>('[data-spotlight]').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--sx', `${e.clientX - r.left}px`);
    card.style.setProperty('--sy', `${e.clientY - r.top}px`);
  });
});
