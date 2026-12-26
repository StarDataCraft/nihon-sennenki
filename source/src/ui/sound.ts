import { settings } from '../modules/AccessibilitySettings';
let ac: AudioContext | null = null;
const ctx = () => { if (!settings().sound) return null; try { const C = window.AudioContext || (window as any).webkitAudioContext; if (!C) return null; ac = ac || new C(); if (ac.state === 'suspended') void ac.resume(); return ac; } catch { return null; } };
function tone(f: number, at: number, len: number, vol: number, type: OscillatorType = 'sine', bend = 0) { const c = ctx(); if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (bend) o.frequency.exponentialRampToValueAtTime(bend, t + len * 0.6); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + 0.02); }
export const sfx = {
  fit: () => { tone(660, 0, 0.12, 0.08, 'triangle'); tone(990, 0.07, 0.22, 0.06, 'sine'); }, soft: () => tone(240, 0, 0.12, 0.05, 'sine'), tap: () => tone(420, 0, 0.05, 0.035, 'triangle'),
  done: () => [523, 587, 784, 880, 1047].forEach((f, i) => tone(f, i * 0.13, 0.9, 0.06, 'sine')),
  bell: (hz: number) => { [1, 2.4, 3.9, 5.2].forEach((k, i) => tone(hz * k, 0, 1.8 / (i + 1), 0.13 / (i * 1.6 + 1), 'sine')); },
  don: (at = 0) => tone(150, at, 0.42, 0.42, 'sine', 62), ka: (at = 0) => { tone(1250, at, 0.06, 0.16, 'square'); tone(820, at, 0.09, 0.12, 'triangle'); },
};
export const beatSound = (b: string, at = 0) => { if (b === 'don') sfx.don(at); else if (b === 'ka') sfx.ka(at); else { sfx.don(at); sfx.don(at + 0.16); } };
