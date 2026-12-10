// The print screen: photos in cards carry a faint halftone screen (fx.css). It opens in a soft circle around the
// cursor, so the photo you point at prints clean. The circle's radius is eased in CSS; only its centre is set here.
import { $$, env } from './core';

export function printLens() {
  if (!env.fine || env.reduce) return;
  $$('.rcard-ph .pic, .acard-ph .pic, .sum-i .pic, .band-i .pic').forEach((pic) => {
    let raf = 0, x = 0, y = 0, r: DOMRect;
    const paint = () => { raf = 0; pic.style.setProperty('--hx', `${x - r.left}px`); pic.style.setProperty('--hy', `${y - r.top}px`); };
    pic.addEventListener('pointerenter', (e) => { r = pic.getBoundingClientRect(); x = e.clientX; y = e.clientY; paint(); });
    pic.addEventListener('pointermove', (e) => { r = pic.getBoundingClientRect(); x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  });
}
