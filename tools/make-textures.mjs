// Draws the background textures as seamless SVG tiles in src/tx/. Run: node tools/make-textures.mjs
// Every tile repeats without a seam: shapes use sines with whole periods across the tile, or are wrapped.
// The files are used as CSS masks (src/styles/main.css, "textures"), so their colour comes from the theme.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '../src/tx');
mkdirSync(out, { recursive: true });
const TAU = Math.PI * 2;
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const f = (n) => +n.toFixed(1);
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

// periodic noise: a few sines with whole periods across the tile in x and y
function field(W, H, n, maxK) {
  const terms = Array.from({ length: n }, () => ({ kx: 1 + Math.floor(rnd() * maxK), ky: Math.floor(rnd() * maxK) - Math.floor(maxK / 2), p: rnd() * TAU, a: 0.4 + rnd() }));
  return (x, y) => terms.reduce((s, t) => s + t.a * Math.sin(TAU * (t.kx * x / W + t.ky * y / H) + t.p), 0) / n;
}

/* 1. sand ripples: crest lines that wander, thicken and break, like the flats at low tide */
{
  seed = 7;
  const W = 900, H = 900, N = 30, gap = H / N;
  const wob = field(W, H, 6, 3), fine = field(W, H, 8, 7);
  let d = '';
  const paths = [];
  for (let i = 0; i < N; i++) {
    const y0 = i * gap;
    const pts = [];
    for (let x = 0; x <= W; x += 10) pts.push([x, y0 + wob(x, y0) * gap * 1.5 + fine(x, y0) * gap * 0.55 + Math.sin(TAU * ((3 + (i % 3)) * x / W) + i * 1.7) * gap * 0.12 * (1 + Math.sin(TAU * x / W + i))]);
    const line = 'M' + pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L');
    // a break or two per line, wrapped so the tile still joins up
    const len = W * 1.02;
    const dash = [];
    let used = 0;
    while (used < len) { const on = 120 + rnd() * 380, off = rnd() < 0.55 ? 14 + rnd() * 60 : 0; dash.push(f(on), f(off || 0.1)); used += on + off; }
    const w = (1 + rnd() * 1.6).toFixed(2);
    for (const dy of [0, H]) paths.push(`<path d="${line}" transform="translate(0 ${dy - (y0 > H - gap * 2 ? H : 0)})" stroke-width="${w}" stroke-dasharray="${dash.join(' ')}"/>`);
  }
  d = `<g fill="none" stroke="#000" stroke-linecap="round">${paths.join('')}</g>`;
  writeFileSync(join(out, 'ripple.svg'), svg(W, H, d));
}

/* 2. contour lines: an ordnance map of the dunes, marching squares over a periodic height field */
{
  seed = 23;
  const W = 1000, H = 1000, G = 100, s = W / G;
  const hf = field(W, H, 9, 4);
  const v = [];
  for (let j = 0; j <= G; j++) { v[j] = []; for (let i = 0; i <= G; i++) v[j][i] = hf(i * s, j * s); }
  const levels = Array.from({ length: 14 }, (_, k) => -0.7 + k * 0.1);
  const segs = levels.map(() => []);
  const lerp = (a, b, t) => a + (b - a) * t;
  levels.forEach((L, li) => {
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const a = v[j][i], b = v[j][i + 1], c = v[j + 1][i + 1], dd = v[j + 1][i];
      const x = i * s, y = j * s;
      const e = [];
      if ((a > L) !== (b > L)) e.push([lerp(x, x + s, (L - a) / (b - a)), y]);
      if ((b > L) !== (c > L)) e.push([x + s, lerp(y, y + s, (L - b) / (c - b))]);
      if ((c > L) !== (dd > L)) e.push([lerp(x, x + s, (L - dd) / (c - dd)), y + s]);
      if ((dd > L) !== (a > L)) e.push([x, lerp(y, y + s, (L - a) / (dd - a))]);
      if (e.length >= 2) segs[li].push([e[0], e[1]]);
      if (e.length === 4) segs[li].push([e[2], e[3]]);
    }
  });
  // join segments into polylines so the file stays small
  const key = ([x, y]) => `${Math.round(x * 10)},${Math.round(y * 10)}`;
  const body = segs.map((list, li) => {
    const ends = new Map();
    list.forEach((sg, k) => { for (const p of sg) { const q = key(p); (ends.get(q) || ends.set(q, []).get(q)).push(k); } });
    const used = new Set();
    const lines = [];
    for (let k = 0; k < list.length; k++) {
      if (used.has(k)) continue;
      used.add(k);
      const pl = [list[k][0], list[k][1]];
      for (const dir of [1, 0]) {
        for (;;) {
          const tip = dir ? pl[pl.length - 1] : pl[0];
          const nxt = (ends.get(key(tip)) || []).find((m) => !used.has(m));
          if (nxt === undefined) break;
          used.add(nxt);
          const [p0, p1] = list[nxt];
          const other = key(p0) === key(tip) ? p1 : p0;
          dir ? pl.push(other) : pl.unshift(other);
        }
      }
      lines.push('M' + pl.map(([x, y]) => `${f(x)} ${f(y)}`).join('L'));
    }
    const major = li % 5 === 2;
    return `<path d="${lines.join('')}" stroke-width="${major ? 1.8 : 0.9}"/>`;
  }).join('');
  writeFileSync(join(out, 'contour.svg'), svg(W, H, `<g fill="none" stroke="#000" stroke-linejoin="round">${body}</g>`));
}

