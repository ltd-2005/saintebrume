// Environment, smooth scroll, navigation, theme, page transitions and small shared helpers.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T | null;
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];

const mq = (q: string) => window.matchMedia(q).matches;
const nav_: any = navigator;
export const env = {
  reduce: mq('(prefers-reduced-motion: reduce)'),
  fine: mq('(hover: hover) and (pointer: fine)'),
  wide: mq('(min-width: 1024px)'),
  lowPower: (nav_.hardwareConcurrency || 8) <= 4 || (nav_.deviceMemory || 8) <= 4 || !!nav_.connection?.saveData,
};

export let lenis: Lenis | null = null;
export const scrollState = { y: 0, v: 0, dir: 1 };

export function initScroll() {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  gsap.config({ force3D: true });
  if (env.reduce) {
    window.addEventListener('scroll', () => { scrollState.y = window.scrollY; onScroll(); }, { passive: true }); // reduced motion only: no Lenis, minimal native handler
    return;
  }
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
  lenis.on('scroll', (l: any) => {
    scrollState.y = l.scroll; scrollState.v = l.velocity; scrollState.dir = l.direction || scrollState.dir;
    ScrollTrigger.update(); onScroll();
  });
  gsap.ticker.add((t) => lenis!.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollToEl(t: Element | number, offset = -80) {
  if (lenis) lenis.scrollTo(t as any, { offset, duration: 1.8, easing: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) });
  else if (typeof t === 'number') window.scrollTo(0, t);
  else (t as Element).scrollIntoView({ behavior: 'auto' });
}
export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();

/* ---------- nav: frost, hide on fast scroll down, progress, colour over dark areas ---------- */
// Runs on every scroll frame, so it never reads layout: the scroll range is measured once per
// ScrollTrigger refresh (load, resize, accordions) and each write happens only when its value changes.
const navEl = () => $('#nav')!;
let lastY = 0, range = 0, solid: boolean | null = null, hid = false, prog = '';
let navCache: { nav: HTMLElement; bar: HTMLElement } | null = null;
const measureRange = () => { range = document.documentElement.scrollHeight - window.innerHeight; };
function onScroll() {
  if (!navCache) { navCache = { nav: navEl(), bar: $('#navProg')! }; measureRange(); }
  const { nav, bar } = navCache; const y = scrollState.y;
  const s = y > 60;
  if (s !== solid) { solid = s; nav.classList.toggle('is-solid', s); }
  if (!document.body.classList.contains('menu-on')) {
    // only write when it changes: classList.add on a class that is already there still dirties the element
    if (y > lastY + 6 && y > 420) { if (!hid) { hid = true; nav.classList.add('is-hidden'); } }
    else if (y < lastY - 6) { if (hid) { hid = false; nav.classList.remove('is-hidden'); } }
  }
  lastY = y;
  const p = `scaleX(${range > 0 ? Math.min(1, y / range).toFixed(4) : 0})`;
  if (p !== prog) { prog = p; bar.style.transform = p; }
}

export function initNav() {
  const nav = navEl();
  ScrollTrigger.addEventListener('refresh', () => { measureRange(); onScroll(); });
  // nav text turns light while it sits over a dark, full-bleed area
  $$('[data-nav="dark"]').forEach((el) => {
    ScrollTrigger.create({ trigger: el, start: 'top top+=36', end: 'bottom top+=36', toggleClass: { targets: nav, className: 'on-dark' } });
  });
  onScroll();

  // menu
  const btn = $('#menuBtn')!, menu = $('#menu')!;
  const links = $$('a', menu);
  const setMenu = (open: boolean) => {
    menu.classList.toggle('is-open', open); nav.classList.toggle('menu-open', open);
    document.body.classList.toggle('menu-on', open);
    menu.setAttribute('aria-hidden', String(!open)); btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) {
      stopScroll(); nav.classList.remove('is-hidden'); hid = false;
      if (!env.reduce) gsap.fromTo(links, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.05, delay: 0.25 });
      setTimeout(() => links[0]?.focus(), 300);
    } else { startScroll(); }
  };
  btn.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  document.addEventListener('keydown', (e) => {
    if (!menu.classList.contains('is-open')) return;
    if (e.key === 'Escape') { setMenu(false); btn.focus(); }
    if (e.key === 'Tab') {
      const f = [btn, ...links]; const i = f.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  // same-page anchors glide
  $$<HTMLAnchorElement>('a[href*="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const t = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!t) return;
      e.preventDefault(); scrollToEl(t);
      history.replaceState(null, '', url.hash);
    });
  });
}

