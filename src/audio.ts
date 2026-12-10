// The sound of the bay: an opt-in loop of waves, made in the browser (no audio file, nothing recorded).
// Brown noise is shaped by two slow swells (the filter opens and the level rises as a wave comes in), and an
// analyser reads the level back so the lettering can move with what you hear (kinetic.ts, footer.ts).
// It never starts by itself: the nav button turns it on and off, and it pauses when the tab is hidden.
import { gsap } from 'gsap';
import { $, env, toast } from './core';
import { kin } from './kinetic';

export function bayAudio() {
  const btn = $<HTMLButtonElement>('#soundBtn'); if (!btn) return;
  const AC: typeof AudioContext | undefined = window.AudioContext || (window as any).webkitAudioContext;
  if (!AC) { btn.remove(); return; }

  let ctx: AudioContext | null = null, master: GainNode, analyser: AnalyserNode, data: Uint8Array<ArrayBuffer>;
  let on = false, told = false, off: number | undefined;

  const build = () => {
    ctx = new AC();
    const sr = ctx.sampleRate, fade = Math.floor(sr * 0.6), len = sr * 7 + fade;
    const buf = ctx.createBuffer(2, len, sr);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c); let last = 0;
      for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; }
      for (let i = 0; i < fade; i++) { const k = i / fade; d[i] = d[i] * k + d[len - fade + i] * (1 - k); } // seamless loop
    }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.loopEnd = (len - fade) / sr;

    const low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 520; low.Q.value = 0.5;
    const swell = ctx.createGain(); swell.gain.value = 0.5;
    const hiss = ctx.createBiquadFilter(); hiss.type = 'highpass'; hiss.frequency.value = 3200;
    const foam = ctx.createGain(); foam.gain.value = 0.03;
    master = ctx.createGain(); master.gain.value = 0;
    analyser = ctx.createAnalyser(); analyser.fftSize = 512;
    data = new Uint8Array(analyser.fftSize);

    // two slow swells that never line up: the sea
    const lfo = (hz: number, to: AudioParam, depth: number) => {
      const o = ctx!.createOscillator(); o.frequency.value = hz; const g = ctx!.createGain(); g.gain.value = depth;
      o.connect(g); g.connect(to); o.start();
    };
    lfo(0.085, low.frequency, 380); lfo(0.085, swell.gain, 0.34); lfo(0.031, swell.gain, 0.12); lfo(0.085, foam.gain, 0.025);
    src.connect(low); low.connect(swell); swell.connect(master);
    src.connect(hiss); hiss.connect(foam); foam.connect(master);
    master.connect(analyser); analyser.connect(ctx.destination);
    src.start();
  };

  // the level, read back each frame while the sound plays
  let level = 0;
  gsap.ticker.add(() => {
    if (!ctx || (!on && kin.amp < 0.003)) return;
    let sum = 0;
    if (on) {
      analyser.getByteTimeDomainData(data);
      for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
    }
    const rms = Math.sqrt(sum / data.length);
    const target = on ? Math.min(1, Math.max(0, (rms - 0.015) / 0.13)) : 0;
    level += (target - level) * (target > level ? 0.18 : 0.05);
    kin.amp = env.reduce ? 0 : level < 0.003 ? 0 : level;
  });

  const set = async (v: boolean) => {
    if (v === on) return;
    on = v;
    btn.setAttribute('aria-pressed', String(on));
    btn.setAttribute('aria-label', on ? 'Stop the sound of the bay' : 'Play the sound of the bay');
    document.documentElement.classList.toggle('is-listening', on);
    clearTimeout(off);
    if (on) {
      if (!ctx) build();
      await ctx!.resume();
      master.gain.cancelScheduledValues(ctx!.currentTime);
      master.gain.setTargetAtTime(0.55, ctx!.currentTime, 0.8);
      if (!told) { told = true; toast('The sound of the bay: waves, made in your browser. The big lettering moves with the swell.'); }
    } else if (ctx) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.35);
      off = window.setTimeout(() => ctx!.suspend(), 1500);
    }
  };
  btn.addEventListener('click', () => set(!on));
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (on) ctx.resume();
  });
}