/* 3. marram grass: blades and seed heads rising from the bottom edge, wrapped so the band repeats sideways */
function grass(name, { W = 1400, H = 260, n = 260, tall = 1, seedN = 9, s = 41 }) {
  seed = s;
  const blades = [];
  for (let k = 0; k < n; k++) {
    const x = rnd() * W, h = H * (0.18 + Math.pow(rnd(), 1.6) * 0.78) * tall, lean = (rnd() - 0.45) * h * 0.55, w = 1.4 + rnd() * 3.2;
    blades.push({ x, h: Math.min(h, H - 4), lean, w });
  }
  const one = ({ x, h, lean, w }) => {
    const tx = x + lean, ty = H - h, cx = x + lean * 0.15, cy = H - h * 0.55;
    // a thin tapering leaf: up one side, back down the other
    return `M${f(x - w / 2)} ${H}Q${f(cx - w / 3)} ${f(cy)} ${f(tx)} ${f(ty)}Q${f(cx + w / 3)} ${f(cy)} ${f(x + w / 2)} ${H}Z`;
  };
  let d = '';
  for (const b of blades) for (const dx of [-W, 0, W]) if (b.x + dx + Math.abs(b.lean) + 10 > 0 && b.x + dx - Math.abs(b.lean) - 10 < W) d += one({ ...b, x: b.x + dx });
  // seed heads: a few taller stems with a slim spike at the top
  let heads = '';
  for (let k = 0; k < seedN; k++) {
    const x = 40 + rnd() * (W - 80), h = H * (0.7 + rnd() * 0.28) * tall, lean = (rnd() - 0.5) * 60;
    const tx = x + lean, ty = H - h;
    heads += `<path d="M${f(x)} ${H}Q${f(x + lean * 0.2)} ${f(H - h * 0.5)} ${f(tx)} ${f(ty + 34)}" fill="none" stroke="#000" stroke-width="1.6"/>`;
    heads += `<path d="M${f(tx)} ${f(ty + 40)}C${f(tx - 4)} ${f(ty + 22)} ${f(tx - 2)} ${f(ty + 6)} ${f(tx + lean * 0.06)} ${f(ty)}C${f(tx + 3)} ${f(ty + 8)} ${f(tx + 5)} ${f(ty + 24)} ${f(tx)} ${f(ty + 40)}Z"/>`;
  }
  writeFileSync(join(out, `${name}.svg`), svg(W, H, `<path d="${d}"/>${heads}`));
}
grass('grass-back', { n: 300, tall: 0.75, seedN: 6, s: 41 });
grass('grass-front', { n: 170, tall: 1, seedN: 8, s: 97 });

/* 4. picnic cloth: a woven gingham check with thread lines, the kind spread out on the dunes */
{
  const S = 64, B = 32; // check size, band width
  let threads = '';
  for (let k = 1; k < S; k += 3) {
    const a = (k % 2 ? 0.22 : 0.12);
    threads += `<rect x="0" y="${k}" width="${S}" height="1" opacity="${a}"/><rect x="${k}" y="0" width="1" height="${S}" opacity="${a}"/>`;
  }
  const body = `<rect width="${S}" height="${B}" opacity=".5"/><rect width="${B}" height="${S}" opacity=".5"/>${threads}`;
  writeFileSync(join(out, 'gingham.svg'), svg(S, S, body));
}

/* 5. linen: a fine irregular weave for cards and quiet panels */
{
  seed = 5;
  const S = 120;
  let b = '';
  for (let y = 0; y < S; y += 2) b += `<rect x="0" y="${y}" width="${S}" height="1" opacity="${(0.05 + rnd() * 0.22).toFixed(2)}"/>`;
  for (let x = 0; x < S; x += 2) b += `<rect x="${x}" y="0" width="1" height="${S}" opacity="${(0.05 + rnd() * 0.22).toFixed(2)}"/>`;
  // a few slubs: thicker spots in the thread
  for (let k = 0; k < 0; k++) { const h = rnd() < 0.5; const x = Math.floor(rnd() * S / 2) * 2, y = Math.floor(rnd() * S / 2) * 2, l = 6 + rnd() * 18; b += h ? `<rect x="${f(x)}" y="${y}" width="${f(l)}" height="1" opacity=".55"/>` : `<rect x="${x}" y="${f(y)}" width="1" height="${f(l)}" opacity=".55"/>`; }
  writeFileSync(join(out, 'linen.svg'), svg(S, S, b));
}
console.log('textures written to', out);
