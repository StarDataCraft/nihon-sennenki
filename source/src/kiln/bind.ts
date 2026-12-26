import { range, rng, shuffle } from '../logic/types'; import type { Break } from './fracture';
/** 本組み：漆が固まるまで、二つのとなりに支えられた片だけが自分で立つ。
 *  支えの足りない片は紙で留める。紙の枚数には限りがあり、支えがふえれば回収できる。 */
export interface Bind { ids: number[]; nb: number[][]; tape: number; under: [number, number][] }
const bit = (i: number) => 1 << i;
export const countBits = (x: number) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
/** いま紙で留まっている片（最初の一片は台にのるので数えない） */
export const taped = (g: Bind, order: number[]) => { const m = order.reduce((a, i) => a | bit(i), 0); return order.slice(1).filter((i) => g.nb[i].filter((j) => m & bit(j)).length < 2); };
const need = (g: Bind, m: number, first: number) => { let c = 0; for (let i = 0; i < g.ids.length; i++) if (m & bit(i) && i !== first) { let k = 0; for (const j of g.nb[i]) if (m & bit(j)) k++; if (k < 2) c++; } return c; };
export type Why = 'ok' | 'far' | 'tape' | 'under';
export function canPut(g: Bind, order: number[], i: number): Why { if (!order.length) return 'ok'; if (!g.nb[i].some((j) => order.includes(j))) return 'far'; if (g.under.some(([lo, hi]) => lo === i && order.includes(hi))) return 'under'; return taped(g, [...order, i]).length > g.tape ? 'tape' : 'ok'; }
/** 最初の一片ごとに、残りの紙で最後まで組めるかを調べる */
export function solver(g: Bind) {
  const n = g.ids.length, full = bit(n) - 1, memo = range(n).map(() => new Map<number, boolean>()), prob = range(n).map(() => new Map<number, number>());
  const moves = (m: number, f: number) => range(n).filter((i) => !(m & bit(i)) && g.nb[i].some((j) => m & bit(j)) && !g.under.some(([lo, hi]) => lo === i && m & bit(hi)) && need(g, m | bit(i), f) <= g.tape);
  const can = (m: number, f: number): boolean => { if (m === full) return true; const k = memo[f].get(m); if (k !== undefined) return k; const v = moves(m, f).some((i) => can(m | bit(i), f)); memo[f].set(m, v); return v; };
  const p = (m: number, f: number): number => { if (m === full) return 1; const k = prob[f].get(m); if (k !== undefined) return k; const a = moves(m, f), v = a.length ? a.reduce((s, i) => s + p(m | bit(i), f), 0) / a.length : 0; prob[f].set(m, v); return v; };
  const mask = (o: number[]) => o.reduce((a, i) => a | bit(i), 0);
  return { possible: (o: number[]) => (o.length ? can(mask(o), o[0]) : range(n).some((i) => can(bit(i), i))), next: (o: number[]): number | null => (o.length ? moves(mask(o), o[0]).find((i) => can(mask(o) | bit(i), o[0])) ?? null : range(n).find((i) => can(bit(i), i)) ?? null),
    /** なにも考えずに置いたとき、最後まで組める割合。手ごたえの目安 */
    luck: () => range(n).reduce((s, i) => s + p(bit(i), i), 0) / n };
}
/** 手ごたえを、実際に数えた「でたらめでも組める割合」で合わせる */
export const LUCK = [0.6, 0.25, 0.07];
export function makeBind(b: Break, level: 0 | 1 | 2, seed: number, skip: number[] = []): Bind {
  const ids = b.shards.map((s) => s.id).filter((i) => !skip.includes(i)), ix = new Map(ids.map((v, k) => [v, k])), nb = ids.map((i) => b.shards[i].nb.filter((j) => ix.has(j)).map((j) => ix.get(j)!));
  let g: Bind = { ids, nb, tape: 0, under: [] }; while (!solver(g).possible([])) g = { ...g, tape: g.tape + 1 };
  // 必ず通る道を一つ決め、その順に矛盾しない「割れ口の上下」だけを足す
  const r = rng(seed * 17 + 5), sv = solver(g), o: number[] = [Math.floor(r() * ids.length)]; if (!sv.possible(o)) o[0] = sv.next([])!;
  while (o.length < ids.length) { const c = nb.map((_, i) => i).filter((i) => !o.includes(i) && canPut(g, o, i) === 'ok' && sv.possible([...o, i])); o.push(c[Math.floor(r() * c.length)]); }
  const all = shuffle(nb.flatMap((q, i) => q.filter((j) => o.indexOf(i) < o.indexOf(j)).map((j): [number, number] => [i, j])), r);
  let best = g, gap = 9; for (const extra of level === 0 ? [1, 0] : [0]) for (const f of [0.1, 0.18, 0.26, 0.34, 0.45]) { const t = { ...g, tape: g.tape + extra, under: all.slice(0, Math.round(all.length * f)) }, d = Math.abs(solver(t).luck() - LUCK[level]); if (d < gap) { gap = d; best = t; } }
  return best;
}
