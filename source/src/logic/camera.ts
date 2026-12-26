import { Base, Logic, ok, rng, shuffle, soft } from './types';
/** 暗箱：レンズと像の関係を、手で動かして確かめる */
export interface CamState extends Base { subj: string[]; i: number; screen: number; ap: number; shots: string[] }
export type CamMove = { t: 'screen'; d: number } | { t: 'ap'; v: number } | { t: 'shoot' };
/** 近いものほど、像は遠くに結ぶ（1/f = 1/u + 1/v） */
export const FOCUS: Record<string, number> = { hill: 2, house: 4, person: 6, flower: 9 };
export const blurOf = (s: CamState) => { const t = FOCUS[s.subj[s.i]]; return t == null ? 0 : Math.abs(s.screen - t) * [1.7, 1.2, 0.7][s.ap]; };
export const camera: Logic<CamState, CamMove> = {
  init(mode, seed) { const L = shuffle(['house', 'person', 'flower', 'hill'], rng(seed + 31)); return { miss: 0, subj: L.slice(0, [1, 2, 3][mode]), i: 0, screen: seed % 2 ? 0 : 10, ap: 0, shots: [] }; },
  apply(s, m) {
    if (s.i >= s.subj.length) return s;
    if (m.t === 'screen') { const screen = Math.max(0, Math.min(10, s.screen + m.d)); const n = { ...s, screen }; return ok(s, { screen }, blurOf(n) === 0 ? 'm.sharp' : undefined); }
    if (m.t === 'ap') return ok(s, { ap: m.v });
    const off = Math.abs(s.screen - FOCUS[s.subj[s.i]]);
    if (off > (s.ap === 2 ? 1 : 0)) return soft(s, 'm.blurry');
    return ok(s, { shots: [...s.shots, s.subj[s.i]], i: s.i + 1 }, 'm.shot');
  },
  solved: (s) => s.i >= s.subj.length,
  next(s) { if (s.i >= s.subj.length) return null; const d = FOCUS[s.subj[s.i]] - s.screen; return d ? { t: 'screen', d: Math.sign(d) } : { t: 'shoot' }; },
};
