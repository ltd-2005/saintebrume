// Photos arrive before the scroll does. Native lazy loading waits until a photo is nearly on screen,
// so a fast scroll or a chapter jump lands on empty frames. Here: every photo within two screens loads
// at once and keeps doing so as the page moves; once the first screen is in and the window has
// loaded, the rest are downloaded in the background, nearest first, three at a time. Photos within two
// screens are also decoded (three at a time) before they fade in over their tint and blurred preview, so
// they paint in one go instead of popping in; far ones are never decoded until the page gets close.
// Save-Data and 2G connections only get the near-screen part. Does nothing while no photos exist.
import { $, $$ } from './core';

type Img = HTMLImageElement & { _ahead?: Promise<void>; _load?: Promise<void> };
const conn: any = (navigator as any).connection || {};
// frugal: Save-Data or 2G. Only the photos near the screen are fetched at all.
const slowNet = !!conn.saveData || /2g/.test(conn.effectiveType || '');
// slow link: 3G, under 3 Mbps, or ?slow. Photos come at 1x first and are sharpened once the page is in. Many slow
// links are reported as fast, so the first-screen hold, the 2x cap and the small-first slides help everyone too.
const slowLink = slowNet || /3g/.test(conn.effectiveType || '') || (conn.downlink > 0 && conn.downlink < 3) || /[?&]slow\b/.test(location.search);
let dprCap = slowLink ? 1 : 2; // raised to 2 by sharpen()

// Photos are written into the page without src/srcset (data-hold-srcset, see scripts/gen.mjs) so nothing starts
// before the first screen is in and before the frame has been measured. This puts the sources back, <source> first.
const HOLD = 'data-hold-srcset';
function unhold(img: Img, high = false) {
  const els = [img.parentElement?.querySelector('source'), img];
  if (!els.some((e) => e?.hasAttribute(HOLD))) return;
  if (high) img.fetchPriority = 'high';
  els.forEach((e) => { if (e?.hasAttribute(HOLD)) { e.setAttribute('srcset', e.getAttribute(HOLD)!); e.removeAttribute(HOLD); } });
}

// Resolves once the file is in (cached per photo). The photo fades in (class ok) after it is decoded.
const loaded = (img: Img) => (img._load ??= new Promise<void>((res) => {
  unhold(img);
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
  // 18% for zoom and parallax, minus the 10% a 2x screen can stand to upscale; screens sharper than 2x get the 2x file
  const s = `${Math.ceil(w * 1.18 * 0.9 * Math.min(devicePixelRatio, dprCap) / devicePixelRatio)}px`;
  img.sizes = s; img.parentElement?.querySelectorAll('source').forEach((src) => { src.sizes = s; }); // <source> has its own sizes
}
// Slow link: every photo is in at 1x, so raise them to 2x one at a time, nearest first. A photo that would pick
// the same file is passed over at once; the others keep showing the small file until the sharp one has loaded.
async function sharpen() {
  if (!slowLink || slowNet || devicePixelRatio <= 1) return;
  dprCap = 2;
  const mid = innerHeight / 2;
  const list = $$<Img>('img.ph-photo').filter((i) => i.classList.contains('ok')).map((img) => {
    const r = (img.closest('.pic') || img).getBoundingClientRect(); return { img, d: Math.abs(r.top + r.height / 2 - mid) };
  }).sort((a, b) => a.d - b.d);
  for (const { img } of list) {
    const before = img.currentSrc; measure(img);
    await new Promise((r) => setTimeout(r, 0));
    if (img.currentSrc === before || !img.currentSrc) continue;
    await new Promise<void>((r) => { const t = setTimeout(r, 8000); const f = () => { clearTimeout(t); r(); }; img.addEventListener('load', f, { once: true }); img.addEventListener('error', f, { once: true }); });
  }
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

// The hero's later background slides are each ~380 KB. They are fetched one at a time, just before their turn
// (see hero() in sections.ts), not with the other photos, so they never delay the photos people are looking at.
export function warmPhoto(img: Img | null) {
  if (!img || slowNet) return;
  img.fetchPriority = 'low'; warm(img);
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

// Background texture photos (<html data-txp="name=url ...">) paint whole sections far below the first screen.
// A CSS background starts downloading as soon as its element is styled, wherever it is on the page, and four of
// them (1.2 MB) used to share the link with the first screen. Now each one is fetched after the page's photos
// are in, and only then does it replace the drawn texture (class txp-name plus the --txp-name variable).
function warmTextures() {
  if (slowNet) return;
  const root = document.documentElement;
  (root.dataset.txp || '').split(' ').forEach((t) => {
    const [name, u] = t.split('='); if (!name || !u) return;
    const href = new URL(u, location.href).href, i = new Image(); i.decoding = 'async';
    i.onload = () => { root.style.setProperty(`--txp-${name}`, `url("${href}")`); root.classList.add(`txp-${name}`); };
    i.src = href;
  });
}

// Call once the first screen is shown.
let started = false;
export function loadAhead() {
  if (started) return; started = true;
  const lazy = $$<Img>('img.ph-photo').filter((i) => !i._ahead && !i.closest('.hb'));
  warmPhoto($<Img>('.hb:nth-child(2) img.ph-photo')); // the first slide change needs it
  if (!lazy.length) { warmTextures(); return; }
  const near = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { near.unobserve(e.target); fetchNow(e.target as Img); }
  }), { rootMargin: slowLink ? '100% 100% 100% 100%' : '200% 200% 200% 200%' }); // all four sides: the marquee and trails move sideways
  lazy.forEach((img) => near.observe(img));
  // a photo that is about to show (or already does) skips the queue: decode it now, nothing else matters
  const soon = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const img = e.target as Img; soon.unobserve(img);
    if (img.classList.contains('ok')) return;
    unhold(img, true); img.loading = 'eager';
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
    let running = 3;
    const next = () => { const j = q.shift(); if (j) warm(j.img).then(next, next); else if (--running === 0) { warmTextures(); sharpen(); } };
    for (let k = 0; k < 3; k++) next(); // after this the network sets the pace
  };
  if (document.readyState === 'complete') idle(go);
  else addEventListener('load', () => idle(go), { once: true });
}
