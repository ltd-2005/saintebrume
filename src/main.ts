import './styles/main.css';
import './styles/fx.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initNav, initScroll, initTheme, initTransitions, introVeil } from './core';
import { counters, lightText, reveals, splitHeadings } from './reveal';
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
  reveals();
  counters();
  S.shapes(); S.trails(); S.cine(); S.imgScroll(); S.drift(); S.marquee(); S.deepZones(); notePages(); S.chapterIndex(); S.menuPreview();
  footer();
  depthLayers(); kinetic(); bayAudio(); printLens();
  S.share(); S.accordions(); S.filters(); S.tickets(); S.forms(); S.months();
  magnetic(); tilt(); depth(); previewList(); cursorTag();
  initNav();
  initTransitions();
  document.documentElement.classList.add('ready');
  ScrollTrigger.refresh();
  await introVeil(firstPhotosReady());
  heroIntro?.();
  loadAhead();
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

boot().catch((err) => {
  console.error(err);
  document.documentElement.classList.add('ready', 'failsafe');
  gsap.set('#veil', { display: 'none' });
  loadAhead();
});
