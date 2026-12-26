import { settings } from '../modules/AccessibilitySettings';
/** 陶片の音。すべてその場で合成する */
let ac: AudioContext | null = null;
const ctx = () => { if (!settings().sound) return null; try { const C = window.AudioContext || (window as any).webkitAudioContext; if (!C) return null; ac = ac || new C(); if (ac.state === 'suspended') void ac.resume(); return ac; } catch { return null; } };
function ping(f: number, at: number, len: number, vol: number) { const c = ctx(); if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + 0.02); }
function grit(at: number, len: number, vol: number, f: number) { const c = ctx(); if (!c) return; const n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 1.4; g.gain.value = vol; s.connect(q).connect(g).connect(c.destination); s.start(c.currentTime + at); }
const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
export const ksfx = {
  pick: () => { ping(1850, 0, 0.09, 0.03); grit(0, 0.05, 0.05, 3000); }, put: () => { ping(420, 0, 0.07, 0.05); grit(0, 0.06, 0.1, 900); }, turn: () => grit(0, 0.09, 0.09, 1800),
  /** つながるほど、澄んで高くなる */
  join: (k: number) => { const f = PENTA[Math.min(k, 9)]; grit(0, 0.03, 0.16, 4200); ping(f * 2, 0, 0.9, 0.09); ping(f * 5.4, 0, 0.35, 0.035); ping(f * 3.01, 0.01, 0.5, 0.03); }, tape: () => grit(0, 0.16, 0.13, 5200), no: () => { ping(260, 0, 0.12, 0.05); ping(250, 0.09, 0.12, 0.035); },
  rub: (p: number) => { grit(0, 0.05, 0.03, 6000); ping(PENTA[Math.floor(p * 9.99)] * 2, 0, 0.35, 0.022); }, whole: () => [0, 2, 4, 5, 7, 9].forEach((k, i) => { ping(PENTA[k], i * 0.11, 1.6, 0.06); ping(PENTA[k] * 2, i * 0.11, 0.9, 0.025); }), bell: () => { [1, 2.76, 5.4].forEach((k, i) => ping(620 * k, 0, 2 / (i + 1), 0.08 / (i + 1))); },
};
