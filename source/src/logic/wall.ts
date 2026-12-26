import { Base, Logic, ok, range, rng, shuffle, soft } from './types';
/** 石垣：上下の継ぎ目がそろわないように石を並べる */
export interface WallState extends Base { W: number; trays: number[][]; laid: number[][]; crack: number | null }
export type WallMove = { t: 'lay'; w: number } | { t: 'back' };
export const joints = (row: number[]) => { let x = 0; return row.map((w) => (x += w)); };
export const curRow = (s: WallState) => { const i = s.laid.findIndex((r, k) => r.length < s.trays[k].length); return i < 0 ? s.laid.length : i; };
export const restOf = (s: WallState, r = curRow(s)) => { const t = (s.trays[r] || []).slice(); for (const w of s.laid[r] || []) t.splice(t.indexOf(w), 1); return t; };
const clash = (s: WallState, r: number, w: number) => { const x = s.laid[r].reduce((a, b) => a + b, 0) + w; return x < s.W && r > 0 && joints(s.laid[r - 1]).includes(x) ? x : null; };
function solve(s: WallState, budget = { n: 20000 }): number | null | undefined {
  const r = curRow(s); if (r >= s.trays.length) return null; if (budget.n-- < 0) return undefined;
  for (const w of [...new Set(restOf(s, r))]) {
    if (clash(s, r, w) !== null) continue;
    const laid = s.laid.map((q) => q.slice()); laid[r].push(w);
    if (solve({ ...s, laid }, budget) !== undefined) return w;
  }
  return undefined;
}
export const wall: Logic<WallState, WallMove> = {
  init(mode, seed) {
    const W = [8, 10, 12][mode], R = [3, 4, 5][mode], r = rng(seed + 13);
    for (;;) {
      const rows: number[][] = []; let guard = 0;
      while (rows.length < R && guard++ < 500) {
        const row: number[] = []; let left = W;
        while (left > 0) { const c = [2, 3, 4].filter((w) => w === left || left - w >= 2); const w = c[Math.floor(r() * c.length)]; row.push(w); left -= w; }
        const below = rows.length ? joints(rows[rows.length - 1]) : [];
        if (row.length >= 3 && new Set(row).size > 1 && !joints(row).some((x) => x < W && below.includes(x))) rows.push(row);
      }
      if (rows.length < R) continue;
      return { miss: 0, W, trays: rows.map((q) => shuffle(q, r)), laid: range(R).map(() => []), crack: null };
    }
  },
  apply(s, m) {
    const laid = s.laid.map((q) => q.slice());
    if (m.t === 'back') { for (let i = laid.length - 1; i >= 0; i--) if (laid[i].length) { laid[i].pop(); break; } return ok(s, { laid, crack: null }); }
    const r = curRow(s); if (r >= s.trays.length || !restOf(s, r).includes(m.w)) return s;
    const c = clash(s, r, m.w); if (c !== null) return soft(s, 'm.jointLine', { crack: c });
    laid[r].push(m.w);
    return ok(s, { laid, crack: null }, laid[r].length === s.trays[r].length ? 'm.rowDone' : undefined);
  },
  solved: (s) => curRow(s) >= s.trays.length,
  next(s) { const w = solve(s); return w === null ? null : w === undefined ? { t: 'back' } : { t: 'lay', w }; },
};
