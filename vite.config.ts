import { defineConfig } from 'vite';
import { readdirSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

// Every generated page becomes a build entry, so each one is a real URL on GitHub Pages.
function pages(dir = '.', out: Record<string, string> = {}) {
  for (const f of readdirSync(dir)) {
    const p = `${dir}/${f}`;
    if (['node_modules', 'dist', 'src', 'scripts', 'public', '.git'].includes(f)) continue;
    if (statSync(p).isDirectory()) pages(p, out);
    else if (f.endsWith('.html')) out[p.replace(/^\.\//, '').replace(/\.html$/, '')] = resolve(process.cwd(), p);
  }
  return out;
}

export default defineConfig({
  base: './',
  build: { rollupOptions: { input: pages() }, assetsInlineLimit: 0, chunkSizeWarningLimit: 800 },
});
