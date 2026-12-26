import { Base, Logic, ok, soft } from './types';
/** 未来の町：住む人の「歩ける距離」と水の低い土地から考える。答えは一つではない */
export const W = 5, H = 5;
export interface House { i: number; who: string; needs: string[] }
export interface TownState extends Base { houses: House[]; river: number[]; low: number[]; facs: string[]; at: Record<string, number>; reach: number }
export type TownMove = { t: 'put'; f: string; i: number } | { t: 'rm'; f: string };
export const dist = (a: number, b: number) => Math.abs((a % W) - (b % W)) + Math.abs(((a / W) | 0) - ((b / W) | 0));
const SAFE = ['clinic', 'hall'];
const MAPS: { river: number[]; low: number[]; houses: [number, string][] }[] = [
  { river: [4, 9, 14, 19, 24], low: [3, 8, 13, 18, 23], houses: [[0, 'elder'], [12, 'child'], [20, 'worker'], [7, 'newcomer']] },
  { river: [20, 21, 22, 23, 24], low: [15, 16, 17, 18, 19], houses: [[1, 'elder'], [8, 'child'], [10, 'worker'], [13, 'newcomer']] },
];
const NEED: Record<string, string[][]> = { elder: [['bench', 'clinic'], ['bench', 'clinic', 'shop'], ['bench', 'clinic', 'shop']], child: [['park'], ['park', 'shop'], ['park', 'hall']], worker: [['bench'], ['bus', 'park'], ['bus', 'shop']], newcomer: [['park'], ['bus', 'clinic'], ['hall', 'bus', 'bench']] };
export const met = (s: TownState, h: House, f: string) => s.at[f] != null && dist(h.i, s.at[f]) <= s.reach;
export const lowBad = (s: TownState, f: string) => SAFE.includes(f) && s.at[f] != null && s.low.includes(s.at[f]);
const canUse = (s: TownState, i: number) => !s.river.includes(i) && !s.houses.some((h) => h.i === i);
const good = (s: TownState, f: string, i: number) => canUse(s, i) && !(SAFE.includes(f) && s.low.includes(i)) && s.houses.every((h) => !h.needs.includes(f) || dist(h.i, i) <= s.reach);
export function plan(s: TownState): Record<string, number> | null {
  const go = (k: number, used: Set<number>, out: Record<string, number>): Record<string, number> | null => {
    if (k >= s.facs.length) return out;
    const f = s.facs[k], c: number[] = []; for (let i = 0; i < W * H; i++) if (good(s, f, i) && !used.has(i)) c.push(i);
    c.sort((a, b) => (s.at[f] === a ? -1 : 0) - (s.at[f] === b ? -1 : 0));
    for (const i of c) { const r = go(k + 1, new Set([...used, i]), { ...out, [f]: i }); if (r) return r; }
    return null;
  };
  return go(0, new Set(), {});
}
export const town: Logic<TownState, TownMove> = {
  init(mode, seed) {
    for (let q = 0; ; q++) {
      const m = MAPS[(seed + q) % MAPS.length], hs = m.houses.slice(0, [3, 4, 4][mode]);
      const houses = hs.map(([i, who]) => ({ i, who, needs: NEED[who][mode] }));
      const facs = [...new Set(houses.flatMap((h) => h.needs))];
      for (const reach of [3, 4, 5]) { const s: TownState = { miss: 0, houses, river: m.river, low: m.low, facs, at: {}, reach }; if (plan(s)) return s; }
    }
  },
  apply(s, m) {
    const at = { ...s.at };
    if (m.t === 'rm') { delete at[m.f]; return ok(s, { at }); }
    if (!canUse(s, m.i)) return { ...s, msg: s.river.includes(m.i) ? 'm.riverHere' : 'm.houseHere' };
    for (const f of Object.keys(at)) if (at[f] === m.i) delete at[f];
    at[m.f] = m.i; const t = { ...s, at };
    if (lowBad(t, m.f)) return soft(s, 'm.lowLand', { at });
    const who = s.houses.filter((h) => h.needs.includes(m.f)), n = who.filter((h) => met(t, h, m.f)).length;
    return n === who.length ? ok(s, { at }, 'm.everyone') : soft(s, n ? 'm.someFar' : 'm.allFar', { at });
  },
  solved: (s) => s.facs.every((f) => !lowBad(s, f)) && s.houses.every((h) => h.needs.every((f) => met(s, h, f))),
  next(s) {
    if (town.solved(s)) return null;
    const p = plan(s)!; const f = s.facs.find((k) => s.at[k] !== p[k] && !Object.entries(s.at).some(([g, i]) => g !== k && i === p[k])) ?? s.facs.find((k) => s.at[k] !== p[k])!;
    return { t: 'put', f, i: p[f] };
  },
};
