// Photos arrive before the scroll does. Native lazy loading waits until a photo is nearly on screen,
// so a fast scroll or a chapter jump lands on empty frames. Here: every photo within two screens loads
// at once and keeps doing so as the page moves; once the first screen is in and the window has
// loaded, the rest are downloaded in the background, nearest first, three at a time. Photos within two
// screens are also decoded (three at a time) before they fade in over their tint and blurred preview, so
// they paint in one go instead of popping in; far ones are never decoded until the page gets close.
// Save-Data and 2G connections only get the near-screen part. Does nothing while no photos exist.
import { $$ } from './core';

type Img = HTMLImageElement & { _ahead?: Promise<void>; _load?: Promise<void> };
const conn: any = (navigator as any).connection || {};
const slowNet = !!conn.saveData || /2g/.test(conn.effectiveType || '');

// Resolves once the file is in (cached per photo). The photo fades in (class ok) after it is decoded.
const loaded = (img: Img) => (img._load ??= new Promise<void>((res) => {
  if (img.complete && img.naturalWidth) res();
  else { img.addEventListener('load', () => res(), { once: true }); img.addEventListener('error', () => { img.classList.add('ok'); res(); }, { once: true }); }
}));

// Decoding a big photo is the costly part (it is turned into pixels on a worker, then uploaded to the GPU).
// Doing a dozen at once is what makes a scroll stutter, so photos near the screen decode three at a time,
// with a frame of breathing room after each. Photos far away are only downloaded (see warm), never decoded.
let busy = 0;
const waiting: (() => void)[] = [];
const pump = () => {
  while (busy < 3 && waiting.length) { busy++; waiting.shift()!(); }
};
const decodeSlot = () => new Promise<void>((res) => { waiting.push(res); pump(); });
const release = () => requestAnimationFrame(() => { busy--; pump(); });
async function decodeQueued(img: Img) {
  if (!img.decode || !img.naturalWidth) return;
  await decodeSlot();
  try { await img.decode(); } catch { /* a broken file just stays as it is */ }
  release();
}

// First-screen photos: loaded and decoded at once, the curtain waits for them.
const settle = (img: Img) => loaded(img).then(() => (img.naturalWidth && img.decode ? img.decode().catch(() => {}) : undefined)).then(() => { img.classList.add('ok'); });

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
// Near the screen: download, then decode in the queue, so it paints in one go when it arrives.
function fetchNow(img: Img) {
  if (img._ahead) return img._ahead;
  img.loading = 'eager';
  return (img._ahead = loaded(img).then(() => decodeQueued(img)).then(() => { img.classList.add('ok'); }));
}
// Far from the screen: download, then decode one at a time in idle moments, nearest to the viewport first
// (re-picked each time, so scrolling reorders the line). A photo that comes near first jumps this line.
const pending = new Set<Img>();
let draining = false;
const idleFrame = () => new Promise<void>((r) => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(() => r(), { timeout: 500 }) : setTimeout(r, 60)));
async function drain() {
  if (draining) return;
  draining = true;
  while (pending.size) {
    await idleFrame();
    const mid = innerHeight / 2; let best: Img | null = null, bd = Infinity;
    pending.forEach((i) => {
      if (i.classList.contains('ok')) { pending.delete(i); return; }
      const r = (i.closest('.pic') || i).getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid) + (i.closest('.menu, .preview') ? 99 * innerHeight : 0);
      if (d < bd) { bd = d; best = i; }
    });
    if (!best) break;
    const img: Img = best; pending.delete(img);
    if (img.decode) await img.decode().catch(() => {});
    img.classList.add('ok');
  }
  draining = false;
}
function warm(img: Img) {
  if (img._ahead) return img._ahead;
  img.loading = 'eager';
  return loaded(img).then(() => { pending.add(img); drain(); }); // the download queue moves on at once
}

// Call as soon as the module runs: lazy photos get their measured sizes before the browser picks a
// file (all reads in one pass), and photos already loading (first screen) fade in when ready.
export function watchPhotos() {
  layerBudget();
  const imgs = $$<Img>('img.ph-photo');
  imgs.forEach((img) => { if (img.loading === 'lazy') measure(img); else img._ahead = settle(img); });
}

// Every photo frame used to keep its own compositor layer for the whole visit: sixty-odd layers the size of
// a screen each, all held in GPU memory while only two or three are ever in view. Now a frame gets its layer
// (class near, see main.css) only while it is within a screen and a half of the viewport, which is as early
// as it needs to be for the drift and scale to start on a ready layer.
function layerBudget() {
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('near', e.isIntersecting)), { rootMargin: '150% 60% 150% 60%' });
  $$('.pic').forEach((pic) => io.observe(pic));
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
  // a photo that is about to show (or already does) skips the queue: decode it now, nothing else matters
  const soon = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const img = e.target as Img; soon.unobserve(img);
    if (img.classList.contains('ok')) return;
    img.loading = 'eager';
    loaded(img).then(() => (img.decode ? img.decode().catch(() => {}) : undefined)).then(() => { img.classList.add('ok'); });
  }), { rootMargin: '40% 0px 40% 0px' });
  lazy.forEach((img) => soon.observe(img));
  if (slowNet) return;
  const idle = (f: () => void) => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(f, { timeout: 400 }) : setTimeout(f, 50));
  const go = () => {
    const mid = innerHeight / 2;
    const q = lazy.filter((i) => !i._ahead && !i._load).map((img) => {
      const r = (img.closest('.pic') || img).getBoundingClientRect();
      const hidden = !!img.closest('.menu, .preview'); // only seen on demand: after everything else
      return { img, d: Math.abs(r.top + r.height / 2 - mid) + (hidden ? 99 * innerHeight : 0) };
    }).sort((a, b) => a.d - b.d);
    const next = () => { const j = q.shift(); if (j) warm(j.img).then(next, next); };
    for (let k = 0; k < 3; k++) next(); // after this the network sets the pace
  };
  if (document.readyState === 'complete') idle(go);
  else addEventListener('load', () => idle(go), { once: true });
}
