// Generates every HTML page of the site from src/data.mjs.
// Run with `npm run gen` (also runs before dev and build).
// v2: the site is built as a chaptered report, after opportunity.waltonfamilyfoundation.org:
// giant serif title with photos layered in front of and behind it, pointer image trails,
// big survey numbers, cinematic scroll images, alternating "lefty-righty" rows,
// photos cut into soft shapes with a drawn outline, parallax bands and related-chapter cards.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { notes } from '../src/notes.mjs';
import { photoSets } from '../src/photo-map.mjs';
import { site, areas, animals, groups, stories, people, timeline, seasons, trails, tickets, faqs, months, survey, chapters, home } from '../src/data.mjs';
const noteHref = (l) => { const n = notes.find((x) => x.l === l); return n ? `notes/${n.slug}.html` : ''; };
const WILD_SUMMARY = ['grey-seal', 'pied-avocet', 'kittiwake', 'brown-hare', 'little-tern', 'eurasian-bittern'];

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const bySlug = (list, s) => list.find((x) => x.slug === s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const chap = (k) => chapters.find((c) => c.key === k);
const animalPh = (s) => { const a = bySlug(animals, s); return { l: a.name, c: a.c }; };
const homePh = (l) => home.about.concat(home.trail1, home.trail3, home.circles).find((p) => p.l === l);

/* ---------- small building blocks ---------- */

// Tinted placeholder that stands in for a photo until the real one arrives.
// The caption names the shot; it doubles as the key for the image list.
// When tools/make-photos.py has built a photo for the caption's slot, the placeholder carries it:
// AVIF + WebP at several widths, painted over a tint and a tiny blurred preview so nothing pops in.
const slotOf = (label) => label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const photoDir = join(root, 'public/photos');
const photos = existsSync(join(photoDir, 'photos.json')) ? JSON.parse(readFileSync(join(photoDir, 'photos.json'), 'utf8')) : {};
const slots = new Map(); // slot -> caption, written to PHOTOS.md so the photo list stays in step with the site
// 80 photos fill all the slots: src/photo-map.mjs says which photo each slot shows.
// texture name in main.css -> photo key in photo-map.mjs
const TEXTURES = [['ripple', 'texture-sand-ripples'], ['contour', 'texture-chalk-strata'], ['gingham', 'texture-picnic-cloth'], ['linen', 'texture-sailcloth']];
const photoOf = Object.fromEntries(photoSets.flatMap((p) => p.slots.map((s) => [s, p.key])));
// Screens sharper than 2x get the 2x file: nobody can see the difference at arm's length and the file is
// about half the size. `min-resolution` in `sizes` is read by the browser's preload scanner, so this also
// holds for first-screen photos, which start loading before any script runs.
function capSizes(sizes) {
  const terms = sizes.split(/,\s*(?![^()]*\))/);
  const hi = terms.map((t) => { const m = t.match(/^(\(.*\))\s+([^()\s]+)$/); const cond = m ? ` and ${m[1]}` : ''; return `(min-resolution: 2.5dppx)${cond} calc(${m ? m[2] : t} * 2 / 3)`; });
  return [...hi, ...terms].join(', ');
}
function photo(label, rawSizes) {
  const sizes = capSizes(rawSizes);
  const slot = slotOf(label); slots.set(slot, label);
  const m = photos[photoOf[slot] || slot]; if (!m) return null;
  const set = (ext) => m.widths.map((w) => `photos/${m.file}-${w}.${ext} ${w}w`).join(', ');
  const big = m.widths[m.widths.length - 1];
  return {
    style: `;--tint:${m.color};--blur:url(${m.blur})`,
    html: `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img class="ph-photo" src="photos/${m.file}-${m.widths[0]}.webp" srcset="${set('webp')}" sizes="${sizes}" width="${big}" height="${Math.round(big / m.ratio)}" alt="" loading="lazy" decoding="async"></picture>`,
  };
}
// sizes: lazy photos are re-measured before they load (src/photos.ts); first-screen ones use this as written
function ph(label, c, { r = '4/5', cls = '', tag = 'figure', inner = '', attrs = '', sizes = '(min-width: 1024px) 50vw, 100vw' } = {}) {
  const f = photo(label, sizes);
  return `<${tag} class="pic ${cls}${f ? ' has-photo' : ''}" style="--a:${c[0]};--b:${c[1]};--r:${r}${f ? f.style : ''}" ${attrs}><span class="ph-img" aria-hidden="true">${f ? f.html : ''}</span><span class="ph-cap">${esc(label)}</span>${inner}</${tag}>`;
}
const php = (p, o = {}) => ph(p.l, p.c, o);
// Icons are inlined as SVG (Phosphor regular paths) instead of loading the 147 KB Phosphor icon font.
const iconPaths = {};
const iconPath = (n) => (iconPaths[n] ??= readFileSync(join(root, 'node_modules/@phosphor-icons/core/assets/regular', `${n}.svg`), 'utf8').match(/<path d="([^"]+)"/)[1]);
const icon = (n, cls = '') => `<svg class="ph-i ph-${n} ${cls}" viewBox="0 0 256 256" aria-hidden="true" focusable="false"><path d="${iconPath(n)}"/></svg>`;
const btn = (href, label, { solid = false, ic = 'arrow-up-right', cls = '' } = {}) =>
  `<a class="btn mag ${solid ? 'btn--solid' : ''} ${cls}" href="${href}"><span class="btn-fill" aria-hidden="true"></span><span class="btn-t" data-roll="${esc(label)}">${esc(label)}</span>${ic ? icon(ic) : ''}</a>`;
const split = (txt, tag = 'h2', cls = 'h2', id = '', extra = '') => `<${tag} class="${cls}" ${id ? `id="${id}"` : ''} data-split ${extra}>${txt}</${tag}>`;
const ticketLabel = 'Book tickets';
// A strip of waves that repeats seamlessly: n whole waves across w, crest height a, sitting at y0. Filled to the bottom.
const wavePath = (w, h, n, a, y0) => {
  let d = `M0 ${h}L0 ${y0}`;
  const p = w / n;
  for (let i = 0; i < n; i++) { const x = i * p; d += `C${x + p * 0.25} ${y0 - a} ${x + p * 0.35} ${y0 - a} ${x + p * 0.5} ${y0 - a * 0.15}S${x + p * 0.8} ${y0 + a * 0.5} ${x + p} ${y0}`; }
  return d + `L${w} ${h}Z`;
};

// Soft shapes the photos are cut into (objectBoundingBox units). Each photo gets a drawn outline of the same shape.
const SHAPES = {
  arch: 'M0,1 V0.42 C0,0.19 0.22,0 0.5,0 C0.78,0 1,0.19 1,0.42 V1 Z',
  leaf: 'M0,1 V0.46 C0,0.2 0.2,0 0.46,0 H1 V0.54 C1,0.8 0.8,1 0.54,1 Z',
  pebble: 'M0.08,0.3 C0.14,0.06 0.45,0 0.7,0.04 C0.95,0.09 1,0.35 0.98,0.6 C0.95,0.88 0.7,1 0.45,0.98 C0.18,0.96 0,0.8 0.02,0.55 C0.03,0.45 0.05,0.38 0.08,0.3 Z',
  circle: 'M0.5,0 C0.78,0 1,0.22 1,0.5 C1,0.78 0.78,1 0.5,1 C0.22,1 0,0.78 0,0.5 C0,0.22 0.22,0 0.5,0 Z',
  seed: 'M0.5,0 C0.82,0.1 1,0.4 0.96,0.66 C0.92,0.9 0.7,1 0.5,1 C0.3,1 0.08,0.9 0.04,0.66 C0,0.4 0.18,0.1 0.5,0 Z',
};
const shapeOrder = ['arch', 'leaf', 'pebble', 'seed', 'circle'];
const shapeDefs = `<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>${Object.entries(SHAPES).map(([k, d]) => `<clipPath id="s-${k}" clipPathUnits="objectBoundingBox"><path d="${d}"/></clipPath>`).join('')}</defs></svg>`;
function shaped(p, shape = 'arch', { r = '4/5', cls = '', line = true, sizes } = {}) {
  return `<figure class="shp shp--${shape} ${cls}" style="--r:${r}" data-shape>
    <div class="shp-clip" style="clip-path:url(#s-${shape})">${php(p, { r: 'auto', tag: 'div', cls: 'shp-pic', ...(sizes && { sizes }) })}</div>
    ${line ? `<svg class="shp-line" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path d="${SHAPES[shape]}" pathLength="1" vector-effect="non-scaling-stroke"/></svg>` : ''}
    <figcaption class="sr">${esc(p.l)}</figcaption>
  </figure>`;
}
// Big number that counts up. Keeps the real figure in the HTML.
const num = (n, { pre = '', suf = '', cls = 'stat-n' } = {}) => `<span class="${cls}"><span class="sr">${pre}${n}${suf}</span><span aria-hidden="true">${pre}<span data-count="${n}">${Number(n).toLocaleString('en')}</span>${suf ? `<i>${suf}</i>` : ''}</span></span>`;
const shareBtn = (id) => `<button type="button" class="share" data-share="${id}">${icon('share-network')}<span data-roll="Share">Share</span></button>`;

/* ---------- layout ---------- */

function layout({ file, title, desc, page, body, depth = 0, active = '', chapterLabel = '' }) {
  const b = depth ? '../' : '';
  const cur = chap(active);
  // background texture photos (56-59), once built, replace the drawn textures: <html data-txp="ripple=photos/x.webp">; src/photos.ts adds the class and the variable once the photo is in
  const txp = TEXTURES.filter(([, key]) => photos[key]).map(([name, key]) => [name, `${b}photos/${photos[key].file}-${photos[key].widths.find((w) => w >= 1600) || photos[key].widths.at(-1)}.webp`]);
  const footPic = ph('The bay at dusk from the dunes', ['#3E5F64', '#16292E'], { tag: 'div', cls: 'fs-photo', r: '16/9', sizes: '100vw' });
  const html = `<!DOCTYPE html>
<html lang="en"${txp.length ? ` data-txp="${txp.map(([n, u]) => `${n}=${u}`).join(' ')}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="claude:search" content="A multi-page website for Saintebrume, a fictional national park of chalk cliffs, dunes, salt marsh and seal banks on the north coast of France, built as a chaptered scroll report: a giant serif title with photos layered in front of and behind it, pointer image trails, big survey figures, cinematic scroll images, alternating photo and figure rows, guided outings and tickets. Tinted placeholders stand where photos will go.">
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#F2F3EF" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0B191D" media="(prefers-color-scheme: dark)">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='16' fill='%230F2328'/%3E%3Cpath d='M5 20c4-1 7 1 11 0s8-3 11-1v4a13 13 0 0 1-22 0z' fill='%234C7A7C'/%3E%3Cpath d='M8 19 11 8h5l1 11z' fill='%23EDEFEA'/%3E%3Ccircle cx='23' cy='11' r='3' fill='%23D9466F'/%3E%3C/svg%3E">
<script>
  (function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('sb-theme');if(t)d.dataset.theme=t}catch(e){}
  setTimeout(function(){if(!d.classList.contains('ready'))d.classList.add('ready','failsafe')},4000)})();
