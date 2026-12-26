import { Base, Logic, ok, range, rng, soft } from './types';
/** 和算：折る・借りるという手の動きから、式より先に関係を見つける */
export interface Step { k: 'fold' | 'tawara'; area?: number; top?: number; bottom?: number }
export interface WasanState extends Base { steps: Step[]; i: number; folded: boolean[]; flipped: boolean; n: number }
export type WasanMove = { t: 'fold'; i: number } | { t: 'area'; v: number } | { t: 'flip' } | { t: 'count'; d: number } | { t: 'check' };
export const answer = (q: Step) => (q.k === 'fold' ? q.area! / 2 : ((q.top! + q.bottom!) * (q.bottom! - q.top! + 1)) / 2);
export const wasan: Logic<WasanState, WasanMove> = {
  init(mode, seed) {
    const r = rng(seed + 23), a = [16, 20, 12][Math.floor(r() * 3)], b = Math.floor(r() * 2);
    const steps: Step[] = [{ k: 'fold', area: a }, mode === 0 ? { k: 'tawara', top: 1, bottom: 4 + b } : mode === 1 ? { k: 'tawara', top: 1, bottom: 6 + b } : { k: 'tawara', top: 3, bottom: 8 + b }];
    if (mode === 2) steps.splice(1, 0, { k: 'fold', area: a / 2 });
    return { miss: 0, steps, i: 0, folded: range(4).map(() => false), flipped: false, n: 0 };
  },
  apply(s, m) {
    const q = s.steps[s.i]; if (!q) return s;
    const nextQ = { i: s.i + 1, folded: range(4).map(() => false), flipped: false, n: 0 };
    if (m.t === 'fold') { const folded = s.folded.slice(); folded[m.i] = !folded[m.i]; return ok(s, { folded }, folded.every(Boolean) ? 'm.covered' : undefined); }
    if (m.t === 'flip') return ok(s, { flipped: !s.flipped }, s.flipped ? undefined : 'm.borrowed');
    if (m.t === 'count') return ok(s, { n: Math.max(0, Math.min(99, s.n + m.d)) });
    if (m.t === 'area') return m.v === answer(q) ? ok(s, nextQ, 'm.foundRel') : soft(s, 'm.foldAll');
    return s.n === answer(q) ? ok(s, nextQ, 'm.foundRel') : soft(s, s.flipped ? 'm.halfOf' : 'm.tryBorrow');
  },
  solved: (s) => s.i >= s.steps.length,
  next(s) {
    const q = s.steps[s.i]; if (!q) return null;
    if (q.k === 'fold') { const i = s.folded.findIndex((x) => !x); return i >= 0 ? { t: 'fold', i } : { t: 'area', v: answer(q) }; }
    if (!s.flipped) return { t: 'flip' };
    const d = answer(q) - s.n; return d ? { t: 'count', d: Math.abs(d) >= 5 ? Math.sign(d) * 5 : Math.sign(d) } : { t: 'check' };
  },
};
