// Depth: photos pan inside their frames as the page scrolls (the background layer travels slower than the
// frame), and the big layers (hero, page heroes, footer scene) shift against the cursor, each at its own depth.
//
// One ticker callback does all of it. Nothing here reads layout while it runs: frame positions are measured
// once per ScrollTrigger refresh, and every write is a single `translate` on an element GSAP never tweens
// (the photo itself, or a wrapper), only when the value changed. Cursor layers exist on fine pointers only,
// scroll depth stops under prefers-reduced-motion.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, env, scrollState } from './core';

// cursor, -1..1 from the centre of the window, eased so layers glide
const cursor = { tx: 0, ty: 0, x: 0, y: 0, moved: false };
if (env.fine) {
  window.addEventListener('pointermove', (e) => {
    cursor.tx = (e.clientX / innerWidth - 0.5) * 2; cursor.ty = (e.clientY / innerHeight - 0.5) * 2; cursor.moved = true;
  }, { passive: true });
  document.addEventListener('pointerleave', () => { cursor.tx = 0; cursor.ty = 0; cursor.moved = true; });
}

interface Frame { img: HTMLElement; pic: HTMLElement; top: number; h: number; on: boolean; pan: number; last: string }
interface Fly { el: HTMLElement; box: HTMLElement; top: number; h: number; on: boolean; amp: number; last: string }
interface Layer { el: HTMLElement; kx: number; ky: number; sy: number; box: { live: boolean }; last: string }

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
// frames that already move on their own (pinned scenes, trails, drifting groups) or are only seen on demand
const SKIP = '.hero, .cine, .trail-imgs, .iscroll, .preview, .menu, .foot, [data-speed], .nsc';
// frames that also pan with the cursor, in % of the photo
const PAN: [string, number][] = [['.chead-ph', 1.6], ['.nhero-ph', 1.4]];

