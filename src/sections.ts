// Section behaviours for the report layout: hero, pointer image trails, cinematic scroll photo,
// sticky photo steps, shaped photos that draw their outline, parallax groups, chapter index and the
// interactive bits (accordions, filters, tickets, forms, share links).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { $, $$, env, onView, scrollState, toast } from './core';

gsap.registerPlugin(ScrollTrigger, Flip);

/* ---------- hero: crossfading background, words rise, front photos pop in, then fly apart on scroll ---------- */
export function hero(): (() => void) | undefined {
  const h = $('.hero'); if (!h) return;
  const bgs = $$('.hb', h);
  if (bgs.length > 1 && !env.reduce) {
    let i = 0;
    setInterval(() => {
      if (document.hidden || scrollState.y > innerHeight) return;
      bgs[i].classList.remove('is-on'); i = (i + 1) % bgs.length; bgs[i].classList.add('is-on');
    }, 5200);
  }
  const words = $$('.hw-in', h); const front = $$('.hf', h);
  const foot = $$('.hero-foot > *', h);
  if (env.reduce) return;
  gsap.set(words, { yPercent: 115, rotate: 4 });
  gsap.set(front.map((f) => $('.shp', f)), { scale: 0.3, opacity: 0, rotate: () => gsap.utils.random(-14, 14) });
  gsap.set(foot, { opacity: 0, y: 24 });

  // leaving the hero: photos fly outward at their own depth, the title sinks and fades, the background settles
  const cx = innerWidth / 2;
  gsap.timeline({ scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: 0.6 } })
    .to('.hero-t', { yPercent: 28, scale: 0.92, opacity: 0.2, ease: 'none' }, 0)
    .to('.hero-bg', { scale: 1.12, ease: 'none' }, 0)
    .to(front, {
      x: (_i, el: HTMLElement) => { const r = el.getBoundingClientRect(); return (r.left + r.width / 2 - cx) * 0.8; },
      y: (i) => -innerHeight * (0.25 + (i % 3) * 0.15), scale: (i) => 1.15 + (i % 2) * 0.3, rotate: (i) => (i % 2 ? 10 : -10), ease: 'none',
    }, 0);

  return () => {
    gsap.timeline()
      .to(words, { yPercent: 0, rotate: 0, duration: 1.4, ease: 'expo.out', stagger: 0.08 })
      .to(front.map((f) => $('.shp', f)), { scale: 1, opacity: 1, rotate: 0, duration: 1.3, ease: 'back.out(1.5)', stagger: { each: 0.09, from: 'random' } }, 0.35)
      .to(foot, { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: 0.1 }, 0.7);
  };
}

/* ---------- photos that trail the pointer; on touch they follow the scroll instead ---------- */
export function trails() {
  if (env.reduce) return;
  $$('[data-trail]').forEach((sec) => {
    const imgs = $$('.trail-i', sec); if (!imgs.length) return;
    let k = 0, z = 1, lx = -999, ly = -999;
    let sizes = imgs.map((el) => [el.offsetWidth, el.offsetHeight]);
    new ResizeObserver(() => { sizes = imgs.map((el) => [el.offsetWidth, el.offsetHeight]); }).observe(sec);
    const spawn = (x: number, y: number, vx = 0) => {
      const i = k % imgs.length, el = imgs[i]; k++;
      const [w, hgt] = sizes[i];
      gsap.killTweensOf(el);
      gsap.set(el, { x: x - w / 2, y: y - hgt / 2, zIndex: z++, opacity: 1, scale: 0.35, rotate: gsap.utils.clamp(-14, 14, vx * 0.4) + gsap.utils.random(-5, 5) });
      gsap.timeline()
        .to(el, { scale: 1, rotate: 0, duration: 0.7, ease: 'expo.out' })
        .to(el, { scale: 0.7, opacity: 0, y: `+=${40}`, duration: 0.9, ease: 'power2.in' }, 0.75);
    };
    if (env.fine) {
      sec.addEventListener('pointermove', (e) => {
        const r = sec.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        const d = Math.hypot(x - lx, y - ly);
        if (d > (sec.classList.contains('trail--round') ? 80 : 110)) { spawn(x, y, x - lx); lx = x; ly = y; }
      });
    } else {
      // touch: a slow automatic trail along a wave while the section is on screen
      let last = 0;
      ScrollTrigger.create({
        trigger: sec, start: 'top 80%', end: 'bottom 20%',
        onUpdate(s) {
          const step = Math.floor(s.progress * imgs.length * 2.2);
          if (step === last) return; last = step;
          const r = sec.getBoundingClientRect();
          const t = (step % 7) / 6;
          spawn(r.width * (0.15 + 0.7 * t), r.height * (0.3 + 0.4 * Math.sin(step * 1.3) * 0.5 + 0.2));
        },
      });
    }
  });
}

