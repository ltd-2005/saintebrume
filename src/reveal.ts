// Scroll reveals: split headings, fade-ups, clip reveals, light-up text, counters, odometers, image parallax.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { $$, env, onView } from './core';

gsap.registerPlugin(ScrollTrigger, SplitText);

export function splitHeadings() {
  $$('[data-split]').forEach((el) => {
    const hasWind = !!el.querySelector('[data-wind]') || el.hasAttribute('data-kin'); // kinetic headings need their letters
    const inHero = !!el.closest('.chead');
    SplitText.create(el, {
      type: hasWind ? 'lines,words,chars' : 'lines', mask: 'lines', linesClass: 'ln', wordsClass: 'wd', charsClass: 'ch', aria: 'auto', autoSplit: true,
      onSplit(self: any) {
        if (env.reduce) return;
        return gsap.from(self.lines, {
          yPercent: 118, rotate: 2.5, transformOrigin: '0 100%', duration: 1.25, ease: 'expo.out', stagger: 0.09,
          delay: inHero ? 0.15 : 0,
          scrollTrigger: inHero ? undefined : { trigger: el, start: 'top 88%', once: true },
        });
      },
    });
  });
}

export function reveals() {
  const ups = $$('[data-r="up"]').filter((e) => !e.closest('.hero'));
  const clips = $$('[data-r="clip-up"]');
  if (env.reduce) { [...ups, ...clips].forEach((e) => e.classList.add('in')); return; }
  gsap.set(ups, { opacity: 0, y: 48 });
  ups.forEach((e) => e.classList.add('in'));
  const io = new IntersectionObserver((es) => {
    const b = es.filter((e) => e.isIntersecting).map((e) => e.target);
    if (!b.length) return;
    b.forEach((t) => io.unobserve(t));
    gsap.to(b, { opacity: 1, y: 0, duration: 1.15, ease: 'expo.out', stagger: 0.09, overwrite: true, onComplete: () => gsap.set(b, { clearProps: 'transform,opacity' }) });
  }, { rootMargin: '0px 0px -8% 0px' });
  ups.forEach((e) => io.observe(e));
  clips.forEach((el) => {
    const img = el.querySelector('.ph-img, svg:not(.ph-i)') || el;
    gsap.set(el, { clipPath: 'inset(100% 0% 0% 0%)' }); el.classList.add('in');
    onView(el, () => {
      gsap.timeline()
        .to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' })
        .from(img, { scale: 1.35, duration: 1.8, ease: 'expo.out', clearProps: 'scale' }, 0.1);
    });
  });
  // small one-shot class reveals
  $$('.cal, .bars li').forEach((el) => onView(el, () => el.classList.add(el.matches('.cal') ? 'in' : 'grow')));
}

// Paragraph lines swing up out of a mask through depth, after the hero title of laboiteaslides.fr: each line starts
// tilted back and pushed down, hinged at its bottom edge, and tips upright as it arrives. Big paragraphs follow the
// scroll (scrubbed, line by line); small ones play once when they come into view. Nothing runs under reduced motion.
export function reveal3d() {
  if (env.reduce) return;
  $$('[data-3d]').forEach((el) => {
    const big = el.dataset['3d'] === 'big';
    SplitText.create(el, {
      type: 'lines', mask: 'lines', linesClass: 'l3', aria: 'auto', autoSplit: true,
      onSplit(self: any) {
        const n = self.lines.length;
        const from = { yPercent: big ? 118 : 100, rotationX: big ? -78 : -58, opacity: 0, transformPerspective: big ? 2400 : 1500, transformOrigin: '50% 100% -30px' };
        const to: any = { yPercent: 0, rotationX: 0, opacity: 1 };
        if (big) {
          // one timeline of 1 unit: each line takes 0.6 of it and they start a little apart
          Object.assign(to, { duration: 0.6, ease: 'power3.out', stagger: n > 1 ? 0.4 / (n - 1) : 0 });
          return gsap.fromTo(self.lines, from, { ...to, scrollTrigger: { trigger: el, start: 'top 92%', end: 'bottom 60%', scrub: true } });
        }
        Object.assign(to, { duration: 1.3, ease: 'expo.out', stagger: 0.09 });
        return gsap.fromTo(self.lines, from, { ...to, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
      },
    });
  });
}

// Words light up as you read (scrubbed), photo pills pop as the fill reaches them.
export function lightText() {
  $$('[data-light]').forEach((el) => {
    const wrap = (node: Node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const f = document.createDocumentFragment();
          (n.textContent || '').split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { f.append(w); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = w; f.append(s);
          });
          n.parentNode!.replaceChild(f, n);
        } else if ((n as Element).classList?.contains('pic')) (n as Element).classList.add('w');
        else wrap(n);
      });
    };
    wrap(el);
    const ws = $$('.w', el);
    if (env.reduce) { ws.forEach((w) => { w.style.opacity = '1'; w.classList.add('lit'); }); return; }
    let lastN = -1;
    ScrollTrigger.create({
      trigger: el, start: 'top 78%', end: 'bottom 42%', scrub: true,
      onUpdate(s) {
        const n = Math.round(s.progress * ws.length);
        if (n === lastN) return;
        const from = Math.max(0, Math.min(n, lastN)), to = lastN < 0 ? ws.length : Math.max(n, lastN);
        lastN = n;
        for (let i = from; i < to; i++) {
          const w = ws[i], on = i < n;
          if (w.classList.contains('pic')) w.classList.toggle('lit', on);
          else w.style.opacity = on ? '1' : '';
        }
      },
    });
  });
}

export function counters() {
  $$('[data-count]').forEach((el) => {
    const v = +el.dataset.count!;
    if (env.reduce) return;
    const o = { n: 0 };
    el.textContent = '0';
    onView(el, () => gsap.to(o, {
      n: v, duration: 2, ease: 'power3.out',
      onUpdate: () => { el.textContent = Math.round(o.n).toLocaleString('en'); },
    }));
  });
  // odometer: each digit rolls to its value
  $$('[data-odo]').forEach((el) => {
    const val = el.dataset.odo!;
    if (env.reduce) return;
    el.innerHTML = [...val].map((c) => (/\d/.test(c)
      ? `<span class="odo-d" aria-hidden="true"><span class="odo-s">${'0123456789'.split('').map((d) => `<span>${d}</span>`).join('')}</span></span>`
      : `<span aria-hidden="true">${c}</span>`)).join('') + `<span class="sr">${val}</span>`;
    const cols = $$('.odo-s', el);
    const digits = [...val].filter((c) => /\d/.test(c)).map(Number);
    gsap.set(cols, { yPercent: 0 });
    onView(el, () => cols.forEach((c, i) => gsap.to(c, { yPercent: -10 * digits[i], duration: 1.6 + i * 0.15, ease: 'expo.out', delay: i * 0.06 })));
  });
}

// Photos drift inside their frames as the page scrolls.
export function parallax() {
  if (env.reduce) return;
  $$('.nums-ph, .sp-ph, .vhero-ph, .art-hero-ph, .feat-ph, .next-ph, .art-ph, .vol-ph, .stack-ph, .scard-ph, .hcard-ph, .acard-ph, .person-ph').forEach((ph) => {
    const img = ph.querySelector('.ph-img'); if (!img) return;
    const amt = ph.matches('.art-hero-ph, .feat-ph, .next-ph, .stack-ph') ? 10 : 6;
    gsap.fromTo(img, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: ph, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}
