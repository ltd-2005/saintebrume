// Everything that answers the pointer: magnetic buttons, rolling labels, tilt cards,
// depth layers, the wind-stretched letters, the floating preview and the contextual cursor tag.
import { gsap } from 'gsap';
import { $, $$, env, scrollState } from './core';

const pointer = { x: innerWidth / 2, y: innerHeight / 2, px: 0.5, py: 0.5, vx: 0 };
let lastX = pointer.x;
window.addEventListener('pointermove', (e) => {
  pointer.x = e.clientX; pointer.y = e.clientY;
  pointer.px = e.clientX / innerWidth; pointer.py = e.clientY / innerHeight;
  pointer.vx = e.clientX - lastX; lastX = e.clientX;
}, { passive: true });

export function rollLabels() {
  $$('[data-roll]').forEach((el) => {
    const t = el.dataset.roll!;
    el.innerHTML = `<span class="roll-in" data-t="${t.replace(/"/g, '&quot;')}">${el.textContent}</span>`;
  });
}

export function magnetic() {
  $$('.icon-btn, .chip').forEach((b) => {
    b.addEventListener('pointerenter', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--x', `${e.clientX - r.left}px`); b.style.setProperty('--y', `${e.clientY - r.top}px`);
    });
    b.addEventListener('pointerleave', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--x', `${e.clientX - r.left}px`); b.style.setProperty('--y', `${e.clientY - r.top}px`);
    });
  });
  if (!env.fine || env.reduce) return;
  // pill buttons (.btn) no longer follow the pointer; only icon and menu buttons do
  $$('.mag:not(.btn)').forEach((b) => {
    const xTo = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3.out' });
    const yTo = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3.out' });
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      xTo(Math.max(-18, Math.min(18, dx * 0.32))); yTo(Math.max(-12, Math.min(12, dy * 0.4)));
    });
    b.addEventListener('pointerleave', () => { gsap.to(b, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.35)' }); });
  });
}

export function tilt() {
  if (!env.fine || env.reduce) return;
  $$('.tilt').forEach((c) => {
    let r: DOMRect;
    // cards inside a moving strip measure their (untilted) holder on every move
    const box = c.closest('[data-tilt-box]') as HTMLElement | null;
    c.addEventListener('pointerenter', () => { r = (box || c).getBoundingClientRect(); c.classList.add('is-tilting'); });
    c.addEventListener('pointermove', (e) => {
      if (!r || box) r = (box || c).getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      const k = box ? 2 : 1; c.style.setProperty('--ry', `${(x - 0.5) * 9 * k}deg`); c.style.setProperty('--rx', `${(0.5 - y) * 7 * k}deg`);
      c.style.setProperty('--gx', `${x * 100}%`); c.style.setProperty('--gy', `${y * 100}%`);
    });
    c.addEventListener('pointerleave', () => { c.classList.remove('is-tilting'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
}

// Layers drift against the pointer at their own depth.
export function depth() {
  if (!env.fine || env.reduce) return;
  const layers = $$('[data-depth]').map((el) => ({ el, d: +el.dataset.depth!, x: gsap.quickTo(el, 'x', { duration: 1.4, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: 1.4, ease: 'power3.out' }) }));
  if (!layers.length) return;
  window.addEventListener('pointermove', () => {
    layers.forEach((l) => { l.x((pointer.px - 0.5) * l.d * innerWidth); l.y((pointer.py - 0.5) * l.d * innerHeight); });
  }, { passive: true });
}

// The signature: letters widen like grass in a gust as the pointer passes, and as you scroll fast.
export function wind() {
  if (env.reduce || env.lowPower) return;
  const groups = $$('[data-wind]').map((g) => {
    const chars = $$('.ch', g).length ? $$('.ch', g) : g.matches('.foot-word') ? $$('span', g) : splitChars(g);
    const base = parseFloat(getComputedStyle(g).fontStretch) || 100;
    return { g, chars, base, centers: [] as { x: number; y: number }[], cur: chars.map(() => base), visible: false };
  });
  if (!groups.length) return;
  const measure = () => groups.forEach((G) => { G.centers = G.chars.map((c) => { const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 + scrollState.y }; }); });
  const io = new IntersectionObserver((es) => es.forEach((e) => { const G = groups.find((x) => x.g === e.target); if (G) G.visible = e.isIntersecting; }));
  groups.forEach((G) => io.observe(G.g));
  measure();
  window.addEventListener('resize', () => setTimeout(measure, 120));
  document.fonts?.ready.then(() => setTimeout(measure, 200));
  setTimeout(measure, 2600);
  gsap.ticker.add(() => {
    const gust = Math.min(1, Math.abs(scrollState.v) / 40);
    groups.forEach((G) => {
      if (!G.visible) return;
      G.chars.forEach((c, i) => {
        const p = G.centers[i]; if (!p) return;
        const dx = pointer.x - p.x, dy = pointer.y - (p.y - scrollState.y);
        const near = env.fine ? Math.exp(-(dx * dx) / 26000 - (dy * dy) / 60000) : 0;
        const target = G.base + near * 34 - gust * 22 + Math.sin(i * 0.7 + performance.now() / 900) * gust * 10;
        const v = G.cur[i] + (target - G.cur[i]) * 0.12;
        if (Math.abs(v - G.cur[i]) > 0.15) { G.cur[i] = v; c.style.setProperty('--w', `${v.toFixed(1)}%`); }
      });
    });
  });
}
function splitChars(el: HTMLElement) {
  const walk = (n: Node) => {
    [...n.childNodes].forEach((k) => {
      if (k.nodeType === 3) {
        const f = document.createDocumentFragment();
        (k.textContent || '').split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) { f.append(w); return; }
          const word = document.createElement('span'); word.style.display = 'inline-block'; word.style.whiteSpace = 'nowrap';
          [...w].forEach((ch) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; word.append(s); });
          f.append(word);
        });
        k.parentNode!.replaceChild(f, k);
      } else walk(k);
    });
  };
  el.setAttribute('aria-label', el.textContent!.trim());
  walk(el);
  $$('.ch', el).forEach((c) => c.setAttribute('aria-hidden', 'true'));
  return $$('.ch', el);
}
export { splitChars };

