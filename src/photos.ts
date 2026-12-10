// Photos arrive before the scroll does. Native lazy loading waits until a photo is nearly on screen,
// so a fast scroll or a chapter jump lands on empty frames. Here: every photo within two screens loads
// at once and keeps doing so as the page moves; once the first screen is in and the window has
// loaded, the rest follow in the background, nearest first, three at a time. Each photo is decoded
// before it fades in over its tint and blurred preview, so it paints in one go instead of popping in.
// Save-Data and 2G connections only get the near-screen part. Does nothing while no photos exist.
import { $$ } from './core';

type Img = HTMLImageElement & { _ahead?: Promise<void> };
const conn: any = (navigator as any).connection || {};
const slowNet = !!conn.saveData || /2g/.test(conn.effectiveType || '');

const settle = (img: Img) => new Promise<void>((res) => {
  const done = () => { img.classList.add('ok'); (img.naturalWidth && img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => res()); };
  if (img.complete && img.naturalWidth) done();
  else {
    img.addEventListener('load', done, { once: true });
    img.addEventListener('error', () => { img.classList.add('ok'); res(); }, { once: true });
  }
});

// sizes from the frame's measured width, so a small frame never fetches the 2400 px file.
// The photo covers its frame, so a tall frame needs width from its height; zoom and parallax add ~18%.
function measure(img: Img) {
  const frame = img.closest('.pic') as HTMLElement | null; if (!frame) return;
  const ratio = +img.getAttribute('width')! / +img.getAttribute('height')! || 1;
  const w = Math.max(frame.offsetWidth, frame.offsetHeight * ratio);
  if (!w) return;
  const s = `${Math.ceil(w * 1.18)}px`;
  img.sizes = s; img.parentElement?.querySelectorAll('source').forEach((src) => { src.sizes = s; }); // <source> has its own sizes
}
function fetchNow(img: Img) {
  if (img._ahead) return img._ahead;
  img.loading = 'eager';
  return (img._ahead = settle(img));
}

// Call as soon as the module runs: lazy photos get their measured sizes before the browser picks a
// file (all reads in one pass), and photos already loading (first screen) fade in when ready.
export function watchPhotos() {
  const imgs = $$<Img>('img.ph-photo');
  imgs.forEach((img) => { if (img.loading === 'lazy') measure(img); else img._ahead = settle(img); });
}

// Resolves when the first screen's photos are loaded and decoded, or after `cap` ms on a slow link.
// The opening curtain waits for it, so the page is lifted onto photos that are already there.
export function firstPhotosReady(cap = 2600): Promise<void> {
  const first = $$<Img>('img.ph-photo').filter((i) => i.loading !== 'lazy' && i._ahead).map((i) => i._ahead!);
  return Promise.race([Promise.all(first).then(() => {}), new Promise<void>((r) => setTimeout(r, cap))]);
}

// Background texture photos (<html data-txp="name=url ...">) paint whole sections: fetch them once the
// first screen is in, so they are cached before any section that uses them scrolls near.
function warmTextures() {
  if (slowNet) return;
  const list = (document.documentElement.dataset.txp || '').split(' ').map((t) => t.split('=')[1]).filter(Boolean);
  list.forEach((u) => { const i = new Image(); i.decoding = 'async'; i.src = new URL(u, location.href).href; });
}

// Call once the first screen is shown.
export function loadAhead() {
  warmTextures();
  const lazy = $$<Img>('img.ph-photo').filter((i) => !i._ahead);
  if (!lazy.length) return;
  const near = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { near.unobserve(e.target); fetchNow(e.target as Img); }
  }), { rootMargin: '200% 200% 200% 200%' }); // all four sides: the marquee and trails move sideways
  lazy.forEach((img) => near.observe(img));
  if (slowNet) return;
  const idle = (f: () => void) => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(f, { timeout: 400 }) : setTimeout(f, 50));
  const go = () => {
    const mid = innerHeight / 2;
    const q = lazy.filter((i) => !i._ahead).map((img) => {
      const r = (img.closest('.pic') || img).getBoundingClientRect();
      const hidden = !!img.closest('.menu, .preview'); // only seen on demand: after everything else
      return { img, d: Math.abs(r.top + r.height / 2 - mid) + (hidden ? 99 * innerHeight : 0) };
    }).sort((a, b) => a.d - b.d);
    const next = () => { const j = q.shift(); if (j) fetchNow(j.img).then(next, next); };
    for (let k = 0; k < 3; k++) next(); // after this the network sets the pace
  };
  if (document.readyState === 'complete') idle(go);
  else addEventListener('load', () => idle(go), { once: true });
}
