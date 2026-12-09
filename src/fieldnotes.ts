// Field-note pages: each one carries a signature scene of its own (aperture, tide, deck, film or ledger).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, env } from './core';

export function notePages() {
  const hero = $('[data-nhero]');
  if (hero && !env.reduce) {
    gsap.fromTo(hero, { scale: 1.18 }, { scale: 1, duration: 2.2, ease: 'expo.out' });
    gsap.to(hero, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: hero.parentElement!, start: 'top top', end: 'bottom top', scrub: true } });
  }
  $$('[data-nscene]').forEach((sec) => {
    const kind = sec.dataset.nscene;
    if (env.reduce) return;
    sec.classList.add('is-live');
    if (kind === 'aperture') aperture(sec);
    else if (kind === 'tide') tide(sec);
    else if (kind === 'deck') deck(sec);
    else if (kind === 'film') film(sec);
    else if (kind === 'ledger') ledger(sec);
  });
}

// A small round window grows until the photo fills the screen; the caption arrives at the end.
function aperture(sec: HTMLElement) {
  const hole = $('.nsc-ap-hole', sec)!, img = $('.ph-img', hole), t = $('.nsc-ap-t', sec)!;
  const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
  tl.fromTo(hole, { clipPath: 'circle(12% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', ease: 'power2.inOut', duration: 1 }, 0);
  if (img) tl.fromTo(img, { scale: 1.4 }, { scale: 1, ease: 'none', duration: 1 }, 0);
  tl.fromTo(hole, { '--sc': 0 }, { '--sc': 1, duration: 0.3 }, 0.65);
  tl.fromTo(t, { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: 0.3 }, 0.7);
}

// Water rises up the section as you scroll and the photos bob on it.
function tide(sec: HTMLElement) {
  const w1 = $('.w1', sec)!, w2 = $('.w2', sec)!, bobs = $$('[data-bob]', sec);
  let p = 0, vis = false;
  ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onUpdate: (s) => { p = s.progress; }, onToggle: (s) => { vis = s.isActive; } });
  const wave = (t: number, base: number, amp: number, len: number, ph: number) => {
    let d = `M0 400 L0 ${base}`;
    for (let x = 0; x <= 1440; x += 40) d += ` L${x} ${(base + Math.sin(x / len + t + ph) * amp + Math.sin(x / (len * 0.43) - t * 1.3) * amp * 0.35).toFixed(1)}`;
    return d + ' L1440 400 Z';
  };
  gsap.ticker.add((time) => {
    if (!vis) return;
    const base = 330 - p * 230;
    w1.setAttribute('d', wave(time * 0.9, base, 14, 150, 0));
    w2.setAttribute('d', wave(time * 0.7, base + 22, 10, 210, 2));
    bobs.forEach((b, k) => { b.style.transform = `translate3d(0, ${(Math.sin(time * 1.2 + k * 1.7) * 9 - p * (40 + k * 18)).toFixed(1)}px, 0) rotate(${(Math.sin(time * 0.8 + k) * 1.6).toFixed(2)}deg)`; });
  });
}

// A stack of prints spreads out into a row as you scroll through it.
function deck(sec: HTMLElement) {
  const cards = $$('.nsc-card', sec), n = cards.length, mid = (n - 1) / 2;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px)', () => {
    cards.forEach((c, k) => gsap.set(c, { rotate: (k - mid) * 5 + (k % 2 ? 3 : -4), x: (k - mid) * 8, y: (k % 2 ? -6 : 6) }));
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.7 } });
    cards.forEach((c, k) => tl.to(c, { x: () => (k - mid) * Math.min(innerWidth * 0.22, 330), y: (k % 2 ? 30 : -30), rotate: (k - mid) * 3, ease: 'power3.inOut', duration: 1 }, 0));
    tl.to($('.nsc-deck-t', sec), { opacity: 0, duration: 0.2 }, 0);
  });
  // phones: the stack opens into a two-by-two spread
  mm.add('(max-width: 767px)', () => {
    cards.forEach((c, k) => gsap.set(c, { rotate: (k - mid) * 5, x: (k - mid) * 4 }));
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.7 } });
    cards.forEach((c, k) => tl.to(c, { xPercent: k % 2 ? 52 : -52, yPercent: k < 2 ? -40 : 40, x: 0, scale: 0.62, rotate: k % 2 ? 3 : -3, ease: 'power3.inOut', duration: 1 }, 0));
    tl.to($('.nsc-deck-t', sec), { opacity: 0, duration: 0.2 }, 0);
  });
}

// A contact sheet slides sideways while the page is held still.
function film(sec: HTMLElement) {
  const track = $('.nsc-film-track', sec)!, bar = $('.nsc-film-bar i', sec)!;
  const dist = () => Math.max(0, track.scrollWidth - innerWidth + 80);
  const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } });
  tl.fromTo(track, { x: 0 }, { x: () => -dist(), ease: 'none', duration: 1 }, 0).fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: 1 }, 0);
  $$('.nsc-frame .ph-img', sec).forEach((im) => tl.fromTo(im, { xPercent: -6 }, { xPercent: 6, ease: 'none', duration: 1 }, 0));
}

// The year line draws down the page and each entry ticks on as it reaches it.
function ledger(sec: HTMLElement) {
  const line = $('.nsc-tl-line', sec)!, items = $$('.nsc-tl-i', sec);
  gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: $('.nsc-tl', sec)!, start: 'top 70%', end: 'bottom 60%', scrub: true } });
  items.forEach((it) => ScrollTrigger.create({ trigger: it, start: 'top 72%', onEnter: () => it.classList.add('on'), onLeaveBack: () => it.classList.remove('on') }));
}
