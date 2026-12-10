// Draws the halftone and dither tiles into src/tx/. Run: node tools/make-dither.mjs
// They are used as CSS masks (see src/styles/fx.css), so colour and opacity follow the theme.
//   halftone-up.svg    staggered 45 degree dots, 8px pitch, small at the top and merging to solid at the bottom (160px tall)
//   bayer-up.svg       8x8 ordered (Bayer) dither in 2px cells, thin at the top and solid at the bottom (160px tall)
//   halftone-dots.svg  an even field of small dots, the "print screen" laid over photos
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'tx');
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>\n`;

/* halftone ramp: rows 4px apart, odd rows shifted by half a pitch, radius grows with the row */
{
  const P = 8, H = 160, rows = H / 4, rmax = 3.15;
  let b = '';
  for (let j = 0; j < rows; j++) {
    const t = j / (rows - 1);
    const r = rmax * Math.pow(t, 0.85);
    if (r < 0.25) continue;
    const y = 2 + j * 4, x = j % 2 ? 6 : 2;
    for (const dx of [-P, 0, P]) {
      const cx = x + dx;
      if (cx + r < 0 || cx - r > P) continue;
      b += `<circle cx="${cx}" cy="${y}" r="${r.toFixed(2)}"/>`;
    }
  }
  writeFileSync(join(out, 'halftone-up.svg'), svg(P, H, `<g fill="#000">${b}</g>`));
}

/* Bayer ordered dither */
{
  const M = [[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22],
    [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25], [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]];
  const C = 2, N = 8, rows = 80; // 80 rows of 2px = 160px
  let d = '';
  for (let y = 0; y < rows; y++) {
    const cover = y / (rows - 1);
    let run = -1;
    for (let x = 0; x <= N; x++) {
      const on = x < N && (M[y % 8][x] + 0.5) / 64 < cover;
      if (on && run < 0) run = x;
      if (!on && run >= 0) { d += `M${run * C} ${y * C}h${(x - run) * C}v${C}h-${(x - run) * C}z`; run = -1; }
    }
  }
  writeFileSync(join(out, 'bayer-up.svg'), svg(N * C, rows * C, `<path fill="#000" d="${d}"/>`));
}

/* even dot screen */
writeFileSync(join(out, 'halftone-dots.svg'), svg(8, 8, '<g fill="#000"><circle cx="2" cy="2" r="1.35"/><circle cx="6" cy="6" r="1.35"/></g>'));
console.log('wrote halftone-up.svg, bayer-up.svg, halftone-dots.svg');