// Floating photo that trails the pointer over a list.
export function previewList() {
  const list = $('[data-preview]'); const pv = $('.preview');
  if (!list || !pv || !env.fine) return;
  const inner = $('.preview-in', pv)!; const cap = $('.ph-cap', pv)!;
  const xTo = gsap.quickTo(pv, 'x', { duration: 0.7, ease: 'power3.out' });
  const yTo = gsap.quickTo(pv, 'y', { duration: 0.7, ease: 'power3.out' });
  const rTo = gsap.quickTo(pv, 'rotate', { duration: 0.9, ease: 'power3.out' });
  gsap.set(pv, { xPercent: 0, yPercent: 0 });
  list.addEventListener('pointermove', (e) => { xTo(e.clientX + 40); yTo(e.clientY - 40); rTo(Math.max(-12, Math.min(12, pointer.vx * 0.6))); });
  $$('.plist-a', list).forEach((a) => {
    a.addEventListener('pointerenter', () => {
      inner.style.setProperty('--a', a.dataset.prevA!); inner.style.setProperty('--b', a.dataset.prevB!);
      cap.textContent = a.dataset.prevL!;
      gsap.fromTo(inner.querySelector('.ph-img'), { scale: 1.3 }, { scale: 1, duration: 1, ease: 'expo.out' });
    });
  });
  list.addEventListener('pointerenter', (e) => { gsap.set(pv, { x: e.clientX + 40, y: e.clientY - 40 }); gsap.to(pv, { opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out' }); });
  list.addEventListener('pointerleave', () => gsap.to(pv, { opacity: 0, scale: 0.6, duration: 0.5, ease: 'expo.out' }));
}

// A labelled disc that follows the pointer over things you can open or drag. The real cursor stays.
export function cursorTag() {
  if (!env.fine || env.reduce) return;
  const tag = $('#cursorTag')!; const span = $('span', tag)!;
  tag.style.display = 'block';
  const xTo = gsap.quickTo(tag, 'x', { duration: 0.45, ease: 'power3.out' });
  const yTo = gsap.quickTo(tag, 'y', { duration: 0.45, ease: 'power3.out' });
  window.addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); }, { passive: true });
  const map: [string, string][] = [['.rcard', 'Read'], ['.acard', 'Meet'], ['.sum-i', 'View'], ['.ab-i', 'Open'], ['.art-fig', 'Open'], ['.nidx-i', 'Read'], ['.band-i', 'View']];
  map.forEach(([sel, label]) => $$(sel).forEach((el) => {
    el.addEventListener('pointerenter', () => { span.textContent = label; tag.classList.add('is-on'); });
    el.addEventListener('pointerleave', () => tag.classList.remove('is-on'));
  }));
}
