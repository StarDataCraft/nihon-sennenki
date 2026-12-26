import { Base, Logic, Mode, ok, range, rng, shuffle, soft } from './types';
/** 修復：かけらの縁と文様を見て、もとの場所へ戻す（火焔のかけら／金継ぎ） */
export interface RestoreState extends Base { n: number; seed: number; placed: boolean[]; rot: number[]; tray: number[]; needSeam: boolean; seam: string | null }
export type RestoreMove = { t: 'rot'; p: number } | { t: 'put'; p: number; slot: number } | { t: 'seam'; v: string };
export const makeRestore = (counts: [number, number, number], turn: (m: Mode) => boolean, needSeam: boolean): Logic<RestoreState, RestoreMove> => ({
  init(mode, seed) {
    const r = rng(seed), n = counts[mode];
    return { miss: 0, n, seed, placed: range(n).map(() => false), rot: range(n).map((i) => (turn(mode) ? 1 + Math.floor(r() * 3) * (i % 3 ? 1 : 0) + (i % 3 ? 0 : -1) : 0) % 4), tray: shuffle(range(n), r), needSeam, seam: null };
  },
  apply(s, m) {
    if (m.t === 'rot') { const rot = s.rot.slice(); rot[m.p] = (rot[m.p] + 1) % 4; return ok(s, { rot }); }
    if (m.t === 'seam') return s.placed.every(Boolean) ? ok(s, { seam: m.v }, 'm.seamDone') : s;
    if (s.placed[m.slot]) return s;
    if (m.p !== m.slot) return soft(s, 'm.edge');
    if (s.rot[m.p] !== 0) return soft(s, 'm.turn');
    const placed = s.placed.slice(); placed[m.p] = true;
    return ok(s, { placed }, placed.every(Boolean) ? 'm.allPieces' : 'm.fit');
  },
  solved: (s) => s.placed.every(Boolean) && (!s.needSeam || !!s.seam),
  next(s) {
    const p = s.tray.find((i) => !s.placed[i]);
    if (p === undefined) return s.needSeam && !s.seam ? { t: 'seam', v: 'gold' } : null;
    return s.rot[p] ? { t: 'rot', p } : { t: 'put', p, slot: p };
  },
});