</script>
<link rel="preload" as="font" type="font/woff2" crossorigin href="/node_modules/@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2">
<link rel="preload" as="font" type="font/woff2" crossorigin href="/node_modules/@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2">
<script type="module" src="/src/main.ts"></script>
</head>
<body data-page="${page}">
<a class="skip" href="#main">Skip to content</a>
${shapeDefs}
<div class="veil" id="veil" aria-hidden="true"><div class="veil-in"><span class="veil-t" id="veilT">${esc(site.name)}</span><span class="veil-bar"><i id="veilBar"></i></span></div></div>

<header class="nav" id="nav">
  <a class="brand" href="${b}index.html" aria-label="${esc(site.full)}, home">
    <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" class="b-1"/><path class="b-2" d="M5 20c4-1 7 1 11 0s8-3 11-1v4a13 13 0 0 1-22 0z"/><path class="b-3" d="M8 19 11 8h5l1 11z"/><circle class="b-4" cx="23" cy="11" r="3"/></svg>
    <span>${esc(site.name)}<small>National Park</small></span>
  </a>
  <p class="nav-here">${cur ? `<span>${cur.n}</span> ${esc(chapterLabel || cur.short)}` : ''}</p>
  <div class="nav-r">
    <button class="icon-btn mag" id="soundBtn" type="button" aria-pressed="false" aria-label="Play the sound of the bay">${icon('speaker-slash', 'i-off')}${icon('speaker-high', 'i-on')}</button>
    <button class="icon-btn mag" id="themeBtn" type="button" aria-label="Switch theme">${icon('moon', 'i-moon')}${icon('sun', 'i-sun')}</button>
    ${btn(b + 'visit.html#tickets', ticketLabel, { solid: true, ic: 'ticket', cls: 'nav-cta' })}
    <button class="menu-btn mag" id="menuBtn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Open chapters"><span class="menu-l" data-roll="Chapters">Chapters</span><span class="menu-i" aria-hidden="true"><i></i><i></i></span></button>
  </div>
  <i class="nav-prog" id="navProg" aria-hidden="true"></i>
</header>

<div class="menu" id="menu" aria-hidden="true" role="dialog" aria-label="Chapters">
  <div class="menu-in">
    <nav aria-label="Chapters"><ol class="menu-list">${chapters.map((c) => `<li><a href="${b}${c.href}" ${c.key === active ? 'aria-current="page"' : ''} data-prev-a="${c.c[0]}" data-prev-b="${c.c[1]}"><span class="menu-n">${c.n}</span><span class="menu-t">${esc(c.title)}</span><span class="menu-s">${esc(c.short)}</span></a></li>`).join('')}</ol></nav>
    <div class="menu-side">
      ${ph('Chapter photo', chapters[0].c, { r: '4/5', cls: 'menu-ph', tag: 'div' })}
      <p>${esc(site.address.join(', '))}<br>${esc(site.phone)}</p>
    </div>
  </div>
</div>

<main id="main" tabindex="-1">
${body}
</main>

