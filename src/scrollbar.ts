// Custom scrollbar: the native one is hidden so the page never shifts when scrolling is paused
// (menus, page transitions). This one stays put, follows the page and can be dragged.
import { gsap } from 'gsap';
import { env, lenis } from './core';

export function scrollbar() {
  const bar = document.createElement('div');
  bar.className = 'sbar';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i class="sbar-th"></i>';
  document.body.append(bar);
  const th = bar.firstElementChild as HTMLElement;
  if (!env.fine) bar.classList.add('sbar--touch');

  let h = 0, max = 0, last = -1, lastH = -1, track = 0; // track height is cached: reading clientHeight in the ticker forced a layout every frame
  const measure = () => {
    max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    track = bar.clientHeight;
    h = Math.max(40, track * (innerHeight / (innerHeight + max)));
  };
  measure();
  new ResizeObserver(measure).observe(document.body);
  new ResizeObserver(measure).observe(bar);
  addEventListener('resize', measure);
  gsap.ticker.add(() => {
    const y = max ? (scrollY / max) * (track - h) : 0;
    if (Math.abs(y - last) < 0.1 && h === lastH) return;
    last = y; lastH = h;
    th.style.height = `${h}px`;
    th.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    bar.classList.toggle('is-none', max < 4);
  });

  const to = (y: number) => {
    const v = Math.max(0, Math.min(max, y));
    if (lenis) lenis.scrollTo(v, { immediate: true, force: true } as any); else scrollTo(0, v);
  };
  th.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    th.setPointerCapture(e.pointerId);
    bar.classList.add('is-drag');
    const startY = e.clientY, startS = scrollY, k = max / Math.max(1, bar.clientHeight - h);
    const move = (ev: PointerEvent) => to(startS + (ev.clientY - startY) * k);
    const up = () => { bar.classList.remove('is-drag'); th.removeEventListener('pointermove', move); th.removeEventListener('pointerup', up); };
    th.addEventListener('pointermove', move);
    th.addEventListener('pointerup', up);
  });
  bar.addEventListener('pointerdown', (e) => {
    if (e.target !== bar) return;
    const r = bar.getBoundingClientRect();
    const p = (e.clientY - r.top - h / 2) / Math.max(1, r.height - h);
    if (lenis) lenis.scrollTo(p * max, { duration: 1.2 } as any); else scrollTo({ top: p * max, behavior: 'smooth' });
  });
}
