// Footer: the bay at dusk, revealed by a rising tide.
// - The footer's top edge is a moving wave line (clip-path). As the footer scrolls in, the line climbs from a third of
//   the way down to the top and calms, so the dark water seems to flood up the page.
// - Underneath, the scene slides up more slowly than the page (it is uncovered rather than pushed in).
// - "Sainte" rises letter by letter into the sky; "brume" surfaces out of the water and then bobs on it.
//   Letters arrive heavy and settle to a light weight; near the pointer they swell again (weight eases, never jumps).
// The scene's own motion (waves, birds, mist, glint) is CSS and only runs while the footer is on screen.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, env } from './core';
import { kin } from './kinetic';

export function footer() {
  const foot = $('#foot');
  if (!foot) return;
  const inner = $('.foot-in', foot)!;
  const sainte = $$('.fw-sainte .fl', foot);
  const brume = $$('.fw-brume:not(.fw-reflect) .fl', foot);
  const letters = [...sainte, ...brume];

  let live = false;
  new IntersectionObserver(([e]) => {
    live = e.isIntersecting;
    foot.classList.toggle('is-live', live);
    if (live && !env.reduce) loop();
  }, { rootMargin: '10% 0px' }).observe(foot);
  if (env.reduce) return;

  // scroll-linked entrance
  let p = 0;
  const tl = gsap.timeline({ defaults: { ease: 'none' } });
  tl.fromTo(inner, { yPercent: -26 }, { yPercent: 0, duration: 1 }, 0)
    .fromTo(sainte, { yPercent: 55, opacity: 0, '--rw': 420 }, { yPercent: 0, opacity: 1, '--rw': 0, stagger: 0.05, duration: 0.45, ease: 'power2.out' }, 0.25)
    .fromTo(brume, { yPercent: 95, '--rw': 420 }, { yPercent: 0, '--rw': 0, stagger: 0.06, duration: 0.5, ease: 'power2.out' }, 0.38);
  ScrollTrigger.create({
    trigger: foot, start: 'top bottom', end: () => (foot.offsetHeight > innerHeight ? 'bottom bottom' : 'top top'),
    animation: tl, scrub: 0.6, invalidateOnRefresh: true,
    onUpdate: (s) => { p = s.progress; },
  });

  // pointer: letters near it get heavier
  const ptr = { x: -9999, y: -9999 };
  const weight = letters.map(() => 300);
  if (env.fine) {
    foot.addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; });
    foot.addEventListener('pointerleave', () => { ptr.x = ptr.y = -9999; });
  }

  let raf = 0;
  const t0 = performance.now();
  function loop() {
    if (raf) return;
    const frame = (now: number) => {
      if (!live) { raf = 0; return; }
      raf = requestAnimationFrame(frame);
      const t = (now - t0) / 1000;
      // the tide line
      const W = foot.offsetWidth, H = foot.offsetHeight;
      const q = Math.min(1, Math.max(0, p));
      const base = Math.pow(1 - q, 1.3) * H * 0.3;
      const amp = 8 + 34 * (1 - q);
      if (q > 0.995) foot.style.clipPath = '';
      else {
        const pts: string[] = [];
        for (let i = 0; i <= 40; i++) {
          const x = (i / 40) * W, u = i / 40;
          const y = base + amp * (1 + 0.62 * Math.sin(u * 9.4 + t * 1.15) + 0.38 * Math.sin(u * 21 - t * 1.8));
          pts.push(`${x.toFixed(1)}px ${y.toFixed(1)}px`);
        }
        foot.style.clipPath = `polygon(${pts.join(',')},100% 100%,0 100%)`;
      }
      // letters: bobbing on the water, weight from the pointer
      letters.forEach((el, i) => {
        if (i >= sainte.length) el.style.translate = `0 ${(Math.sin(t * 1.25 + i * 0.85) * 0.022).toFixed(4)}em`;
        let target = 300;
        if (ptr.x > -9999) {
          const r = el.getBoundingClientRect();
          const d = Math.hypot(r.left + r.width / 2 - ptr.x, r.top + r.height / 2 - ptr.y);
          target = 300 + 460 * Math.exp(-((d / 240) ** 2));
        }
        target += kin.amp * 230 * (0.5 + 0.5 * Math.sin(i * 0.7 - t * 1.6)); // the sound of the bay lifts the letters in a swell
        weight[i] += (target - weight[i]) * 0.09;
        el.style.setProperty('--w', weight[i].toFixed(1));
      });
    };
    raf = requestAnimationFrame(frame);
  }
}