<footer class="foot" id="foot" data-nav="dark" data-foot>
 <div class="foot-in">
 <div class="foot-scene">
  <div class="foot-stage${footPic.includes('has-photo') ? ' has-photo' : ''}" aria-hidden="true">
    <div class="fs-move">
      <div class="fs-sky"><i class="fs-sun"></i></div>
      <svg class="fs-land" viewBox="0 380 1600 168" preserveAspectRatio="none"><path class="fs-cliff" d="M0 548 L0 418 C60 412 120 404 190 400 C250 397 300 402 330 410 L338 436 L352 452 L356 490 L372 512 L386 548 Z"/><path class="fs-cliff-top" d="M0 418 C60 412 120 404 190 400 C250 397 300 402 330 410 L332 416 C300 409 250 404 190 407 C120 411 60 419 0 425 Z"/><path class="fs-dune" d="M470 548 C540 536 600 528 680 526 C730 525 760 520 800 518 C880 516 940 530 1010 532 C1100 534 1180 524 1260 528 C1350 532 1440 538 1600 536 L1600 548 Z"/><path class="fs-house" d="M728 524 l0 -15 l11 -9 l11 9 l0 15 Z"/></svg>
      ${footPic}
      <svg class="fs-wave fs-wave--back" viewBox="0 0 2400 60" preserveAspectRatio="none"><path d="${wavePath(2400, 60, 8, 10, 28)}"/></svg>
      <div class="fs-glint">${Array.from({ length: 9 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>
      <div class="fs-birds">${[0, 1, 2, 3].map((i) => `<span class="fs-bird" style="--i:${i}"><svg viewBox="0 0 24 10"><path d="M0 7 Q6 0 12 7 Q18 0 24 7"/></svg></span>`).join('')}</div>
    </div>
  </div>
  <div class="foot-words" aria-hidden="true">
    <p class="fw fw-sainte">${[...'Sainte'].map((c) => `<span class="fl">${c}</span>`).join('')}<span class="fw-np"><b>National Park</b><br>on the Opal Coast</span></p>
    <p class="fw fw-brume">${[...'brume'].map((c) => `<span class="fl">${c}</span>`).join('')}</p>
  </div>
  <div class="fs-mist" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="fs-water" aria-hidden="true">
    <svg class="fs-wave fs-wave--front" viewBox="0 0 2400 60" preserveAspectRatio="none"><path d="${wavePath(2400, 60, 6, 14, 30)}"/></svg>
    <p class="fw fw-brume fw-reflect">brume</p>
  </div>
  <svg class="fs-defs" width="0" height="0" aria-hidden="true"><filter id="fsRipple" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.09" numOctaves="2" seed="3"><animate attributeName="seed" values="1;2;3;4;5;6;7;8" dur="2.4s" repeatCount="indefinite" calcMode="discrete"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="14"/></filter></svg>
  <div class="foot-pins" aria-hidden="true"><div class="fp-cover">
    <div class="foot-pin foot-pin--cap"><i></i><p><b>Cap Blanc-Corbeau</b><span>${esc(site.coords)}</span></p></div>
    <div class="foot-pin foot-pin--house"><i></i><p><b>${esc(site.address[0])}</b>${site.address.slice(1).map((l) => `<span>${esc(l)}</span>`).join('')}<span>Open every day, free to walk.</span></p></div>
  </div></div>
 </div>
  <h2 class="sr-only">${esc(site.full)}</h2>
  <nav class="foot-chap" aria-label="Chapters"><h3>Chapters</h3>${chapters.map((c) => `<a href="${b}${c.href}" class="foot-a"><span>${c.n}</span> <span data-roll="${esc(c.short)}">${esc(c.short)}</span></a>`).join('')}</nav>
  <div class="foot-base">
    <div class="foot-contact"><p class="foot-addr">${site.address.map(esc).join('<br>')}</p><p><a href="mailto:${esc(site.email)}">${esc(site.email)}</a><br>${esc(site.phone)}</p>${btn(b + 'visit.html#tickets', ticketLabel, { solid: true, ic: 'ticket', cls: 'btn--light' })}</div>
    <div class="foot-fine"><span>© 2026 ${esc(site.full)}. Saintebrume is a fictional park: all places, people and figures are invented.</span><a href="#top" class="foot-up">Back to the top</a></div>
  </div>
 </div>
</footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<div class="cursor-tag" id="cursorTag" aria-hidden="true"><span></span></div>
</body>
</html>
`;
  const out = join(root, file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, firstScreen(rich(html), b));
}

// Photo paths are written from the site root; sub-pages get their "../" prefix here. Photos in the
// first section are on screen at load, so they load at once (the first one at high priority); the rest
// stay lazy and src/photos.ts fetches them ahead of the scroll.
function firstScreen(html, b) {
  html = html.replace(/(src|srcset)="(photos\/[^"]+)"/g, (_m, a, v) => `${a}="${v.split(', ').map((x) => b + x).join(', ')}"`);
  const i = html.indexOf('id="top"'); if (i < 0) return hold(html, b);
  const j = html.indexOf('</section>', i);
  let n = 0;
  const top = html.slice(i, j).replace(/ loading="lazy"/g, () => (n++ ? ' loading="eager"' : ' loading="eager" fetchpriority="high"'))
    // the hero's later background slides are not on screen yet: they must not share the link with the first one
    .replace(/<div class="hb ">[\s\S]*?<\/picture>/g, (m) => m.replace(/ loading="eager"( fetchpriority="high")?/, ' loading="lazy"'));
  // the first photo is the biggest paint of the page: ask for it in <head>, before the body is even parsed
  const src = top.match(/<source type="image\/avif" srcset="([^"]+)" sizes="([^"]+)"/);
  let head = html.slice(0, i);
  if (src) head = head.replace('<script type="module"', `<link rel="preload" as="image" type="image/avif" fetchpriority="high" imagesrcset="${src[1]}" imagesizes="${src[2]}">\n<script type="module"`);
  return hold(head + top + html.slice(j), b);
}

// Every photo that is not on the first screen is written without src/srcset (kept in data-hold-srcset), so the
// browser's preload scanner cannot start it with the wrong file or while the first screen is still arriving.
// src/photos.ts measures its frame, then restores the sources as the photo comes near (see unhold).
function hold(html, b) {
  html = html.replace('<html lang="en"', `<html lang="en" data-root="${b || './'}"`);
  return html.replace(/<picture>(?:(?!<\/picture>)[\s\S])*?<\/picture>/g, (pic) => (pic.includes(' loading="lazy"')
    ? pic.replace(/ srcset="/g, ' data-hold-srcset="').replace(/ src="[^"]*"/, '')
    : pic));
}

/* ---------- report blocks (shared by every chapter) ---------- */

// Chapter title block: number, serif title with one bold word, report line, then a wide photo that opens up on scroll.
function chapterHead({ n, title, sub = survey.line, p, meta = '', id = 'top' }) {
  return `<section class="chead" id="${id}" data-chapter="${esc(title.replace(/<[^>]+>/g, ''))}">
  <div class="wrap chead-in">
    <p class="chead-n" data-r="up"><span>${n}</span>${meta ? `<span>${meta}</span>` : ''}</p>
    ${split(title, 'h1', 'h1 chead-t', '', 'data-kin="240"')}
    <p class="chead-sub" data-r="up">${esc(sub)}</p>
  </div>
  <div class="chead-ph" data-open>${php(p, { r: 'auto', tag: 'div', sizes: '100vw' })}</div>
</section>`;
}

// Bold the first sentence of a paragraph that carries no emphasis markers of its own, so a big paragraph always
// has a heavy and a light weight in it.
const autoBold = (t) => (/==|\*\*|\^\^/.test(t) ? t : t.replace(/^(.+?[.!?])(\s|$)/, '**$1**$2'));

// Intro paragraphs come in three layouts: split (heading left, text right), wide (one big bold paragraph across the
// whole screen, the rest small underneath) and edge (small text against one edge, photos floating beside it).
function intro(h, ps, { id = '', label = '', variant = 'split', side = 'l', imgs = [] } = {}) {
  if (variant === 'wide') return wide(h, ps, { id, label });
  if (variant === 'edge') return edge(h, ps, { id, label, side, imgs });
  return `<section class="sec intro" ${id ? `id="${id}"` : ''} data-chapter="${esc(label || h.replace(/<[^>]+>/g, ''))}">
  <div class="wrap intro-in">
    ${split(h, 'h2', 'h2 intro-h')}
    <div class="intro-p">${ps.map((t) => `<p data-r="up">${t}</p>`).join('')}</div>
  </div>
</section>`;
}

// Wide: the first paragraph is set huge and bold edge to edge and fills in word by word as you read; any others
// sit small in two columns underneath. The heading drops to a small line above it.
function wide(h, ps, { id = '', label = '' } = {}) {
  const [first, ...rest] = ps;
  return `<section class="sec pw" ${id ? `id="${id}"` : ''} data-chapter="${esc(label || h.replace(/<[^>]+>/g, ''))}">
  <div class="pw-in">
    ${split(h, 'h2', 'pw-h')}
    <p class="pw-p" data-3d="big">${autoBold(first)}</p>
    ${rest.length ? `<div class="pw-rest">${rest.map((t) => `<p data-3d>${t}</p>`).join('')}</div>` : ''}
  </div>
</section>`;
}

// Edge: a narrow column of small text against the left or right edge of the screen, and three photos floating in the
// space beside it. Each photo sits at its own depth (data-fly = how far it travels against the page, in % of the
// screen height; the sign says whether it lags or runs ahead), set by src/parallax.ts.
// x, y: % of the floating area from the far edge and from the top; w: width in vw.
const EDGE_SETS = [
  [{ x: 34, y: 2, w: 19, r: '4/5', s: 'arch', f: 10 }, { x: 68, y: 26, w: 13, r: '1/1', s: 'circle', f: -16 }, { x: 50, y: 62, w: 24, r: '3/2', s: 'rect', f: 6 }],
  [{ x: 38, y: 16, w: 15, r: '3/4', s: 'leaf', f: -16 }, { x: 60, y: 0, w: 24, r: '3/2', s: 'rect', f: 8 }, { x: 74, y: 56, w: 15, r: '4/5', s: 'pebble', f: -22 }],
  [{ x: 36, y: 30, w: 24, r: '16/10', s: 'rect', f: -6 }, { x: 70, y: 4, w: 14, r: '4/5', s: 'seed', f: 16 }, { x: 56, y: 64, w: 14, r: '1/1', s: 'circle', f: -18 }],
];
let edgeN = 0;
function edge(h, ps, { id = '', label = '', side = 'l', imgs = [] } = {}) {
  const set = EDGE_SETS[edgeN++ % EDGE_SETS.length];
  // only photos that exist: a label without a photo in src/photo-map.mjs would show a tinted placeholder
  const real = imgs.filter((p) => photoOf[slotOf(p.l)]);
  const pool = real.length ? real : imgs;
  const flies = set.map((o, k) => {
    const p = pool[k % pool.length]; if (!p) return '';
    const sizes = '(min-width: 768px) 24vw, 66vw';
    const pic = o.s === 'rect' ? php(p, { r: o.r, tag: 'figure', attrs: 'data-r="clip-up"', sizes }) : shaped(p, o.s, { r: o.r, sizes });
    return `<div class="pe-f" style="--x:${o.x};--y:${o.y};--w:${o.w}" data-fly="${o.f}">${pic}</div>`;
  }).join('');
  return `<section class="sec pe pe--${side}" ${id ? `id="${id}"` : ''} data-chapter="${esc(label || h.replace(/<[^>]+>/g, '') || 'The story')}">
  <div class="pe-in">
    <div class="pe-t">
      ${h ? split(h, 'h2', 'pe-h') : ''}
      ${ps.map((t) => `<p data-3d>${t}</p>`).join('')}
    </div>
    <div class="pe-fly">${flies}</div>
  </div>
</section>`;
}

// Alternating rows: shaped photo on one side, a figure or heading and text on the other.
function lefty(rows, { head = '', id = '', label = '' } = {}) {
  return `<section class="sec lefty" ${id ? `id="${id}"` : ''} data-chapter="${esc(label || head.replace(/<[^>]+>/g, '') || 'In detail')}">
  <div class="wrap">
    ${head ? `<div class="sec-head">${split(head, 'h2', 'h2')}</div>` : ''}
    ${rows.map((r, i) => `<article class="lr ${i % 2 ? 'lr--r' : ''}">
      <div class="lr-media" data-r="${i % 2 ? 'from-r' : 'from-l'}">${shaped(r.p, r.shape || shapeOrder[i % shapeOrder.length], { r: r.r || '4/5' })}</div>
      <div class="lr-copy">
        ${r.n != null ? `<p class="lr-num" data-r="up">${num(r.n, { pre: r.pre, suf: r.suf })}</p>` : ''}
        ${r.k ? `<p class="kicker" data-r="up">${esc(r.k)}</p>` : ''}
        ${r.h ? `<h3 class="h3" data-r="up">${r.h}</h3>` : ''}
        <p class="lr-p" data-r="up">${r.t}</p>
        ${r.href ? `<div data-r="up">${btn(r.href, r.cta || 'Read more')}</div>` : ''}
      </div>
    </article>`).join('')}
  </div>
</section>`;
}

// Sticky photo on one side that changes as the text steps scroll past on the other.
function imgScroll(steps, { head = 'Take a <em>closer</em> look', label = 'A closer look' } = {}) {
  return `<section class="sec iscroll" data-chapter="${esc(label)}" data-nav="dark">
  <div class="iscroll-media" aria-hidden="true">${steps.map((s, i) => `<div class="iscroll-ph ${i === 0 ? 'is-on' : ''}" data-step="${i}">${php(s.p, { r: 'auto', tag: 'div' })}</div>`).join('')}<div class="iscroll-scrim"></div></div>
  <div class="iscroll-steps">
    <div class="iscroll-step iscroll-step--head">${split(head, 'h2', 'h2 h2--light')}</div>
    ${steps.map((s, i) => `<div class="iscroll-step" data-step="${i}"><div class="iscroll-card">${s.n != null ? num(s.n, { pre: s.pre, suf: s.suf }) : ''}${s.h ? `<h3 class="h3">${s.h}</h3>` : ''}<p>${s.t}</p>${s.href ? `<a class="iscroll-go" href="${s.href}">Open the photo story ${icon('arrow-right')}</a>` : ''}</div></div>`).join('')}
  </div>
</section>`;
}

// One big figure sitting over a shaped photo, outline drawn as it arrives.
function dataPoint({ p, n, pre = '', suf = '', t, shape = 'seed', lead = '' }) {
  return `<section class="sec dpoint" data-chapter="${esc(lead || 'By the numbers')}">
  <div class="wrap dpoint-in">
    ${lead ? `<p class="dpoint-lead" data-r="up">${lead}</p>` : ''}
    <div class="dpoint-media">${shaped(p, shape, { r: '1/1' })}</div>
    <div class="dpoint-copy">${num(n, { pre, suf, cls: 'stat-n stat-n--xl' })}<p data-r="up">${t}</p></div>
  </div>
</section>`;
}

// Emphasis markers in copy: ==both== bold + accent, **bold**, ^^accent^^. Stripped inside tags, <title> and scripts.
const MARK = /==|\*\*|\^\^/g;
function rich(html) {
  return html.split(/(<script[\s\S]*?<\/script>|<title>[\s\S]*?<\/title>|<[^>]+>)/).map((part, i) => {
    if (i % 2) return part.replace(MARK, '');
    return part
      .replace(/==(.+?)==/g, '<strong class="hl">$1</strong>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\^\^(.+?)\^\^/g, '<span class="hl">$1</span>')
      .replace(MARK, '');
  }).join('');
}

// Text marquee: big words with photo pills between them; words thicken and take the accent colour near the pointer.
const MQ_POOL = [...home.trail1, ...home.trail3, ...home.about, ...home.circles];
function tmq(words, { dir = 1, label = '', off = 0, cls = '' } = {}) {
  const ph = (k) => MQ_POOL[(off + k * 3) % MQ_POOL.length];
  const group = words.map((w, k) => `<span class="tmq-t">${w.split(' ').map((x) => `<span class="tw">${esc(x)}</span>`).join(' ')}</span><div class="tpill">${php(ph(k), { r: 'auto', tag: 'div' })}</div>`).join('');
  return `<section class="tmq ${cls}" aria-label="${esc(label || words.join(', '))}"><div class="tmq-track" data-marquee data-dir="${dir}" data-tmq aria-hidden="true">${[0, 1, 2, 3].map(() => `<div class="tmq-g">${group}</div>`).join('')}</div></section>`;
}

const bigHead = (h, label = '') => `<section class="sec bighead" data-chapter="${esc(label || h.replace(/<[^>]+>/g, '').slice(0, 40))}"><div class="wrap"><h2 class="h2 h2--big" data-light>${h}</h2></div></section>`;

function quote({ q, by, role }) {
  return `<section class="sec quote" data-chapter="In their words">
  <div class="wrap quote-in">
    <span class="quote-mark" aria-hidden="true">“</span>
    <blockquote><p class="quote-t" data-light>${esc(q)}</p><footer data-r="up"><b>${esc(by)}</b><span>${esc(role)}</span></footer></blockquote>
  </div>
</section>`;
}

// Full-bleed row of photos moving at different speeds.
function band(items, b = '') {
  return `<section class="band" data-chapter="Along the shore" aria-label="Photographs">
  <div class="band-row">${items.slice(0, 5).map((p, i) => (noteHref(p.l) ? `<a class="band-i" href="${b}${noteHref(p.l)}" aria-label="${esc(p.l)}" data-speed="${[-14, 10, -6, 16, -10][i]}">${php(p, { r: ['3/4', '4/5', '1/1', '3/4', '4/5'][i] })}</a>` : `<div class="band-i" data-speed="${[-14, 10, -6, 16, -10][i]}">${php(p, { r: ['3/4', '4/5', '1/1', '3/4', '4/5'][i] })}</div>`)).join('')}</div>
</section>`;
}

// Four photos scattered around a short paragraph, each drifting at its own speed.
function scatter(items, text, label = 'Out in the park') {
  return `<section class="sec scatter" data-chapter="${esc(label)}">
  <div class="scatter-in">
    ${items.slice(0, 4).map((p, i) => `<div class="sc-i sc-${i}" data-speed="${[-18, 12, -8, 20][i]}">${php(p, { r: ['4/5', '1/1', '3/4', '4/5'][i] })}</div>`).join('')}
    <p class="scatter-t" data-r="up">${text}</p>
  </div>
</section>`;
}

function closing(h, b, { more = '', moreLabel = 'Learn more', mq = null } = {}) {
  return `${mq ? tmq(mq.w, mq) : ''}<section class="sec closing" data-chapter="What comes next">
  <div class="wrap closing-in">
    ${split(h, 'h2', 'h2 h2--big')}
    <div class="closing-b" data-r="up">${more ? btn(more, moreLabel) : ''}${btn(b + 'visit.html#tickets', ticketLabel, { solid: true, ic: 'ticket' })}</div>
  </div>
</section>`;
}

// "Explore related content": the next three chapters as photo cards.
function related(b, key, list = null) {
  const i = chapters.findIndex((c) => c.key === key);
  const cards = list || [1, 2, 3].map((k) => chapters[(i + k) % chapters.length]).map((c) => ({ href: b + c.href, n: c.n, t: c.title, s: c.short, c: c.c }));
  return `<section class="sec related" data-chapter="Explore related content">
  <div class="wrap">
    <div class="related-head">${split('Explore related <em>content</em>', 'h2', 'h2')}<p data-r="up">Keep reading, or come and see it for yourself.</p></div>
    <div class="related-grid" data-dim>${cards.map((c) => `<a class="rcard tilt" href="${c.href}" data-r="up">
      <div class="rcard-ph">${ph(c.t, c.c, { r: '4/3', tag: 'div' })}</div>
      <p class="rcard-n">${c.n}${c.s ? ` <span>${esc(c.s)}</span>` : ''}</p>
      <h3 class="rcard-t">${esc(c.t)}</h3>
      <span class="rcard-go">${icon('arrow-right')}</span>
    </a>`).join('')}</div>
  </div>
</section>`;
}

function statRow(facts) {
  return `<div class="srow">${facts.map(([n, l]) => {
    const m = String(n).match(/^([^\d]*)([\d,.]+)(.*)$/);
    const val = m ? +m[2].replace(/,/g, '') : null;
    return `<div class="srow-i" data-r="up"><p class="srow-n">${m && Number.isInteger(val) && !/^\d{4}$/.test(m[2]) ? num(val, { pre: m[1], suf: m[3], cls: 'srow-v' }) : `<span class="srow-v">${esc(n)}</span>`}</p><p class="srow-l">${esc(l)}</p></div>`;
  }).join('')}</div>`;
}

// Images that trail the pointer across a statement. Phones get a slow automatic trail.
function trailSection({ h, ps = [], imgs, round = false, id = '', label = '', cls = '' }) {
  return `<section class="sec trail ${round ? 'trail--round' : ''} ${cls}" ${id ? `id="${id}"` : ''} data-trail data-chapter="${esc(label || h.replace(/<[^>]+>/g, ''))}">
  <div class="trail-imgs" aria-hidden="true">${imgs.map((p) => php(p, { r: round ? '1/1' : '4/5', tag: 'div', cls: 'trail-i' })).join('')}</div>
  <div class="wrap trail-in">
    ${split(h, 'h2', 'h2 h2--big')}
    ${ps.map((t) => `<p class="trail-p" data-r="up">${t}</p>`).join('')}
  </div>
</section>`;
}

// Archive gallery: each photo gets its own size, shape and height so the strip reads as a loose pile, not a row.
const AB = [
  { r: '4/5', s: 'arch' }, { r: '1/1', s: 'circle' }, { r: '3/2', s: 'rect' }, { r: '3/4', s: 'pebble' }, { r: '1/1', s: 'rect' },
  { r: '4/5', s: 'leaf' }, { r: '2/3', s: 'arch' }, { r: '16/10', s: 'rect' }, { r: '1/1', s: 'pebble' }, { r: '3/4', s: 'leaf' },
];

/* ---------- home: the overview chapter ---------- */

function homePage() {
  const b = '';
  const words = ['Where', 'the', '<em>wild</em>', 'coast', 'comes', 'back'];
  const front = home.heroFront.map((p, i) => `<div class="hf hf-${i}"><div class="hf-d" data-depth="${[0.05, 0.08, 0.04, 0.09, 0.06, 0.1, 0.05][i]}">${shaped(p, ['circle', 'arch', 'pebble', 'circle', 'leaf', 'seed', 'circle'][i], { r: ['1/1', '3/4', '4/5', '1/1', '4/5', '3/4', '1/1'][i], line: false, sizes: '250px' })}</div></div>`).join('');
  const body = `
<section class="hero" id="top" data-chapter="Where the wild coast comes back" data-nav="dark">
  <div class="hero-bg" aria-hidden="true">${home.heroBack.map((p, i) => `<div class="hb ${i === 0 ? 'is-on' : ''}">${php(p, { r: 'auto', tag: 'div', sizes: '100vw' })}</div>`).join('')}<div class="hero-scrim"></div></div>
  <div class="hero-stage">
    <h1 class="hero-t" data-kin="300" aria-label="Where the wild coast comes back">${words.map((w, i) => `<span class="hw hw-${i}" aria-hidden="true"><span class="hw-in">${w}</span></span>`).join(' ')}</h1>
    <div class="hero-front" aria-hidden="true">${front}</div>
  </div>
  <div class="hero-foot wrap">
    <p class="hero-sub">${esc(survey.line)}. What ${survey.n} residents and visitors told us about the coast in ${survey.year}.</p>
    <a class="hero-down" href="#s1" aria-label="Start reading">${icon('arrow-down')}</a>
  </div>
</section>

${trailSection({ id: 's1', h: 'A wild coast lets people <em>stay</em>', label: 'A wild coast lets people stay', imgs: home.trail1, ps: ['Saintebrume protects 9,400 hectares of chalk cliff, dune, salt marsh, wet meadow and bay on the Opal Coast. Since 1983 the park has worked on one idea: ==when the shore is given room, it looks after the villages behind it.==', '**Four villages and 11,000 people** live inside its edge. This report asks them, and the people who visit, what the coast gives back.'] })}

${trailSection({ h: 'What does a wild coast <em>give</em> back?', label: 'What does a wild coast give back?', imgs: home.circles, round: true, cls: 'trail--q', ps: [`In spring ${survey.year} the ${esc(survey.by)} surveyed ${survey.n} residents and visitors on the park and what it means to them. **Their answers shaped every chapter of this site.**`] })}

<section class="sec stats" data-chapter="Opportunity on the shore">
  <div class="wrap">
    <div class="sec-head">${split('People feel the coast <em>holds</em> them', 'h2', 'h2')}<p class="lead" data-r="up">Three findings from the ${survey.year} survey.</p></div>
    <ol class="stat-list">${home.stats.map((s) => `<li class="stat" id="stat-${s.id}">
      <p class="stat-big">${num(s.n, { pre: s.pre || '', suf: s.suf })}</p>
      <p class="stat-t" data-r="up">${s.t}</p>
      ${shareBtn('stat-' + s.id)}
      <i class="stat-rule" aria-hidden="true"></i>
    </li>`).join('')}</ol>
  </div>
</section>

${tmq(['Chalk cliff', 'Dune', 'Salt marsh', 'Wet meadow', 'Bay'], { label: 'Five landscapes: chalk cliff, dune, salt marsh, wet meadow, bay', off: 0 })}
<section class="cine" data-chapter="A closer look" data-nav="dark">
  <div class="cine-pin">
    <div class="cine-frame">${home.cine.map((p, i) => `<div class="cine-ph cine-ph-${i}">${php(p, { r: 'auto', tag: 'div' })}</div>`).join('')}<div class="cine-scrim"></div></div>
    <div class="cine-copy cine-copy-0"><p class="h2 h2--light">Most people who live here <em>walk</em> it every week.</p></div>
    <div class="cine-copy cine-copy-1"><p class="h2 h2--light">And they notice when it <em>changes</em>.</p></div>
  </div>
</section>

<section class="sec side" data-chapter="Hopeful about the bay">
  <div class="wrap">
    <div class="sec-head">${split('People remain <em>hopeful</em> about the bay', 'h2', 'h2')}</div>
    <div class="side-grid">${home.side.map((s, i) => `<article class="side-i">
      ${shaped(s.ph, i ? 'leaf' : 'arch', { r: '4/5' })}
      <p class="side-n">${num(s.n, { suf: s.suf })}</p><p data-r="up">${s.t}</p>
    </article>`).join('')}</div>
  </div>
</section>

${edge('Read the shore like a <em>local</em>', ['The park is walked, not driven. Waymarked paths follow the old customs track along the cliff, the boardwalk over the dunes and the dyke across the marsh, and every one of them is free.', 'Wardens pin the tide times to each car park at dawn. **Ask them where the seals are hauled out this week**, and they will tell you which hide has the best light.', 'Come at low water for the bay and at high water for the marsh. ==Nothing here is ever the same twice in one day.=='], { label: 'Read the shore like a local', side: 'l', imgs: ['Footprints on the flats', 'Fog on the cap', 'Waymark post with a thrift flower'].map(homePh) })}

<section class="sec shapes trail" data-trail data-chapter="What helps a coast recover?">
  <div class="trail-imgs" aria-hidden="true">${home.trail3.map((p) => php(p, { r: '4/5', tag: 'div', cls: 'trail-i' })).join('')}</div>
  <div class="wrap">
    <div class="sec-head">${split('What helps a coast <em>recover</em>?', 'h2', 'h2 h2--big')}</div>
    <div class="shapes-grid">${home.shapes.map((s) => `<article class="shape-i" data-r="up"><h3 class="h3">${esc(s.t)}</h3><p class="shape-n">${esc(s.n)}</p><p>${esc(s.p)}</p></article>`).join('')}</div>
    <p class="shapes-p pw-p" data-3d="big">The park’s approach is simple to say and slow to do. ==Give the shore room,== keep people close without letting them trample it, and **let the families who know the bay set the rules with us.**</p>
  </div>
</section>

${home.programs.map((g, gi) => `<section class="sec prog" id="${g.key}" data-chapter="${esc(g.title.replace(/<[^>]+>/g, ''))}">
  <div class="wrap">
    <div class="prog-head"><p class="prog-n" data-r="up">${chap(g.key).n}</p>${split(g.title, 'h2', 'h2 h2--big')}<p class="lead" data-r="up">${esc(g.lead)}</p></div>
    <div class="dp-grid">${g.points.map((d, i) => `<article class="dp">
      ${shaped(d.ph, [['arch', 'circle', 'leaf'], ['circle', 'seed', 'arch'], ['leaf', 'arch', 'circle']][gi][i], { r: i === 1 ? '1/1' : '4/5' })}
      <p class="dp-n">${num(d.n, { suf: d.suf })}</p><p class="dp-t" data-r="up">${esc(d.t)}</p>
    </article>`).join('')}</div>
    <div class="prog-pillars">
      <h3 class="h3" data-r="up">How the park works</h3>
      <div class="acc">${g.pillars.map(([t, p], i) => `<div class="acc-i ${i === 0 ? 'is-open' : ''}"><button type="button" class="acc-b" aria-expanded="${i === 0}"><span class="acc-n">${String(i + 1).padStart(2, '0')}</span><span class="acc-t">${esc(t)}</span><span class="acc-x" aria-hidden="true"></span></button><div class="acc-p"><div><p>${esc(p)}</p></div></div></div>`).join('')}</div>
    </div>
    <div class="summary" data-dim>${g.summary.map((p, i) => `<a class="sum-i sum-${i}" href="${g.key === 'wildlife' ? `wildlife/${WILD_SUMMARY[i]}.html` : noteHref(p.l)}" aria-label="${esc(p.l)}" data-speed="${[-8, 6, -12, 10, -4, 8][i]}">${php(p, { r: ['3/4', '4/5', '1/1', '4/5', '3/4', '1/1'][i] })}</a>`).join('')}</div>
    <div class="prog-more" data-r="up">${btn(g.href, 'Learn more')}</div>
  </div>
</section>`).join('')}

<div class="deep-zone" data-deep>
<section class="sec meet" data-chapter="Meeting the tide">
  <div class="wrap meet-in">
    ${split('Meeting the <em>tide</em>', 'h2', 'h2 h2--big')}
    <p class="lead" data-r="up">The sea will keep rising and the cliff will keep falling. ==A coast that is allowed to move is the cheapest and surest defence the villages have==, and the park exists to keep that choice open for the next forty years.</p>
    <div data-r="up">${btn('about.html', 'About us')}</div>
  </div>
</section>
${quote(home.quote)}
${tmq(['Give the shore room', 'Keep people close', 'Let the tide decide'], { dir: -1, off: 5, cls: 'tmq--sm' })}
<section class="about-band" aria-label="From the park archive"><div class="about-track" data-marquee>${[...home.about, ...home.about].map((p, i) => { const k = i % home.about.length; return `<a class="ab-i ab-${k}" href="${noteHref(p.l)}" data-tilt-box ${i >= home.about.length ? 'aria-hidden="true" tabindex="-1"' : `aria-label="${esc(p.l)}"`}>${php(p, { r: AB[k].r, cls: `tilt ab-card ab--${AB[k].s}`, tag: 'div' })}</a>`; }).join('')}</div></section>
</div>
${closing('Come and see it at <em>low tide</em>', b, { more: 'areas.html', moreLabel: 'Read the chapters' })}
${related(b, 'home')}`;
  layout({ file: 'index.html', title: `${site.full} | Where the wild coast comes back`, desc: 'Saintebrume National Park protects chalk cliffs, dunes, salt marsh and seal banks on the Opal Coast. A report on what the wild coast gives back.', page: 'home', body, active: 'home', chapterLabel: 'The park' });
}

/* ---------- areas ---------- */

function areasIndex() {
  const b = '';
  const c = chap('areas');
  const body = `
${chapterHead({ n: c.n, title: 'Five landscapes, one <em>moving</em> shore', p: { l: 'The coast from the cap to the bay, aerial', c: c.c } })}
${intro('The shore is one <em>system</em>', ['Chalk falls from the cliff and the sea grinds it into sand. **The west wind piles the sand into dunes,** the dunes shelter the meadows, and ==the marsh slows every tide== before it reaches the villages.', '**Each landscape needs the others.** That is why the park manages all five together, and why it lets them move.'], { label: 'The shore is one system', variant: 'wide' })}
${lefty(areas.map((a, i) => ({ p: { l: a.gallery[0], c: a.c }, k: `${String(i + 1).padStart(2, '0')}  ${a.kind}`, h: esc(a.name), t: esc(a.tagline), href: `areas/${a.slug}.html`, cta: `Explore ${a.name.split(' ')[0] === 'Baie' ? 'the bay' : a.name}` })), { head: 'Choose a <em>landscape</em>', label: 'Choose a landscape' })}
${dataPoint({ p: { l: 'Silt layers in a marsh creek', c: ['#DCE3DA', '#6F8463'] }, n: 14, suf: ' cm', t: 'The Vergny marsh has risen 14 centimetres since the sea wall was opened in 2014, faster than the sea.', lead: 'The marsh is <em>winning</em>' })}
${quote({ q: 'The marsh came back faster than any of our models said it would.', by: 'Margaux Leclercq', role: 'Coastal engineer' })}
${band(areas.map((a) => ({ l: a.gallery[1], c: a.c })))}
${imgScroll(areas.slice(0, 3).map((a) => ({ href: noteHref(a.gallery[3]), p: { l: a.gallery[3], c: a.c }, n: +a.facts[0][0].replace(/,/g, ''), h: esc(a.name), t: esc(a.facts[0][1]) + '. ' + esc(a.intro.split('. ')[0]) + '.' })), { head: 'Measured, every <em>season</em>', label: 'Measured every season' })}
${closing('When the shore can move, the <em>villages</em> stay', b, { more: 'wildlife.html', moreLabel: 'Meet the wildlife', mq: { w: areas.map((a) => a.name), off: 2 } })}
${related(b, 'areas')}`;
  layout({ file: 'areas.html', title: `Areas | ${site.full}`, desc: 'Chalk cliffs, dunes, salt marsh, wet meadows and a tidal bay: the five landscapes of Saintebrume National Park.', page: 'areas', body, active: 'areas' });
}

function areaPage(a, i) {
  const b = '../';
  const others = areas.filter((x) => x !== a);
  const sp = a.species.map((s) => bySlug(animals, s)).filter(Boolean);
  const story = stories.find((s) => s.body.some((x) => x[0] === 'quote' && a.intro.includes(s.author.split(' ')[0]))) || stories[i % stories.length];
  const q = story.body.find((x) => x[0] === 'quote');
  const [n0, ...restName] = a.name.split(' ');
  const body = `
${chapterHead({ n: `${chap('areas').n}.${i + 1}`, meta: a.kind, title: `${esc(n0)} <em>${esc(restName.join(' '))}</em>`, sub: a.tagline, p: { l: a.gallery[0], c: a.c } })}
${intro(esc(a.intro.split('. ')[0]) + '.', [esc(a.intro.split('. ').slice(1).join('. ')), ...a.body.map(esc)], { label: 'About this landscape', variant: 'edge', side: i % 2 ? 'r' : 'l', imgs: [4, 2, 5].map((k) => ({ l: a.gallery[k], c: a.c })) })}
<section class="sec" data-chapter="In figures"><div class="wrap">${statRow(a.facts)}</div></section>
${imgScroll(a.highlights.map((h, k) => ({ p: { l: a.gallery[k + 1], c: a.c }, h: esc(h.t), t: esc(h.p), href: '../' + noteHref(a.gallery[k + 1]) })), { head: 'Three places to <em>stand</em>', label: 'Three places to stand' })}
${dataPoint({ p: { l: a.gallery[4], c: a.c }, n: +a.facts[2][0].replace(/,/g, ''), t: esc(a.facts[2][1]).replace(/^./, (m) => m.toUpperCase()) + ' in ' + esc(a.name) + '.', shape: ['seed', 'circle', 'arch', 'pebble', 'leaf'][i], lead: 'By the <em>numbers</em>' })}
${q ? quote({ q: q[1], by: q[2], role: story.role }) : ''}
${band(a.gallery.map((l) => ({ l, c: a.c })).slice(1).concat([{ l: a.gallery[0], c: a.c }]), b)}
${lefty(sp.map((s) => ({ p: { l: s.name, c: s.c }, k: s.group, h: esc(s.name), t: esc(s.short), href: `../wildlife/${s.slug}.html`, cta: `Meet the ${s.name.toLowerCase()}` })), { head: 'Who lives <em>here</em>', label: 'Who lives here' })}
${closing(`Walk the <em>${esc(a.trail)}</em>`, b, { more: '../visit.html#walk', moreLabel: 'See the trails', mq: { w: [a.name, a.kind, a.trail, 'Open every day'], off: i * 4 + 1 } })}
${related(b, 'areas', others.slice(0, 3).map((o) => ({ href: `${o.slug}.html`, n: o.kind, t: o.name, s: '', c: o.c })))}`;
  layout({ file: `areas/${a.slug}.html`, title: `${a.name} | ${site.full}`, desc: a.tagline, page: 'area', body, depth: 1, active: 'areas', chapterLabel: a.name });
}

/* ---------- wildlife ---------- */

function animalCard(a, b = '') {
  return `<a class="acard" href="${b}wildlife/${a.slug}.html" data-group="${a.group}">
    ${shaped({ l: a.name, c: a.c }, a.group === 'Plants' ? 'seed' : a.group === 'Birds' ? 'arch' : 'circle', { r: '1/1', cls: 'acard-ph' })}
    <span class="acard-g">${esc(a.group)}</span>
    <span class="acard-n">${esc(a.name)}</span>
    <span class="acard-l">${esc(a.latin)}</span>
    <span class="acard-c">${esc(a.count)}</span>
  </a>`;
}

function wildlifeIndex() {
  const b = '';
  const c = chap('wildlife');
  const body = `
${chapterHead({ n: c.n, title: 'Living alongside the <em>wild</em>', p: { l: 'Seals hauled out on the outer bank', c: ['#D5DEDD', '#5B6B6B'] } })}
${intro('Most of them came back on their <em>own</em>', ['Spoonbills, seals, natterjacks and terns were rare or gone when the park began. ==None was reintroduced.== They returned once the park gave them water, open sand, quiet banks and time.', 'Sixteen species are counted every year. **Their numbers decide which beaches close, which paths open and when.**'], { label: 'They came back on their own', variant: 'edge', side: 'r', imgs: ['eurasian-spoonbill', 'grey-seal', 'natterjack-toad'].map(animalPh) })}
<section class="sec wl" id="species" data-chapter="Sixteen species">
  <div class="wrap">
    <div class="sec-head">${split('Sixteen species, counted every <em>year</em>', 'h2', 'h2')}</div>
    <div class="filter" role="group" aria-label="Filter species"><button type="button" class="chip is-on" data-f="all" aria-pressed="true">All</button>${groups.map((g) => `<button type="button" class="chip" data-f="${g}" aria-pressed="false">${g}</button>`).join('')}</div>
    <div class="wl-grid">${animals.map((a) => animalCard(a)).join('')}</div>
  </div>
</section>
${dataPoint({ p: { l: 'Harbour seal pup on a bank', c: ['#D5DEDD', '#5B6B6B'] }, n: 823, t: 'seals counted on the banks in August 2026. In 1983 there were eleven.', shape: 'circle', lead: 'The seal <em>count</em>' })}
${quote({ q: 'You learn every pup by its markings. By February you are worried about them like they were your own.', by: 'Yanis Bourdon', role: 'Marine ranger' })}
${scatter([{ l: 'Avocet chick on a lagoon island', c: ['#E6ECEA', '#7E918C'] }, { l: 'Hare in the wet meadow', c: ['#E8E2D2', '#9A8762'] }, { l: 'Kittiwakes over the cap', c: ['#EDEFEA', '#8A9A9C'] }, { l: 'Natterjack at night', c: ['#E9E4CF', '#8C865C'] }], 'Closed beaches and quiet banks are not there to keep you out. They are why you can see a seal pup at 300 metres, or hear a bittern from the boardwalk.')}
${closing('See them with a <em>warden</em>', b, { more: 'stories.html', moreLabel: 'Read the stories', mq: { w: ['Seals', 'Spoonbills', 'Kittiwakes', 'Natterjacks', 'Little terns', 'Brent geese'], off: 7, dir: -1 } })}
${related(b, 'wildlife')}`;
  layout({ file: 'wildlife.html', title: `Wildlife | ${site.full}`, desc: 'Seals, spoonbills, kittiwakes, natterjack toads and the plants of the shore: the wildlife of Saintebrume National Park.', page: 'wildlife', body, active: 'wildlife' });
}

function animalPage(a) {
  const b = '../';
  const where = a.areas.map((s) => bySlug(areas, s));
  const rel = animals.filter((x) => x !== a && (x.group === a.group || x.areas.some((s) => a.areas.includes(s)))).slice(0, 3);
  const [first, ...rest] = a.name.split(' ');
  const body = `
${chapterHead({ n: chap('wildlife').n, meta: `${a.group}, ${a.status}`, title: rest.length ? `${esc(first)} <em>${esc(rest.join(' '))}</em>` : `<em>${esc(first)}</em>`, sub: `${a.latin}. ${a.short}`, p: { l: a.name, c: a.c } })}
${intro(esc(a.short), a.body.map(esc), animals.indexOf(a) % 2 ? { label: 'About', variant: 'wide' } : { label: 'About', variant: 'edge', side: animals.indexOf(a) % 4 ? 'r' : 'l', imgs: [...rel.map((r) => ({ l: r.name, c: r.c })), { l: where[0].gallery[1], c: where[0].c }, { l: where[0].gallery[2], c: where[0].c }] })}
<section class="sec" data-chapter="In figures"><div class="wrap">${statRow(a.facts)}</div></section>
<section class="sec months" data-chapter="When to see it">
  <div class="wrap">
    <div class="sec-head">${split('When to <em>see</em> it', 'h2', 'h2')}</div>
    <ol class="cal">${months.map((m, i) => `<li class="${a.best.includes(i) ? 'on' : ''}"><span>${m}</span></li>`).join('')}</ol>
    <p class="cal-k" data-r="up">${esc(a.count)}.</p>
  </div>
</section>
${lefty(where.map((w) => ({ p: { l: w.gallery[0], c: w.c }, k: w.kind, h: esc(w.name), t: esc(w.tagline), href: `../areas/${w.slug}.html`, cta: `Go to ${w.name}` })), { head: 'Where to <em>find</em> it', label: 'Where to find it' })}
${closing('Watch from a <em>hide</em>, not the sand', b, { more: '../wildlife.html', moreLabel: 'All wildlife', mq: { w: [a.name, a.group, 'Counted every year'], off: 3 } })}
${related(b, 'wildlife', rel.map((r) => ({ href: `${r.slug}.html`, n: r.group, t: r.name, s: '', c: r.c })))}`;
  layout({ file: `wildlife/${a.slug}.html`, title: `${a.name} | ${site.full}`, desc: a.short, page: 'animal', body, depth: 1, active: 'wildlife', chapterLabel: a.name });
}

/* ---------- stories ---------- */

function storiesIndex() {
  const b = '';
  const c = chap('stories');
  const [feat, ...rest] = stories;
  const body = `
${chapterHead({ n: c.n, title: 'The people who know the <em>bay</em>', p: { l: 'Shrimp fisher walking out at dawn', c: ['#E8E3D3', '#A0926A'] } })}
${intro('Memories, field reports and <em>interviews</em>', ['Rangers, shepherds, fishers and volunteers write about the coast they work on. **Some of it is history.** ==Most of it happened last winter.=='], { label: 'Memories and field reports', variant: 'wide' })}
${lefty([{ p: { l: feat.body.find((x) => x[0] === 'img')[1], c: feat.c }, k: `${feat.kind}, ${feat.date}`, h: esc(feat.title), t: esc(feat.excerpt), href: `stories/${feat.slug}.html`, cta: 'Read the story', r: '4/5' }], { head: 'This season’s <em>story</em>', label: 'This season’s story' })}
<section class="sec slist" data-chapter="All stories">
  <div class="wrap">
    <div class="sec-head">${split('All <em>stories</em>', 'h2', 'h2')}</div>
    <ul class="plist" data-preview>${rest.map((s) => `<li><a class="plist-a" href="stories/${s.slug}.html" data-prev-a="${s.c[0]}" data-prev-b="${s.c[1]}" data-prev-l="${esc(s.body.find((x) => x[0] === 'img')?.[1] || s.title)}">
      <span class="plist-k">${esc(s.kind)}</span><span class="plist-n">${esc(s.title)}</span><span class="plist-m">${esc(s.author)}, ${s.read} min</span>${icon('arrow-right')}
    </a></li>`).join('')}</ul>
  </div>
  <div class="preview" aria-hidden="true"><div class="preview-in pic" style="--a:#ddd;--b:#888;--r:4/5"><span class="ph-img"></span><span class="ph-cap"></span></div></div>
</section>
${quote({ q: 'He said the bay was never the same twice, and that was why he never got bored of it.', by: 'Odile Vasseur', role: 'Shrimp fisher, Saintebrume-sur-Mer' })}
${band(stories.slice(1, 6).map((s) => ({ l: s.body.find((x) => x[0] === 'img')[1], c: s.c })))}
${closing('Walk out with the <em>shrimp fishers</em>', b, { more: 'about.html', moreLabel: 'Meet the team', mq: { w: ['Memories', 'Field reports', 'Interviews', 'Told by the people who were there'], off: 9 } })}
${related(b, 'stories')}`;
  layout({ file: 'stories.html', title: `Stories | ${site.full}`, desc: 'Memories, field reports and interviews from the people who work on the coast of Saintebrume National Park.', page: 'stories', body, active: 'stories' });
}

function storyPage(s) {
  const b = '../';
  const i = stories.indexOf(s);
  const rel = [1, 2, 3].map((k) => stories[(i + k) % stories.length]);
  const lead = s.body.find((x) => x[0] === 'img');
  let shapeI = 0;
  const words = s.title.split(' ');
  const last = words.pop();
  const art = s.body.map((x) => {
    if (x[0] === 'p') return `<p data-r="up">${esc(x[1])}</p>`;
    if (x[0] === 'img') return `<a class="art-fig" href="../${noteHref(x[1])}" aria-label="${esc(x[1])}">${shaped({ l: x[1], c: x[2] }, shapeOrder[shapeI++ % 5], { r: '3/2' })}</a>`;
    if (x[0] === 'quote') return `<blockquote class="art-q"><p data-light>${esc(x[1])}</p><footer>${esc(x[2])}</footer></blockquote>`;
    return '';
  }).join('');
  const body = `
${chapterHead({ n: chap('stories').n, meta: `${s.kind}, ${s.read} min read`, title: `${esc(words.join(' '))} <em>${esc(last)}</em>`, sub: `${s.author}, ${s.role}. ${s.date}.`, p: { l: lead ? lead[1] : s.title, c: s.c } })}
<section class="sec art" data-chapter="${esc(s.title)}">
  <div class="wrap art-in">
    <p class="art-lead" data-r="up">${esc(s.excerpt)}</p>
    ${art}
    <p class="art-by" data-r="up">Written by <b>${esc(s.author)}</b>, ${esc(s.role)}</p>
  </div>
</section>
${closing('Hear it from them, <em>out there</em>', b, { more: '../stories.html', moreLabel: 'All stories', mq: { w: [s.title, 'In their words'], off: 6, dir: -1 } })}
${related(b, 'stories', rel.map((r) => ({ href: `${r.slug}.html`, n: r.kind, t: r.title, s: '', c: r.c })))}`;
  layout({ file: `stories/${s.slug}.html`, title: `${s.title} | ${site.full}`, desc: s.excerpt, page: 'story', body, depth: 1, active: 'stories', chapterLabel: s.kind });
}

/* ---------- about ---------- */

function about() {
  const b = '';
  const c = chap('about');
  const body = `
${chapterHead({ n: c.n, title: 'Forty years of looking <em>after</em> it', p: { l: 'The Maison du Parc at dusk', c: ['#E2E6E3', '#7A8A88'] } })}
${intro('A park that began as a <em>protest</em>', ['In 1973 a 600-berth marina was planned for the Vergny marsh. The three coastal villages fought it for ten years, and on 14 June 1983 the shore became a national park instead.', 'Today 46 staff and about 640 volunteers look after 9,400 hectares of land and sea, with the four villages and the families who farm and fish inside the park.'], { label: 'A park that began as a protest', variant: 'edge', side: 'r', imgs: ['Campaign poster against the marina', 'Hélène Marchand in 1990', 'Wall breach, 2014'].map(homePh) })}
${lefty(timeline.map((t) => ({ p: { l: t.t, c: t.c }, n: t.y, h: esc(t.t), t: esc(t.p), r: '1/1' })).map((r) => ({ ...r, suf: '', pre: '' })), { head: 'Seven moments that made the <em>park</em>', label: 'Seven moments' })}
<section class="sec team" data-chapter="The people">
  <div class="wrap">
    <div class="sec-head">${split('Who looks after <em>it</em>', 'h2', 'h2')}</div>
    <div class="team-grid" data-dim>${people.map((p, i) => `<article class="person" data-r="up">${shaped({ l: p.name, c: p.c }, ['circle', 'arch', 'seed'][i % 3], { r: '1/1' })}<h3>${esc(p.name)}</h3><p class="person-r">${esc(p.role)}</p><p>${esc(p.note)}</p></article>`).join('')}</div>
  </div>
</section>
${quote(home.quote)}
<section class="sec vol" id="volunteer" data-chapter="Volunteer">
  <div class="wrap vol-in">
    <div>${split('Give the park a <em>day</em>', 'h2', 'h2')}<p class="lead" data-r="up">Count seals, guard the tern beach or rebuild a boardwalk. New volunteers join a training day in May.</p></div>
    <form class="form" id="volForm" novalidate data-r="up">
      <label class="f" for="vn"><span>Your name</span><input id="vn" name="name" autocomplete="name" aria-describedby="vn-e"><em class="f-e" id="vn-e"></em></label>
      <label class="f" for="ve"><span>Email</span><input id="ve" name="email" type="email" autocomplete="email" aria-describedby="ve-e"><em class="f-e" id="ve-e"></em></label>
      <label class="f" for="vw"><span>What would you like to do?</span><select id="vw"><option>Seal and bird counts</option><option>Tern beach warden</option><option>Trail work</option><option>Welcome desk</option></select></label>
      <button type="submit" class="btn btn--solid mag"><span class="btn-fill" aria-hidden="true"></span><span class="btn-t" data-roll="Join the May training day">Join the May training day</span>${icon('arrow-right')}</button>
      <p class="form-msg" role="status"></p>
    </form>
  </div>
</section>
${tmq(['Since 1983', 'Four villages', '9,400 hectares', 'One coast'], { off: 4, label: 'Since 1983, four villages, 9,400 hectares, one coast' })}
${related(b, 'about')}`;
  layout({ file: 'about.html', title: `About | ${site.full}`, desc: 'How Saintebrume National Park began, who looks after it, and how to volunteer.', page: 'about', body, active: 'about' });
}

/* ---------- visit and tickets ---------- */

function visit() {
  const b = '';
  const c = chap('visit');
  const body = `
${chapterHead({ n: c.n, title: 'Come and walk it <em>with</em> us', sub: 'Free to walk, every day. Guided outings run from March to October.', p: { l: 'Walkers on the dune boardwalk', c: ['#EDE6CF', '#B9A574'] } })}
${intro('Plan your <em>day</em>', ['The park is free to walk, every day of the year. **Guided outings run from March to October,** and ==the wardens keep every group small==, so places go quickly in summer. Walk the four trails first, then book an outing to see what the wardens know.'], { label: 'Plan your day', variant: 'wide' })}
<section class="sec tix-sec" id="tickets" data-chapter="Guided outings and tickets">
  <div class="wrap">
    <div class="sec-head">${split('Guided outings and <em>tickets</em>', 'h2', 'h2')}<p class="lead" data-r="up">Places are limited so the wardens can keep groups small. Choose an outing to see times and add tickets.</p></div>
    <div class="tix">${tickets.map((t, k) => `<article class="tk ${k === 0 ? 'is-open' : ''}" data-id="${t.id}" data-price="${t.price}" data-child="${t.child}">
      <button type="button" class="tk-head" aria-expanded="${k === 0}">
        <span class="tk-n">${String(k + 1).padStart(2, '0')}</span>
        <span class="tk-h"><span class="tk-t">${esc(t.t)}</span><span class="tk-w">${esc(t.when)}, ${t.dur}</span></span>
        <span class="tk-price">€${t.price}</span>
        <span class="acc-x" aria-hidden="true"></span>
      </button>
      <div class="tk-body"><div><div class="tk-grid">
        ${shaped({ l: t.t, c: t.c }, ['arch', 'circle', 'leaf', 'seed'][k], { r: '4/3', cls: 'tk-ph' })}
        <div><p>${esc(t.p)}</p><ul class="tk-inc">${t.inc.map((x) => `<li>${icon('check')} ${esc(x)}</li>`).join('')}</ul></div>
        <div class="tk-qty">
          <div class="qty"><span><b>Adult</b><br>€${t.price}</span><div class="step"><button type="button" aria-label="Remove an adult ticket" data-d="-1" data-k="a">${icon('minus')}</button><output data-k="a">0</output><button type="button" aria-label="Add an adult ticket" data-d="1" data-k="a">${icon('plus')}</button></div></div>
          <div class="qty"><span><b>Under 16</b><br>${t.child ? '€' + t.child : 'Free'}</span><div class="step"><button type="button" aria-label="Remove a child ticket" data-d="-1" data-k="c">${icon('minus')}</button><output data-k="c">0</output><button type="button" aria-label="Add a child ticket" data-d="1" data-k="c">${icon('plus')}</button></div></div>
          <label class="f f--date"><span>Date</span><select>${['Sat 12 Dec', 'Sun 13 Dec', 'Sat 19 Dec', 'Sun 20 Dec', 'Sat 26 Dec'].map((d) => `<option>${d}</option>`).join('')}</select></label>
        </div>
      </div></div></div>
    </article>`).join('')}</div>
  </div>
  <div class="cart" id="cart" aria-live="polite">
    <div class="cart-in"><span class="cart-n"><b id="cartCount">0</b> tickets</span><span class="cart-t">Total <b id="cartTotal">€0</b></span>
    <button type="button" class="btn btn--solid mag" id="cartBtn"><span class="btn-fill" aria-hidden="true"></span><span class="btn-t" data-roll="${ticketLabel}">${ticketLabel}</span>${icon('ticket')}</button></div>
  </div>
</section>
${lefty(trails.map((t, i) => ({ p: { l: `${t.t}, waymarked path`, c: areas[[0, 1, 2, 3][i]].c }, k: `${t.d}, ${t.time}`, h: esc(t.t), t: `${esc(t.p)} ${esc(t.level)}.` })), { head: 'Four trails, all <em>free</em>', id: 'walk', label: 'Four trails, all free' })}
<section class="sec seasons" data-chapter="When to come">
  <div class="wrap">
    <div class="sec-head">${split('When to <em>come</em>', 'h2', 'h2')}</div>
    <div class="season-grid" data-dim>${seasons.map((s, i) => `<article class="season tilt" data-r="up">${shaped({ l: `${s.t} on the coast`, c: s.c }, ['seed', 'arch', 'leaf', 'circle'][i], { r: '4/5', line: false })}<p class="season-m">${esc(s.m)}</p><h3>${esc(s.t)}</h3><p>${esc(s.p)}</p></article>`).join('')}</div>
  </div>
</section>
<section class="sec faq" data-chapter="Questions">
  <div class="wrap faq-in">
    ${split('Before you <em>come</em>', 'h2', 'h2')}
    <div class="acc">${faqs.map(([q, a], i) => `<div class="acc-i"><button type="button" class="acc-b" aria-expanded="false"><span class="acc-n">${String(i + 1).padStart(2, '0')}</span><span class="acc-t">${esc(q)}</span><span class="acc-x" aria-hidden="true"></span></button><div class="acc-p"><div><p>${esc(a)}</p></div></div></div>`).join('')}</div>
    <p class="faq-addr" data-r="up">${site.address.map(esc).join(', ')}. ${esc(site.phone)}.</p>
  </div>
</section>
${tmq(['Free to walk', 'Open every day', 'Guided crossings', 'Hides and boardwalks'], { off: 8, dir: -1 })}
${related(b, 'visit')}`;
  layout({ file: 'visit.html', title: `Visit and tickets | ${site.full}`, desc: 'Opening times, trails, guided outings and tickets for Saintebrume National Park.', page: 'visit', body, active: 'visit' });
}

/* ---------- run ---------- */
homePage();

/* ---------- field notes: one in-depth page per place, group or memory photo ---------- */


function noteScene(n) {
  const g = n.gallery.map((l) => ({ l, c: n.c }));
  if (n.scene === 'aperture') return `<section class="nscene nsc-ap" data-nscene="aperture" data-chapter="${esc(n.gallery[0])}" aria-label="${esc(n.gallery[0])}">
  <div class="nsc-ap-pin">
    <div class="nsc-ap-hole">${php(g[0], { r: 'auto', tag: 'div' })}</div>
    <p class="nsc-ap-t h2 h2--light">${esc(n.gallery[0])}</p>
  </div>
</section>`;
  if (n.scene === 'tide') return `<section class="nscene nsc-tide" data-nscene="tide" data-chapter="With the tide">
  <div class="wrap nsc-tide-in">
    <div class="nsc-tide-ph">${g.map((p, k) => `<div class="nsc-bob nsc-bob-${k}" data-bob="${k}">${php(p, { r: ['4/5', '1/1', '3/4', '4/5'][k], tag: 'div' })}</div>`).join('')}</div>
  </div>
  <svg class="nsc-water" viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden="true"><path class="w1" d=""/><path class="w2" d=""/></svg>
</section>`;
  if (n.scene === 'deck') return `<section class="nscene nsc-deck" data-nscene="deck" data-chapter="From the box">
  <div class="nsc-deck-pin">
    <div class="nsc-deck-cards">${g.map((p, k) => `<figure class="nsc-card" style="--k:${k}">${php(p, { r: '4/5', tag: 'div' })}<figcaption>${esc(p.l)}</figcaption></figure>`).join('')}</div>
    <p class="nsc-deck-t">Scroll to spread the box out</p>
  </div>
</section>`;
  if (n.scene === 'film') return `<section class="nscene nsc-film" data-nscene="film" data-chapter="Contact sheet">
  <div class="nsc-film-pin">
    <div class="nsc-film-track">${g.map((p, k) => `<figure class="nsc-frame"><span class="nsc-frame-n">${String(k + 1).padStart(2, '0')}</span>${php(p, { r: '3/2', tag: 'div' })}<figcaption>${esc(p.l)}</figcaption></figure>`).join('')}</div>
    <i class="nsc-film-bar" aria-hidden="true"><i></i></i>
  </div>
</section>`;
  const tl = n.timeline || n.facts.map(([y, s, t]) => [String(y) + s, t]);
  return `<section class="sec nsc-ledger" data-nscene="ledger" data-chapter="Year by year">
  <div class="wrap nsc-ledger-in">
    ${split('Year by <em>year</em>', 'h2', 'h2')}
    <ol class="nsc-tl"><i class="nsc-tl-line" aria-hidden="true"></i>${tl.map(([y, t], k) => `<li class="nsc-tl-i"><span class="nsc-tl-y">${esc(y)}</span><span class="nsc-tl-t">${esc(t)}</span>${k % 2 === 0 && g[k / 2] ? `<span class="nsc-tl-ph">${php(g[k / 2], { r: '4/3', tag: 'span' })}</span>` : ''}</li>`).join('')}</ol>
  </div>
</section>`;
}

function notePage(n, i) {
  const b = '../';
  const same = notes.filter((x) => x.kind === n.kind && x.slug !== n.slug);
  const pick = [1, 2, 3].map((k) => same[(i + k) % same.length]).filter((x, k, a) => a.indexOf(x) === k);
  const area = areas.find((a) => a.slug === n.area);
  const story = n.story && stories.find((s) => s.slug === n.story);
  const body = `
<section class="nhero" data-chapter="${esc(n.l)}" style="--a:${n.c[0]};--b:${n.c[1]}">
  <div class="nhero-ph" data-nhero>${php(n, { r: 'auto', tag: 'div', sizes: '100vw' })}</div>
  <div class="nhero-scrim" aria-hidden="true"></div>
  <div class="wrap nhero-in">
    <p class="nhero-k" data-r="up"><span>${esc(n.kind)}</span><span>${esc(n.where)}</span><span>${esc(n.when)}</span></p>
    ${split(n.title, 'h1', 'h1 nhero-t', '', 'data-kin="240"')}
  </div>
</section>
<section class="sec nlead" data-chapter="The story">
  <div class="wrap nlead-in">
    <p class="nlead-p pw-p" data-3d="big">${autoBold(esc(n.lead))}</p>
  </div>
</section>
${i % 2 ? `<section class="sec nbody" data-chapter="${esc(n.where)}">
  <div class="wrap nbody-in">
    <div class="nbody-media">${shaped({ l: n.gallery[1], c: n.c }, ['arch', 'leaf', 'circle', 'pebble', 'seed'][i % 5], { r: '4/5' })}</div>
    <div class="nbody-copy">${n.body.map((p, k) => `<p ${k === 0 ? 'class="nbody-first"' : ''} data-r="up">${esc(p)}</p>`).join('')}</div>
  </div>
</section>` : edge('', n.body.map(esc), { label: n.where, side: i % 4 ? 'r' : 'l', imgs: [1, 2, 3, 0].map((k) => ({ l: n.gallery[k], c: n.c })) })}
<section class="sec" data-chapter="In figures"><div class="wrap">${statRow(n.facts.map(([v, s, l]) => [`${v}${s}`, l]))}</div></section>
${noteScene(n)}
${quote({ q: n.quote[0], by: n.quote[1], role: n.quote[2] })}
<section class="sec nwhere" data-chapter="Find it">
  <div class="wrap nwhere-in">
    <p class="nwhere-k" data-r="up">Where to find it</p>
    <p class="nwhere-t h2" data-r="up">${esc(n.where)}</p>
    <div class="nwhere-b" data-r="up">${area ? btn(`../areas/${area.slug}.html`, `Explore ${area.name}`) : ''}${story ? btn(`../stories/${story.slug}.html`, `Read “${story.title}”`) : ''}${btn('../notes.html', 'All field notes')}</div>
  </div>
</section>
${closing('Come and see it <em>yourself</em>', b, { more: '../visit.html', moreLabel: 'Plan a visit', mq: { w: [n.l, n.where, n.when], off: i * 2 + 3, dir: i % 2 ? -1 : 1 } })}
${related(b, 'stories', pick.map((o) => ({ href: `${o.slug}.html`, n: o.kind, t: o.l, s: o.where, c: o.c })))}`;
  layout({ file: `notes/${n.slug}.html`, title: `${n.l} | ${site.full}`, desc: n.lead, page: 'note', body, depth: 1, active: 'stories', chapterLabel: n.l });
}

function notesIndex() {
  const kinds = [['Place', 'Places'], ['People', 'People'], ['Memory', 'Memories']];
  const body = `
${chapterHead({ n: 'Field notes', title: 'Every photo has a <em>story</em>', sub: 'Places, people and memories from the park, each told in full.', p: { l: 'Archive table with photographs', c: ['#E6E3D5', '#857A58'] } })}
${kinds.map(([k, label]) => `<section class="sec nidx" data-chapter="${label}">
  <div class="wrap">
    <div class="sec-head">${split(`${label}`, 'h2', 'h2')}</div>
    <div class="nidx-grid">${notes.filter((x) => x.kind === k && !x.auto).map((x, j) => `<a class="nidx-i tilt" href="notes/${x.slug}.html" data-r="up">
      ${php(x, { r: ['4/5', '1/1', '3/4'][j % 3], tag: 'div' })}
      <span class="nidx-w">${esc(x.where)}, ${esc(x.when)}</span>
      <span class="nidx-t">${esc(x.l)}</span>
    </a>`).join('')}</div>
  </div>
</section>`).join('')}
${closing('Hear it from them, <em>out there</em>', '', { more: 'stories.html', moreLabel: 'Read the stories', mq: { w: ['Places', 'People', 'Memories'], off: 11 } })}
${related('', 'stories')}`;
  layout({ file: 'notes.html', title: `Field notes | ${site.full}`, desc: 'Places, people and memories from Saintebrume National Park, each told in full.', page: 'notes', body, active: 'stories', chapterLabel: 'Field notes' });
}


// Photo stories built from the landscape and story pages, so every photo in their rows opens a page of its own.
const SCENES = ['aperture', 'tide', 'deck', 'film', 'ledger'];
const slugify = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const emLast = (t) => { const w = esc(t).split(' '); const l = w.pop(); return `${w.join(' ')} <em>${l}</em>`; };
const rot = (arr, k) => arr.map((_, j) => arr[(j + k) % arr.length]);
const known = new Set(notes.map((n) => n.l));
areas.forEach((a, ai) => {
  const story = stories.find((s) => s.body.some((x) => x[0] === 'quote' && a.intro.includes(s.author.split(' ')[0]))) || stories[ai % stories.length];
  const q = story.body.find((x) => x[0] === 'quote');
  a.gallery.forEach((l, k) => {
    if (known.has(l)) return; known.add(l);
    const hl = a.highlights[k - 1];
    const lead = hl ? `${hl.t}. ${hl.p}` : k === 0 ? a.tagline : `${a.facts[2][0]} ${a.facts[2][1]} in ${a.name}. ${a.intro.split('. ')[0]}.`;
    const facts = rot(a.facts, k).slice(0, 3).map(([v, t]) => [v, '', t]);
    notes.push({ auto: true, slug: slugify(l), l, c: a.c, kind: 'Place', where: a.name, when: a.kind, scene: SCENES[(ai + k) % 5], title: emLast(l), area: a.slug, story: story.slug,
      lead, body: rot([a.intro, ...a.body], k).slice(0, 3),
      quote: q ? [q[1], q[2], story.role] : [a.tagline, site.full, 'Park guide'], facts,
      gallery: rot(a.gallery.filter((x) => x !== l), k) });
  });
});
stories.forEach((s, si) => {
  const imgs = s.body.filter((x) => x[0] === 'img');
  const ps = s.body.filter((x) => x[0] === 'p').map((x) => x[1]);
  const q = s.body.find((x) => x[0] === 'quote');
  const area = areas.find((a) => s.body.some((x) => x[0] === 'p' && x[1].includes(a.name.split(' ').pop()))) || areas[si % areas.length];
  imgs.forEach((im, k) => {
    const l = im[1];
    if (known.has(l)) return; known.add(l);
    const at = s.body.indexOf(im);
    const after = s.body.slice(at + 1).find((x) => x[0] === 'p');
    const more = stories.filter((o) => o !== s).map((o) => o.body.find((x) => x[0] === 'img')[1]);
    notes.push({ auto: true, slug: slugify(l), l, c: im[2], kind: 'Memory', where: s.title, when: s.date, scene: SCENES[(si + k + 2) % 5], title: emLast(l), area: area.slug, story: s.slug,
      lead: after ? after[1] : s.excerpt, body: rot(ps, k).slice(0, 3),
      quote: q ? [q[1], q[2], s.role] : [s.excerpt, s.author, s.role], facts: [[s.read, ' min', 'to read the full story'], [s.body.length, '', 'parts in the story'], [new Date(s.date).getFullYear() || 2026, '', 'the year it was written']],
      gallery: [...imgs.map((x) => x[1]).filter((x) => x !== l), ...rot(more, si)].slice(0, 4) });
  });
});

areasIndex(); areas.forEach(areaPage);
notesIndex(); notes.forEach(notePage);
wildlifeIndex(); animals.forEach(animalPage);
storiesIndex(); stories.forEach(storyPage);
about(); visit();
console.log(`Generated ${4 + 1 + 1 + areas.length + animals.length + stories.length + 1 + notes.length} pages`);

// The photo list: one row per photo, with the slots it fills. Save photo n as `<n>-<key>.jpg` (prompts in
// docs/image-prompts.md) and run `python3 tools/make-photos.py <folder>`; see README.
const unmapped = [...slots.keys()].filter((s) => !photoOf[s]);
if (unmapped.length) console.warn(`Slots with no photo in src/photo-map.mjs: ${unmapped.join(', ')}`);
const rows = photoSets.map((p) => `| ${photos[p.key] ? 'yes' : ''} | ${p.n} | \`${p.n}-${p.key}.jpg\` | ${p.people ? 'yes' : ''} | ${p.slots.filter((s) => slots.has(s)).map((s) => slots.get(s)).join(', ') || 'Background texture (replaces the drawn texture)'} |`);
writeFileSync(join(root, 'PHOTOS.md'), `# Photos\n\nGenerated by \`npm run gen\`. The site uses ${photoSets.length} images: ${photoSets.length - 5} photos for its ${slots.size - 1} photo slots, 4 background textures and the footer panorama (see \`src/photo-map.mjs\`); ${photoSets.filter((p) => photos[p.key]).length} of them are built. Prompts for each are in \`docs/image-prompts.md\`.\n\n| Built | # | File name | People | Slots it fills |\n| --- | --- | --- | --- | --- |\n${rows.join('\n')}\n`);
