import { Base, Logic, ok } from './types';
/** しつらえ：いくつかの選択を組み合わせて一つの場をつくる（借景の庭／一服の茶） */
export interface ArrangeState extends Base { v: Record<string, number>; touched: string[]; done: boolean; keys: string[] }
export type ArrangeMove = { t: 'set'; k: string; v: number } | { t: 'done' };
export const makeArrange = (keys: string[][], init: Record<string, number>, example: Record<string, number>, need: number): Logic<ArrangeState, ArrangeMove> => ({
  init: (mode) => ({ miss: 0, v: { ...init }, touched: [], done: false, keys: keys[mode] }),
  apply(s, m) {
    if (m.t === 'set') return ok(s, { v: { ...s.v, [m.k]: m.v }, touched: s.touched.includes(m.k) ? s.touched : [...s.touched, m.k] });
    return s.touched.length >= Math.min(need, s.keys.length) ? ok(s, { done: true }) : { ...s, msg: 'm.tryMore' };
  },
  solved: (s) => s.done,
  next(s) { if (s.done) return null; const k = s.keys.find((x) => !s.touched.includes(x)); return k ? { t: 'set', k, v: example[k] } : { t: 'done' }; },
});
/** 借景：生垣が町なみを隠し、なお山を残しているか */
export const viewOf = (v: Record<string, number>) => { const townTop = 2 + (v.seat === 2 ? 1 : 0), hill = 4; const eff = v.hedge; return { town: eff < townTop, hill: eff < hill, linked: eff >= townTop && eff < hill }; };
