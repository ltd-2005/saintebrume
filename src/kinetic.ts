// Kinetic type: the big titles are alive in weight. The letters are a variable font, so a letter gets heavier
// (never wider than its neighbours can bear, never italic) when
//   - the cursor comes near it            (fine pointers only),
//   - the page is scrolled fast           (a ripple runs along the line),
//   - the sound of the bay is playing     (the swell lifts the line, see audio.ts).
// Every letter eases toward its target each frame, so weight changes glide instead of snapping.
// Words in the home title are given the width of their heavy form up front, so lines never re-wrap.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $$, env, scrollState } from './core';
import { splitChars } from './pointer';

/** Level of the sound of the bay, 0..1, eased. Written by audio.ts, read here and by the footer. */
export const kin = { amp: 0 };

interface Group {
  el: HTMLElement; amt: number; vis: boolean; measured: boolean; y0: number; size: number;
  chars: HTMLElement[]; base: number[]; cur: number[]; cx: number[]; cy: number[];
}
const pointer = { x: -1e4, y: -1e4, t: 0 };

export function kinetic() {
  if (env.reduce) return;
  const roots = $$('[data-kin]');
  if (!roots.length) return;
  if (env.fine) window.addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.t = performance.now(); }, { passive: true });

  const groups: Group[] = roots.map((el) => ({ el, amt: +(el.dataset.kin || 260) || 260, vis: false, measured: false, y0: 0, size: 100, chars: [], base: [], cur: [], cx: [], cy: [] }));

  // letters: SplitText already made them for split headings; the home title is split here
  groups.forEach((g) => {
    if (!$$('.ch', g.el).length) $$('.hw-in', g.el).forEach((w) => splitChars(w));
    collect(g);
    lockWords(g);
  });
  // headings are re-split when fonts load or the window is resized: take the new letters then
  const io = new IntersectionObserver((es) => es.forEach((e) => { const g = groups.find((x) => x.el === e.target)!; g.vis = e.isIntersecting; if (g.vis) { collect(g); g.measured = false; } }), { rootMargin: '10% 0px' });
  groups.forEach((g) => io.observe(g.el));
  ScrollTrigger.addEventListener('refresh', () => groups.forEach((g) => { g.measured = false; }));

  const t0 = performance.now();
  gsap.ticker.add(() => {
    const now = performance.now(), t = (now - t0) / 1000;
    const near = env.fine && now - pointer.t < 1800;
    const gust = Math.min(1, Math.abs(scrollState.v) / 45);
    for (const g of groups) {
      if (!g.vis) continue;
      if (!g.chars.length || !g.chars[0].isConnected) { collect(g); g.measured = false; if (!g.chars.length) continue; } // re-split on resize
      let hot = false;
      if (near) { const r = g.el.getBoundingClientRect(); const pad = g.size * 1.6; hot = pointer.x > r.left - pad && pointer.x < r.right + pad && pointer.y > r.top - pad && pointer.y < r.bottom + pad; }
      const live = hot || kin.amp > 0.004 || gust > 0.02;
      if (live && !g.measured) measure(g);
      const rad = g.size * 1.05;
      let moving = false;
      for (let i = 0; i < g.chars.length; i++) {
        let target = g.base[i];
        if (hot) {
          const dx = pointer.x - g.cx[i], dy = pointer.y - (g.cy[i] - (scrollState.y - g.y0));
          target += g.amt * Math.exp(-(dx * dx) / (rad * rad) - (dy * dy) / (rad * rad * 3.2));
        }
        const wave = 0.5 + 0.5 * Math.sin(i * 0.55 - t * 1.8);
        target += kin.amp * 190 * wave + gust * 110 * (0.5 + 0.5 * Math.sin(i * 0.9 - t * 4));
        target = Math.min(800, target);
        const d = target - g.cur[i];
        if (Math.abs(d) < 0.35) { if (d !== 0) { g.cur[i] = target; g.chars[i].style.setProperty('--w', target.toFixed(1)); } continue; }
        g.cur[i] += d * 0.11; moving = true;
        g.chars[i].style.setProperty('--w', g.cur[i].toFixed(1));
      }
      if (!live && !moving) g.measured = false; // at rest: measure again before the next interaction
    }
  });
}

function collect(g: Group) {
  g.chars = $$('.ch', g.el).filter((c) => c.textContent!.trim());
  g.base = g.chars.map((c) => parseFloat(getComputedStyle(c).fontWeight) || 340);
  g.cur = g.base.slice();
  g.cx = g.chars.map(() => 0); g.cy = g.chars.map(() => 0);
  g.size = parseFloat(getComputedStyle(g.el).fontSize) || 100;
}
function measure(g: Group) {
  g.chars.forEach((c, i) => { const r = c.getBoundingClientRect(); g.cx[i] = r.left + r.width / 2; g.cy[i] = r.top + r.height / 2; });
  g.y0 = scrollState.y; g.measured = true;
}

// Give each word of the home title the width it has when its letters are heavy, so the lines keep their breaks.
// Letters that never reach that weight just leave a little air around the word, centred.
function lockWords(g: Group) {
  const words = $$('.hw', g.el);
  if (!words.length) return;
  const apply = () => {
    words.forEach((w) => { w.style.minWidth = ''; });
    const chars = $$('.ch', g.el);
    const saved = chars.map((c) => c.style.getPropertyValue('--w'));
    chars.forEach((c) => c.style.setProperty('--w', String(Math.min(800, (parseFloat(getComputedStyle(c).fontWeight) || 340) + g.amt * 0.7))));
    const w = words.map((x) => x.getBoundingClientRect().width);
    chars.forEach((c, i) => (saved[i] ? c.style.setProperty('--w', saved[i]) : c.style.removeProperty('--w')));
    words.forEach((x, i) => { x.style.minWidth = `${Math.ceil(w[i])}px`; });
  };
  apply();
  let to = 0;
  window.addEventListener('resize', () => { clearTimeout(to); to = window.setTimeout(apply, 200); });
}
