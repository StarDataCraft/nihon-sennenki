import { Base, Logic, ok, range, rng } from './types';
/** 水路：板をまわして、すべての田へ水を届ける。N1 E2 S4 W8 */
export interface WaterState extends Base { w: number; h: number; sol: number[]; rot: number[]; src: number; fields: number[]; order: number[] }
export type WaterMove = { t: 'rot'; i: number };
export const turnMask = (m: number, r: number) => { for (let i = 0; i < r; i++) m = ((m << 1) & 15) | (m >> 3); return m; };
const D = [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]];
export const maskAt = (s: WaterState, i: number) => turnMask(s.sol[i], s.rot[i]);
export function flow(s: WaterState): Set<number> {
  const got = new Set<number>();
  if (!(maskAt(s, s.src) & 1)) return got;
  const q = [s.src]; got.add(s.src);
  while (q.length) {
    const i = q.shift()!, x = i % s.w, y = (i / s.w) | 0, m = maskAt(s, i);
    for (const [dx, dy, a, b] of D) {
      const X = x + dx, Y = y + dy, j = Y * s.w + X;
      if (!(m & a) || X < 0 || Y < 0 || X >= s.w || Y >= s.h || got.has(j) || !(maskAt(s, j) & b)) continue;
      got.add(j); q.push(j);
    }
  }
  return got;
}
export const water: Logic<WaterState, WaterMove> = {
  init(mode, seed) {
    const [w, h] = ([[3, 3], [4, 4], [5, 5]] as const)[mode];
    const r = rng(seed + 7), sol = range(w * h).map(() => 0), src = mode === 0 ? 1 : 1 + Math.floor(r() * (w - 2));
    sol[src] = 1;
    const order = [src], stack = [src], seen = new Set([src]);
    while (stack.length) {
      const k = r() < 0.6 ? stack.length - 1 : Math.floor(r() * stack.length), i = stack[k], x = i % w, y = (i / w) | 0;
      const opt = D.filter(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < w && Y < h && !seen.has(Y * w + X); });
      const cnt = [1, 2, 4, 8].filter((b) => sol[i] & b).length;
      if (!opt.length || cnt >= 3) { stack.splice(k, 1); continue; }
      const [dx, dy, a, b] = opt[Math.floor(r() * opt.length)], j = (y + dy) * w + x + dx;
      sol[i] |= a; sol[j] |= b; seen.add(j); order.push(j); stack.push(j);
    }
    const fields = order.filter((i) => i !== src && [1, 2, 4, 8].filter((b) => sol[i] & b).length === 1);
    let s: WaterState = { miss: 0, w, h, sol, src, fields, order, rot: sol.map(() => Math.floor(r() * 4)) };
    if (water.solved(s)) s = { ...s, rot: s.rot.map((v) => (v + 1) % 4) };
    return s;
  },
  apply(s, m) {
    const rot = s.rot.slice(); rot[m.i] = (rot[m.i] + 1) % 4;
    const a = flow(s), t = ok(s, { rot }), b = flow(t);
    const gain = s.fields.filter((f) => b.has(f)).length - s.fields.filter((f) => a.has(f)).length;
    return { ...t, msg: gain > 0 ? 'm.waterIn' : undefined };
  },
  solved(s) { const f = flow(s); return s.fields.every((i) => f.has(i)); },
  next(s) {
    if (water.solved(s)) return null;
    const i = s.order.find((k) => s.sol[k] !== 0 && maskAt(s, k) !== s.sol[k]);
    return i === undefined ? null : { t: 'rot', i };
  },
};
