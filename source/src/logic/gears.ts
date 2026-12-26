import { Base, Logic, ok, range, rng, soft } from './types';
/** からくり：歯車のかみ合いと、まわる向きを確かめる */
export interface GearState extends Base { r0: number; dist: number[]; put: (number | null)[]; sizes: number[]; sol: number[]; wind: number; run: boolean }
export type GearMove = { t: 'gear'; i: number; r: number } | { t: 'wind'; v: number } | { t: 'run' };
export const chain = (s: GearState) => [s.r0, ...s.put];
export const meshed = (s: GearState) => { const c = chain(s); return s.dist.map((d, i) => c[i] != null && c[i + 1] != null && (c[i] as number) + (c[i + 1] as number) === d); };
export const wheelDir = (s: GearState) => s.wind * (s.put.length % 2 ? -1 : 1);
export const gears: Logic<GearState, GearMove> = {
  init(mode, seed) {
    const r = rng(seed + 29), n = [2, 3, 4][mode], sizes = [18, 26, 34], r0 = 26;
    let sol: number[]; do sol = range(n).map(() => sizes[Math.floor(r() * 3)]); while (new Set(sol).size < 2);
    const c = [r0, ...sol];
    return { miss: 0, r0, sizes, sol, dist: sol.map((v, i) => c[i] + v), put: range(n).map(() => null), wind: 0, run: false };
  },
  apply(s, m) {
    if (m.t === 'gear') { const put = s.put.slice(); put[m.i] = m.r; const t = { ...s, put }; const g = meshed(t)[m.i]; return g ? ok(s, { put, run: false }, 'm.mesh') : { ...s, put, run: false, msg: (chain(t)[m.i] ?? 0) + m.r > s.dist[m.i] ? 'm.tooBig' : 'm.gap', miss: s.miss + 1 }; }
    if (m.t === 'wind') return ok(s, { wind: m.v, run: false });
    if (!meshed(s).every(Boolean)) return soft(s, 'm.notLinked');
    if (!s.wind) return { ...s, msg: 'm.needWind' };
    return wheelDir(s) === 1 ? ok(s, { run: true }, 'm.walks') : soft(s, 'm.backward');
  },
  solved: (s) => s.run,
  next(s) {
    if (s.run) return null;
    const i = s.sol.findIndex((v, k) => s.put[k] !== v); if (i >= 0) return { t: 'gear', i, r: s.sol[i] };
    const w = s.put.length % 2 ? -1 : 1; return s.wind !== w ? { t: 'wind', v: w } : { t: 'run' };
  },
};
