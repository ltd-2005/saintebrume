import './styles/main.css';
import './styles/fx.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initNav, initScroll, initTheme, initTransitions, introVeil } from './core';
import { counters, lightText, reveal3d, reveals, splitHeadings } from './reveal';
import { cursorTag, depth, magnetic, previewList, rollLabels, tilt } from './pointer';
import * as S from './sections';
import { firstPhotosReady, loadAhead, watchPhotos } from './photos';
import { notePages } from './fieldnotes';
import { scrollbar } from './scrollbar';
import { footer } from './footer';
import { depthLayers } from './parallax';
import { kinetic } from './kinetic';
import { bayAudio } from './audio';
import { printLens } from './print';

// A small worker keeps photos in its own cache: GitHub Pages lets a browser reuse them for only 10 minutes, so
// on a far-away link every photo of a repeat visit would cost a round trip. Never touches pages, scripts or styles.
function registerWorker() {
  try {
    if (!('serviceWorker' in navigator) || window.top !== window) return;
    if (location.protocol !== 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
    const url = new URL((document.documentElement.dataset.root || './') + 'sw.js', location.href).href;
    const go = () => navigator.serviceWorker.register(url).catch(() => {});
    if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
  } catch { /* storage or worker blocked: the site works without it */ }
}

async function boot() {
  watchPhotos();
  initScroll();
  scrollbar();
  initTheme();
  rollLabels();
  const heroIntro = S.hero();
  // wait for fonts (capped) before splitting and measuring text
  await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 2500))]);
  splitHeadings();
  lightText();
  reveal3d();
  reveals();
  counters();
  S.shapes(); S.trails(); S.cine(); S.imgScroll(); S.drift(); S.marquee(); S.deepZones(); notePages(); S.menuPreview();
  footer();
  depthLayers(); kinetic(); bayAudio(); printLens();
  S.share(); S.accordions(); S.filters(); S.tickets(); S.forms(); S.months();
  magnetic(); tilt(); depth(); previewList(); cursorTag();
  initNav();
  initTransitions();
  document.documentElement.classList.add('ready');
  ScrollTrigger.refresh();
  const first = firstPhotosReady();
  first.then(loadAhead); // the held photos start behind the curtain, as soon as the first screen is in
  await introVeil(first);
  heroIntro?.();
  loadAhead();
  registerWorker();
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

boot().catch((err) => {
  console.error(err);
  document.documentElement.classList.add('ready', 'failsafe');
  gsap.set('#veil', { display: 'none' });
  loadAhead();
});