/* ---------- cinematic photo: a small arch grows to fill the screen, the caption steps change ---------- */
export function cine() {
  const c = $('.cine'); if (!c || env.reduce) return;
  gsap.timeline({ scrollTrigger: { trigger: c, start: 'top top', end: 'bottom bottom', scrub: 0.8 } })
    .fromTo('.cine-frame', { clipPath: 'inset(22% 30% 22% 30% round 999px 999px 24px 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'power2.inOut', duration: 0.38 }, 0)
    .fromTo('.cine-ph-0 .ph-img', { scale: 1.35 }, { scale: 1, ease: 'none', duration: 0.5 }, 0)
    .to('.cine-scrim', { opacity: 1, duration: 0.1 }, 0.3)
    .fromTo('.cine-copy-0', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.12 }, 0.34)
    .to('.cine-copy-0', { opacity: 0, y: -60, duration: 0.1 }, 0.56)
    .fromTo('.cine-ph-1', { opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' }, { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.16, ease: 'power2.inOut' }, 0.58)
    .fromTo('.cine-ph-1 .ph-img', { scale: 1.3 }, { scale: 1, duration: 0.3, ease: 'none' }, 0.58)
    .fromTo('.cine-copy-1', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.12 }, 0.72)
    .to({}, { duration: 0.12 });
}

/* ---------- sticky photo that changes with the text steps ---------- */
export function imgScroll() {
  $$('.iscroll').forEach((s) => {
    const phs = $$('.iscroll-ph', s);
    $$('.iscroll-step[data-step]', s).forEach((st) => {
      const i = +st.dataset.step!;
      ScrollTrigger.create({ trigger: st, start: 'top 60%', end: 'bottom 60%', onToggle: (t) => { if (t.isActive) phs.forEach((p, k) => p.classList.toggle('is-on', k <= i)); } });
    });
    if (!env.reduce) $$('.iscroll-card', s).forEach((card) => {
      gsap.set(card, { opacity: 0, y: 80 });
      onView(card, () => gsap.to(card, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out' }), '0px 0px -25% 0px');
    });
  });
}

/* ---------- shaped photos: the photo rises inside its shape, then the outline draws around it ---------- */
export function shapes() {
  $$('[data-shape]').forEach((s) => {
    if (s.closest('.hero')) { s.classList.add('is-drawn'); return; }
    const pic = $('.shp-pic', s)!; const img = $('.ph-img', s);
    if (env.reduce) { s.classList.add('is-drawn'); return; }
    gsap.set(pic, { clipPath: 'inset(100% 0% 0% 0%)' });
    onView(s, () => {
      gsap.to(pic, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' });
      if (img) gsap.fromTo(img, { scale: 1.4 }, { scale: 1, duration: 2, ease: 'expo.out', delay: 0.1, clearProps: 'scale' });
      setTimeout(() => s.classList.add('is-drawn'), 500);
    });
  });
  // rows slide in from their own side
  if (env.reduce) return;
  ['from-l', 'from-r'].forEach((dir) => {
    $$(`[data-r="${dir}"]`).forEach((el) => {
      gsap.set(el, { x: dir === 'from-l' ? -90 : 90, opacity: 0 });
      onView(el, () => gsap.to(el, { x: 0, opacity: 1, duration: 1.5, ease: 'expo.out', clearProps: 'transform,opacity' }));
    });
  });
}

/* ---------- groups of photos drifting at their own speeds ---------- */
export function drift() {
  if (env.reduce) return;
  $$('[data-speed]').forEach((el) => {
    const v = +el.dataset.speed!;
    gsap.fromTo(el, { yPercent: v }, { yPercent: -v, ease: 'none', scrollTrigger: { trigger: el.parentElement!, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  $$('.band-row').forEach((r) => gsap.fromTo(r, { xPercent: 3 }, { xPercent: -6, ease: 'none', scrollTrigger: { trigger: r, start: 'top bottom', end: 'bottom top', scrub: true } }));
  // chapter title photo opens out to the edges
  $$('[data-open]').forEach((w) => {
    const pic = $('.pic', w)!; const img = $('.ph-img', w)!;
    gsap.timeline({ scrollTrigger: { trigger: w, start: 'top 95%', end: 'top 15%', scrub: 0.6 } })
      .fromTo(pic, { clipPath: 'inset(0% 14% 0% 14% round 999px 999px 12px 12px)' }, { clipPath: 'inset(0% 0% 0% 0% round 12px 12px 12px 12px)', ease: 'none' }, 0)
      .fromTo(img, { scale: 1.25 }, { scale: 1, ease: 'none' }, 0);
  });
  // stat rows: hairline draws under each figure
  $$('.stat').forEach((s) => onView(s, () => s.classList.add('in')));
}

/* ---------- marquees: archive photos and text strips, faster when you scroll ---------- */
export function marquee() {
  if (env.reduce) return;
  $$('[data-marquee]').forEach((t) => {
    const dir = +(t.dataset.dir || 1);
    const parts = t.dataset.tmq !== undefined ? 4 : 2;
    let x = 0, vis = false, slow = 1, half = t.scrollWidth / parts;
    new IntersectionObserver((es) => { vis = es[0].isIntersecting; }).observe(t);
    new ResizeObserver(() => { half = t.scrollWidth / parts; }).observe(t);
    t.addEventListener('pointerenter', () => { slow = 0.3; });
    t.addEventListener('pointerleave', () => { slow = 1; });
    if (dir < 0) x = -half;
    gsap.ticker.add((_t, dt) => {
      if (!vis) return;
      x -= (Math.min(dt, 50) * 0.045 + Math.abs(scrollState.v) * 0.35) * slow * (scrollState.dir || 1) * dir;
      if (half > 0) x = (((x % half) + half) % half) - half;
      t.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    });
  });
  // words near the pointer swell to a heavier weight and take the accent colour, then ease back
  if (!env.fine) return;
  $$('[data-tmq]').forEach((t) => {
    const ws = $$('.tw', t); const k = ws.map(() => 0);
    let px = -1e4, py = -1e4, on = false, idle = 0;
    t.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; on = true; idle = 0; });
    t.addEventListener('pointerleave', () => { on = false; });
    gsap.ticker.add(() => {
      if (!on && idle > 90) return;
      idle++;
      ws.forEach((w, i) => {
        let target = 0;
        if (on) {
          const r = w.getBoundingClientRect();
          if (r.right > -50 && r.left < innerWidth + 50) {
            const d = Math.hypot(px - (r.left + r.width / 2), (py - (r.top + r.height / 2)) * 1.6);
            target = Math.max(0, 1 - d / 320);
          }
        }
        if (k[i] === target) return;
        const nk = k[i] + (target - k[i]) * 0.12;
        k[i] = Math.abs(nk - target) < 0.003 ? target : nk;
        w.style.setProperty('--k', k[i].toFixed(3));
      });
    });
  });
}

/* ---------- chapter index: which part of the page you are reading ---------- */
export function chapterIndex() {
  const box = $('#cidx'); const secs = $$('[data-chapter]');
  if (!box || secs.length < 3) return;
  const n = $('#cidxN')!, tot = $('#cidxT')!, l = $('#cidxL')!;
  tot.textContent = String(secs.length).padStart(2, '0');
  let cur = -1;
  const set = (i: number) => {
    if (i === cur) return; const down = i > cur; cur = i;
    n.textContent = String(i + 1).padStart(2, '0'); l.textContent = secs[i].dataset.chapter!;
    if (!env.reduce) gsap.fromTo([n, l], { yPercent: down ? 100 : -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out', stagger: 0.04 });
  };
  secs.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', onToggle: (t) => { if (t.isActive) set(i); } }));
  ScrollTrigger.create({ start: () => innerHeight * 0.6, end: 'max', onToggle: (t) => box.classList.toggle('is-on', t.isActive) });
}

/* ---------- menu: chapter photo follows the hovered chapter ---------- */
export function menuPreview() {
  const ph = $('.menu-ph'); if (!ph) return;
  const cap = $('.ph-cap', ph)!;
  $$<HTMLAnchorElement>('.menu-list a').forEach((a) => a.addEventListener('pointerenter', () => {
    ph.style.setProperty('--a', a.dataset.prevA!); ph.style.setProperty('--b', a.dataset.prevB!);
    cap.textContent = $('.menu-t', a)!.textContent!;
    if (!env.reduce) gsap.fromTo($('.ph-img', ph), { scale: 1.25 }, { scale: 1, duration: 1, ease: 'expo.out' });
  }));
}

/* ---------- share a figure: copies a link to it ---------- */
export function share() {
  $$<HTMLButtonElement>('[data-share]').forEach((b) => b.addEventListener('click', async () => {
    const url = `${location.href.split('#')[0]}#${b.dataset.share}`;
    try { await navigator.clipboard.writeText(url); toast('Link to this figure copied.'); }
    catch { toast(`Copy this link to share the figure: ${url}`); }
  }));
}

/* ---------- accordions (pillars, FAQ) ---------- */
export function accordions() {
  $$('.acc').forEach((acc) => {
    const items = $$('.acc-i', acc);
    items.forEach((it) => {
      $('.acc-b', it)!.addEventListener('click', () => {
        const willOpen = !it.classList.contains('is-open');
        items.forEach((x) => { const on = x === it && willOpen; x.classList.toggle('is-open', on); $('.acc-b', x)!.setAttribute('aria-expanded', String(on)); });
        setTimeout(() => ScrollTrigger.refresh(), 380);
      });
    });
  });
}

/* ---------- wildlife filter ---------- */
export function filters() {
  $$('.filter').forEach((bar) => {
    const grid = (bar.closest('.wrap') || document).querySelector('.wl-grid') as HTMLElement | null;
    if (!grid) return;
    const items = [...grid.children] as HTMLElement[];
    const chips = $$('.chip', bar);
    chips.forEach((c) => c.addEventListener('click', () => {
      const f = c.dataset.f!;
      chips.forEach((x) => { x.classList.toggle('is-on', x === c); x.setAttribute('aria-pressed', String(x === c)); });
      const state = Flip.getState(items);
      items.forEach((it) => it.classList.toggle('is-hidden', f !== 'all' && it.dataset.group !== f));
      if (env.reduce) { ScrollTrigger.refresh(); return; }
      Flip.from(state, {
        duration: 0.8, ease: 'expo.inOut', scale: true, absolute: true, stagger: 0.02,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'expo.out', stagger: 0.03 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.4, ease: 'power2.in' }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    }));
  });
}

/* ---------- tickets (showcase: nothing is booked) ---------- */
export function tickets() {
  const tix = $$('.tk'); if (!tix.length) return;
  const cart = $('#cart')!; const qty = new Map<string, { a: number; c: number }>();
  tix.forEach((t) => qty.set(t.dataset.id!, { a: 0, c: 0 }));
  const total = () => {
    let n = 0, sum = 0;
    tix.forEach((t) => { const q = qty.get(t.dataset.id!)!; n += q.a + q.c; sum += q.a * +t.dataset.price! + q.c * +t.dataset.child!; });
    $('#cartCount')!.textContent = String(n); $('#cartTotal')!.textContent = `€${sum}`;
    cart.classList.toggle('is-on', n > 0);
  };
  tix.forEach((t) => {
    $('.tk-head', t)!.addEventListener('click', () => {
      const open = !t.classList.contains('is-open');
      tix.forEach((x) => { const on = x === t && open; x.classList.toggle('is-open', on); $('.tk-head', x)!.setAttribute('aria-expanded', String(on)); });
      if (open) { const s = $('[data-shape]', t); if (s && !s.classList.contains('is-drawn')) setTimeout(() => s.classList.add('is-drawn'), 300); }
      setTimeout(() => ScrollTrigger.refresh(), 400);
    });
    $$<HTMLButtonElement>('.step button', t).forEach((b) => b.addEventListener('click', () => {
      const q = qty.get(t.dataset.id!)!; const k = b.dataset.k as 'a' | 'c';
      q[k] = Math.max(0, Math.min(12, q[k] + +b.dataset.d!));
      const out = $(`output[data-k="${k}"]`, t)!; out.textContent = String(q[k]);
      out.classList.remove('bump'); void out.offsetWidth; out.classList.add('bump');
      total();
    }));
  });
  $('#cartBtn')!.addEventListener('click', () => toast('This is a showcase site, so no tickets were booked. On the live site you would pay here and receive your tickets by email.'));
}

/* ---------- volunteer form ---------- */
export function forms() {
  const f = $<HTMLFormElement>('#volForm'); if (!f) return;
  f.addEventListener('submit', (e) => {
    e.preventDefault(); let bad: HTMLInputElement | null = null;
    const check = (id: string, ok: boolean, msg: string) => {
      const i = $<HTMLInputElement>('#' + id)!, er = $('#' + id + '-e')!;
      if (ok) { i.removeAttribute('aria-invalid'); er.textContent = ''; } else { i.setAttribute('aria-invalid', 'true'); er.textContent = msg; bad = bad || i; }
    };
    check('vn', $<HTMLInputElement>('#vn')!.value.trim().length > 1, 'Add your name so the warden team knows who to expect.');
    check('ve', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($<HTMLInputElement>('#ve')!.value.trim()), 'Enter an email like name@example.fr so we can send your training date.');
    if (bad) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); (bad as HTMLInputElement).focus(); return; }
    const name = $<HTMLInputElement>('#vn')!.value.trim();
    $('.form-msg', f)!.textContent = `Thanks, ${name}. On the live site this would book you onto the May training day. This is a showcase, so nothing was sent.`;
    ($('button[type="submit"]', f) as HTMLButtonElement).disabled = true;
  });
}

/* ---------- months strip ---------- */
export function months() {
  $$('.cal').forEach((c) => { $$('li', c).forEach((li, i) => li.style.setProperty('--i', String(i))); onView(c, () => c.classList.add('in')); });
}

// Dark chapter: while a [data-deep] zone fills the middle of the screen the whole page eases into the dark palette.
export function deepZones() {
  const root = document.documentElement;
  document.querySelectorAll<HTMLElement>('[data-deep]').forEach((z) => ScrollTrigger.create({
    trigger: z, start: 'top 55%', end: 'bottom 45%',
    onToggle: (t) => root.classList.toggle('is-deep', t.isActive),
  }));
}
