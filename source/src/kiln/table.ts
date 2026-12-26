import { range, rng, shuffle } from '../logic/types'; import { Break, inside, P, Shard } from './fracture';
/** 仮組みの台。かたまりごとに「元の器の中心がどこにあり、どちらを向いているか」だけを持つ。
 *  同じ器の二つのかたまりは、中心と向きが重なったとき、ぴたりと合う。 */
export interface Group { x: number; y: number; rot: number; ids: number[]; m: 0 | 1 } // m=1 は、まぎれこんだ別の器
export interface Table { g: Group[] }
export const VW = 440, VH = 560;
export const turn = (p: P, rot: number): P => { const a = (rot * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
export const mid = (g: Group, sh: Shard[]): P => { let x = 0, y = 0; for (const i of g.ids) { x += sh[i].c[0]; y += sh[i].c[1]; } return [x / g.ids.length, y / g.ids.length]; };
export const where = (g: Group, sh: Shard[]): P => { const c = turn(mid(g, sh), g.rot); return [g.x + c[0], g.y + c[1]]; };
export const setMid = (g: Group, sh: Shard[], q: P): Group => { const c = turn(mid(g, sh), g.rot); return { ...g, x: q[0] - c[0], y: q[1] - c[1] }; };
export const rotate = (g: Group, sh: Shard[], by: number): Group => setMid({ ...g, rot: (g.rot + by + 8) % 8 }, sh, where(g, sh));
/** まわす角度の刻み。ゆったりは向きがそろっている */
export const STEP = [0, 2, 1];
export function deal(main: Break, mate: Break | null, lv: 0 | 1 | 2, seed: number, skip: number[], decoys: number[], w: number, h: number): Table {
  const r = rng(seed * 3 + 11), L: { m: 0 | 1; id: number }[] = shuffle([...main.shards.filter((s) => !skip.includes(s.id)).map((s) => ({ m: 0 as const, id: s.id })), ...decoys.map((id) => ({ m: 1 as const, id }))], r);
  const cols = Math.max(3, Math.round(Math.sqrt((L.length * w) / h))), rows = Math.ceil(L.length / cols);
  return { g: L.map(({ m, id }, i): Group => { const sh = (m ? mate! : main).shards, rot = lv === 0 ? 0 : Math.floor(r() * (8 / STEP[lv])) * STEP[lv]; return setMid({ x: 0, y: 0, rot, ids: [id], m }, sh, [((i % cols) + 0.5 + (r() - 0.5) * 0.16) * (w / cols) - w / 2, (Math.floor(i / cols) + 0.5 + (r() - 0.5) * 0.16) * (h / rows) - h / 2]); }) };
}
const touch = (a: Group, b: Group, sh: Shard[]) => a.ids.some((i) => sh[i].nb.some((j) => b.ids.includes(j)));
/** となり合う片どうしが、許す距離の中で合っているか */
export const fits = (a: Group, b: Group, sh: Shard[], tol: number) => a.m === b.m && a.rot === b.rot && Math.hypot(a.x - b.x, a.y - b.y) <= tol && touch(a, b, sh);
/** k番目のかたまりを、合うところへ寄せて一つにする。続けて合えば、続けてつながる */
export function snap(t: Table, k: number, br: (m: 0 | 1) => Shard[], tol: number): { t: Table; k: number; joined: number[] } {
  let g = t.g.slice(), me = g[k]; const joined: number[] = [];
  for (;;) { const c = g.map((o, i) => ({ o, i, d: Math.hypot(o.x - me.x, o.y - me.y) })).filter(({ o }) => o !== me && fits(me, o, br(me.m), joined.length ? 9 : tol)).sort((a, b) => a.d - b.d)[0]; if (!c) break; const big = c.o.ids.length >= me.ids.length ? c.o : me, n: Group = { ...big, ids: [...me.ids, ...c.o.ids] }; joined.push(...c.o.ids); g = g.filter((o) => o !== me && o !== c.o); g.push(n); me = n; }
  return { t: { g }, k: g.indexOf(me), joined };
}
export const whole = (t: Table, m: 0 | 1, n: number) => t.g.some((g) => g.m === m && g.ids.length === n);
/** 押した場所の片。小さなかたまりほど上にある */
export const layer = (t: Table) => t.g.map((_, i) => i).sort((a, b) => t.g[b].ids.length - t.g[a].ids.length || a - b);
export function hit(t: Table, q: P, br: (m: 0 | 1) => Shard[], slop = 0): number { const L = layer(t).reverse(); for (const i of L) { const g = t.g[i], p = turn([q[0] - g.x, q[1] - g.y], 8 - g.rot); if (g.ids.some((j) => inside(p, br(g.m)[j].poly))) return i; } if (slop) { let best = -1, d = slop; for (const i of L) { const g = t.g[i], p = turn([q[0] - g.x, q[1] - g.y], 8 - g.rot); for (const j of g.ids) for (const v of br(g.m)[j].poly) { const e = Math.hypot(v[0] - p[0], v[1] - p[1]); if (e < d) { d = e; best = i; } } } return best; } return -1; }
/** 台を片づける：大きなかたまりを上に、残りを下に並べる */
export function tidy(t: Table, br: (m: 0 | 1) => Shard[], w: number, h: number): Table { const L = layer(t), top = t.g[L[0]].ids.length > 1 ? L[0] : -1, rest = L.filter((i) => i !== top).reverse(), H0 = top < 0 ? 0 : Math.min(h * 0.55, 316), wide = w > h * 1.1; const W = wide && top >= 0 ? w - 330 : w, X0 = wide && top >= 0 ? -w / 2 + 330 : -w / 2, Y0 = wide ? -h / 2 : -h / 2 + H0, HH = h / 2 - Y0; const cols = Math.max(2, Math.round(Math.sqrt((rest.length * W) / HH) * 1.05)), rows = Math.ceil(rest.length / cols) || 1;
  return { g: t.g.map((g, i) => { const sh = br(g.m); if (i === top) return { ...g, x: wide ? -w / 2 + 162 : 0, y: wide ? 0 : -h / 2 + 158 }; const k = rest.indexOf(i); return setMid(g, sh, [X0 + ((k % cols) + 0.5) * (W / cols), Y0 + (Math.floor(k / cols) + 0.5) * (HH / rows)]); }) }; }
/** 台の外へ出さない */
export const keep = (g: Group, sh: Shard[], w: number, h: number): Group => { const [x, y] = where(g, sh), q: P = [Math.max(-w / 2 + 24, Math.min(w / 2 - 24, x)), Math.max(-h / 2 + 24, Math.min(h / 2 - 24, y))]; return q[0] === x && q[1] === y ? g : setMid(g, sh, q); };
/** 次に合わせるとよい二つ（ヒント用）。いちばん大きなかたまりから育てる */
export function pair(t: Table, sh: Shard[]): [number, number] | null { const L = layer(t).filter((i) => t.g[i].m === 0); for (const a of L) for (const b of L) if (a !== b && touch(t.g[a], t.g[b], sh)) return [a, b]; return null; }
export const joinPair = (t: Table, [a, b]: [number, number], br: (m: 0 | 1) => Shard[]) => { const g = t.g.slice(); g[b] = { ...g[b], x: g[a].x, y: g[a].y, rot: g[a].rot }; return snap({ g }, b, br, 5); };
export const pickDecoys = (mate: Break, n: number, must: number | null, seed: number) => { const a = shuffle(range(mate.shards.length).filter((i) => i !== must), rng(seed + 3)); return (must == null ? a : [must, ...a]).slice(0, n); };
