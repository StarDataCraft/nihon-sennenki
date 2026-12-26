import { Base, Logic, ok, range, rng, shuffle } from './types';
/** 文様：まわりのつながりから、欠けた一枚の種類と向きを見つける */
export interface Cell { k: number; r: number }
export interface MotifState extends Base { n: number; sol: Cell[]; cur: (Cell | null)[]; holes: number[]; kinds: number[] }
export type MotifMove = { t: 'set'; i: number; k: number } | { t: 'rot'; i: number };
export const motif: Logic<MotifState, MotifMove> = {
  init(mode, seed) {
    const n = 4, r = rng(seed + 11);
    // 2×2で一つの円花になる単位を、二種類交互に並べる
    const sol = range(n * n).map((i) => { const x = i % n, y = (i / n) | 0; const R = [[0, 1], [3, 2]][y % 2][x % 2]; return { k: (((x >> 1) + (y >> 1)) % 2) as number, r: R }; });
    const holes = shuffle(range(n * n), r).slice(0, [3, 5, 8][mode]);
    return { miss: 0, n, sol, cur: sol.map((c, i) => (holes.includes(i) ? null : c)), holes, kinds: mode === 0 ? [0, 1] : [0, 1, 2] };
  },
  apply(s, m) {
    const cur = s.cur.slice(), c = cur[m.i];
    if (!s.holes.includes(m.i)) return s;
    if (m.t === 'set') cur[m.i] = { k: m.k, r: c ? c.r : 0 }; else { if (!c) return s; cur[m.i] = { k: c.k, r: (c.r + 1) % 4 }; }
    const hit = cur[m.i]!.k === s.sol[m.i].k && cur[m.i]!.r === s.sol[m.i].r;
    return hit ? ok(s, { cur }, 'm.patternOn') : { ...s, cur, msg: undefined, miss: m.t === 'set' ? s.miss : s.miss + 0.5 };
  },
  solved: (s) => s.holes.every((i) => s.cur[i] && s.cur[i]!.k === s.sol[i].k && s.cur[i]!.r === s.sol[i].r),
  next(s) {
    for (const i of s.holes) { const c = s.cur[i], w = s.sol[i]; if (!c || c.k !== w.k) return { t: 'set', i, k: w.k }; if (c.r !== w.r) return { t: 'rot', i }; }
    return null;
  },
};