/* ---------- theme ---------- */
export function initTheme() {
  const root = document.documentElement; const b = $('#themeBtn')!;
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : mq('(prefers-color-scheme: dark)'));
  const paint = () => {
    b.classList.toggle('is-dark', isDark());
    b.setAttribute('aria-label', isDark() ? 'Switch to light theme' : 'Switch to dark theme');
  };
  paint();
  b.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('sb-theme', root.dataset.theme); } catch { /* storage off */ }
    paint();
    if (!env.reduce) gsap.fromTo(b, { rotate: -90, scale: 0.6 }, { rotate: 0, scale: 1, duration: 0.8, ease: 'back.out(2)' });
  });
}

/* ---------- veil: first-load intro and page transitions ---------- */
const veil = () => $('#veil')!;
export function introVeil(gate: Promise<unknown> = Promise.resolve()): Promise<void> {
  const v = veil();
  if (env.reduce) { v.style.display = 'none'; return Promise.resolve(); }
  let first = true;
  try { first = !sessionStorage.getItem('sb-seen'); sessionStorage.setItem('sb-seen', '1'); } catch { /* ignore */ }
  const label = sessionStorage.getItem('sb-next') || '';
  try { sessionStorage.removeItem('sb-next'); } catch { /* ignore */ }
  const t = $('#veilT')!;
  if (label) t.textContent = label;
  t.innerHTML = [...t.textContent!].map((c) => `<span class="vc">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  const tl = gsap.timeline();
  if (first) {
    tl.from('.vc', { yPercent: 120, rotate: 10, duration: 0.9, ease: 'expo.out', stagger: 0.04 })
      .to('#veilBar', { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, 0.2);
  } else {
    gsap.set('#veilBar', { scaleX: 1 });
    tl.set({}, {}, 0.05);
  }
  return new Promise((res) => {
    tl.add(() => gate.then(() => {
      gsap.to('.vc', { yPercent: -120, duration: 0.6, ease: 'expo.in', stagger: 0.02 });
      gsap.fromTo(v, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.05, ease: 'expo.inOut', delay: 0.2, onComplete: () => { v.style.visibility = 'hidden'; } });
      setTimeout(res, first ? 650 : 450);
    }));
  });
}

export function initTransitions() {
  if (env.reduce) return;
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest('a') as HTMLAnchorElement | null;
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
    if (!/\.html$|\/$/.test(url.pathname)) return;
    e.preventDefault();
    go(url.href, labelFor(a));
  });
  window.addEventListener('pageshow', (e) => {
    if ((e as PageTransitionEvent).persisted) { const v = veil(); v.style.visibility = 'hidden'; gsap.set(v, { clipPath: 'inset(0% 0% 100% 0%)' }); startScroll(); }
  });
}
function labelFor(a: HTMLAnchorElement) {
  const n = a.querySelector('.hcard-n, .acard-n, .scard-t, .next-n, .feat-t, .plist-n, .where-a span, .stack-n');
  const raw = (n?.textContent || a.textContent || '').trim().replace(/\s+/g, ' ');
  return raw.length > 28 ? raw.slice(0, 26).trim() + '…' : raw || 'Saintebrume';
}
let leaving = false;
export function go(href: string, label = 'Saintebrume') {
  if (leaving) return; leaving = true;
  if (env.reduce) { location.href = href; return; }
  try { sessionStorage.setItem('sb-next', label); } catch { /* ignore */ }
  stopScroll();
  const v = veil(); const t = $('#veilT')!;
  t.textContent = label;
  t.innerHTML = [...label].map((c) => `<span class="vc">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  v.style.visibility = 'visible';
  gsap.set('#veilBar', { scaleX: 0 });
  gsap.timeline({ onComplete: () => { location.href = href; } })
    .fromTo(v, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.inOut' })
    .from('.vc', { yPercent: 120, duration: 0.6, ease: 'expo.out', stagger: 0.02 }, 0.4)
    .to('#veilBar', { scaleX: 1, duration: 0.4, ease: 'power2.inOut' }, 0.5);
  setTimeout(() => { leaving = false; }, 3000);
}

/* ---------- run once when an element comes into view ---------- */
export function onView(el: Element, fn: () => void, margin = '0px 0px -10% 0px') {
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: margin });
  io.observe(el);
}

/* ---------- toast ---------- */
let toastT = 0;
export function toast(msg: string) {
  const t = $('#toast')!; t.textContent = msg; t.classList.add('is-on');
  clearTimeout(toastT); toastT = window.setTimeout(() => t.classList.remove('is-on'), 5200);
}