export function depthLayers() {
  const frames: Frame[] = [];
  const layers: Layer[] = [];
  const flies: Fly[] = [];
  let dirty = true; // something came into range: write its position even if the page is not moving
  const pointer = env.fine && !env.reduce;

  /* ---------- photos: pan inside the frame with the scroll ---------- */
  if (!env.reduce) {
    const byPic = new Map<Element, Frame>();
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const f = byPic.get(e.target); if (!f) return;
      f.on = e.isIntersecting;
      (e.target as HTMLElement).classList.toggle('pz-on', e.isIntersecting); // gives the photo its own layer only while it is near
    }), { rootMargin: '25% 0px' });
    $$('.pic').forEach((pic) => {
      const img = $('.ph-photo', pic); if (!img || pic.closest(SKIP)) return;
      const pan = (PAN.find(([s]) => pic.closest(s)) || [0, 0])[1] as number;
      const f: Frame = { img, pic, top: 0, h: 0, on: false, pan: pointer ? pan : 0, last: '' };
      frames.push(f); byPic.set(pic, f); io.observe(pic);
    });
  }

  /* ---------- floating photos beside the small edge paragraphs: each travels against the page at its own depth ---------- */
  if (!env.reduce) {
    const byBox = new Map<Element, Fly[]>();
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      byBox.get(e.target)?.forEach((f) => { f.on = e.isIntersecting; });
      e.target.closest('.pe')?.classList.toggle('fy-on', e.isIntersecting); // layer hint only while it is near
      if (e.isIntersecting) dirty = true;
    }), { rootMargin: '40% 0px' });
    $$('[data-fly]').forEach((el) => {
      const box = el.closest('.pe-in') as HTMLElement | null; if (!box) return;
      const f: Fly = { el, box, top: 0, h: 0, on: false, amp: +(el.dataset.fly || 0), last: '' };
      flies.push(f);
      if (!byBox.has(box)) { byBox.set(box, []); io.observe(box); }
      byBox.get(box)!.push(f);
    });
  }

  /* ---------- layers: against the cursor, and the hero background slower than the page ---------- */
  const add = (sel: string, kx: number, ky: number, sy: number, box: { live: boolean }, root: ParentNode = document) =>
    $$(sel, root).forEach((el) => layers.push({ el, kx: pointer ? kx : 0, ky: pointer ? ky : 0, sy: env.reduce ? 0 : sy, box, last: '' }));
  const watch = (el: Element | null, box: { live: boolean }) => {
    if (!el) return;
    new IntersectionObserver(([e]) => { box.live = e.isIntersecting; }, { rootMargin: '5% 0px' }).observe(el);
  };

  const hero = $('.hero'); const heroBox = { live: !!hero };
  if (hero) {
    watch(hero, heroBox);
    add('.hb .ph-img', -16, -11, 0, heroBox);        // the photo behind drifts against the cursor...
    add('.hw', 7, 4, 0, heroBox);                      // ...the title with it, a little
  }
  const foot = $('#foot'); const footBox = { live: false };
  if (foot) {
    watch(foot, footBox);
    add('.fs-sun', -12, -5, 0, footBox, foot);
    add('.fs-land', 8, 0, 0, footBox, foot);
    add('.fw-sainte', 10, 5, 0, footBox, foot);
    add('.fw-brume', 18, 6, 0, footBox, foot);
  }
  // the hero photo stack is a tall block that lags: it moves down against the page as it scrolls away
  const heroBg = hero ? $$('.hb', hero) : [];

  /* ---------- measuring ---------- */
  const measure = () => {
    const y = window.scrollY;
    const rects = frames.map((f) => f.pic.getBoundingClientRect());
    frames.forEach((f, i) => { f.top = rects[i].top + y; f.h = rects[i].height; });
    flies.forEach((f) => { const r = f.box.getBoundingClientRect(); f.top = r.top + y; f.h = r.height; });
    dirty = true;
  };
  ScrollTrigger.addEventListener('refresh', measure);
  measure();

  let lastY = -1;
  gsap.ticker.add(() => {
    const y = scrollState.y, vh = innerHeight;
    const scrolled = y !== lastY; lastY = y;
    const settling = Math.abs(cursor.tx - cursor.x) > 0.0008 || Math.abs(cursor.ty - cursor.y) > 0.0008;
    if (!scrolled && !settling && !dirty) return;
    dirty = false;
    if (settling) { cursor.x += (cursor.tx - cursor.x) * 0.075; cursor.y += (cursor.ty - cursor.y) * 0.075; }

    // photo frames
    if (scrolled || settling) {
      for (const f of frames) {
        if (!f.on) continue;
        const n = clamp((f.top + f.h / 2 - y - vh / 2) / (vh / 2 + f.h / 2), -1.15, 1.15);
        const tx = f.pan ? -cursor.x * f.pan : 0, ty = -n * 4.2 - (f.pan ? cursor.y * f.pan : 0);
        const v = `${tx.toFixed(2)}% ${ty.toFixed(2)}%`;
        if (v !== f.last) { f.img.style.translate = v; f.last = v; }
      }
    }
    // floating photos: on phones they travel half as far
    if (flies.length) {
      const k = (vh / 100) * (innerWidth < 768 ? 0.5 : 1);
      for (const f of flies) {
        if (!f.on) continue;
        const n = clamp((f.top + f.h / 2 - y - vh / 2) / (vh / 2 + f.h / 2), -1.15, 1.15);
        const v = `0 ${(-n * f.amp * k).toFixed(1)}px`;
        if (v !== f.last) { f.el.style.translate = v; f.last = v; }
      }
    }
    // cursor layers
    for (const l of layers) {
      if (!l.box.live) continue;
      const v = `${(cursor.x * l.kx).toFixed(1)}px ${(cursor.y * l.ky + y * l.sy).toFixed(1)}px`;
      if (v !== l.last) { l.el.style.translate = v; l.last = v; }
    }
    // hero background: lags behind the page, so the title and the photos in front leave first
    if (hero && heroBox.live && !env.reduce) {
      const d = clamp(y, 0, vh) * 0.2;
      const v = `0 ${d.toFixed(1)}px`;
      heroBg.forEach((b) => { if (b.dataset.pz !== v) { b.style.translate = v; b.dataset.pz = v; } });
    }
  });
}
