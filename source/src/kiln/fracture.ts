import { range, rng } from '../logic/types';
/** 器の割れ方をつくる。半径150の円を、となりと完全にかみ合う破片に分ける */
export type P = [number, number];
export const R = 150;
export interface Shard { id: number; poly: P[]; c: P; r: number; nb: number[] }
export interface Seam { a: number; b: number; line: P[] }
export interface Break { shards: Shard[]; seams: Seam[] }
type E = { p: P; n: number }; // n = この頂点から始まる辺の相手（-1 は縁）
export const inside = (q: P, poly: P[]) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [x, y] = poly[j]; if (b > q[1] !== y > q[1] && q[0] < ((x - a) * (q[1] - b)) / (y - b) + a) c = !c; } return c; };
const area = (p: P[]) => p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0) / 2;
const centroid = (p: P[]): P => { const A = area(p); let x = 0, y = 0; p.forEach(([a, b], i) => { const [c, d] = p[(i + 1) % p.length], k = a * d - c * b; x += (a + c) * k; y += (b + d) * k; }); return [x / (6 * A), y / (6 * A)]; };
function cells(seeds: P[]): E[][] {
  const M = 96, disc = range(M).map((i): E => ({ p: [Math.cos((i / M) * 2 * Math.PI) * R, Math.sin((i / M) * 2 * Math.PI) * R], n: -1 }));
  return seeds.map((s, i) => { let poly = disc.slice(); seeds.forEach((o, j) => { if (j === i) return; const mx = (s[0] + o[0]) / 2, my = (s[1] + o[1]) / 2, dx = o[0] - s[0], dy = o[1] - s[1]; const f = (p: P) => (p[0] - mx) * dx + (p[1] - my) * dy, out: E[] = [];
    poly.forEach((v, k) => { const w = poly[(k + 1) % poly.length], a = f(v.p), b = f(w.p), cut = (): P => { const t = a / (a - b); return [v.p[0] + (w.p[0] - v.p[0]) * t, v.p[1] + (w.p[1] - v.p[1]) * t]; }; if (a <= 0) { out.push(v); if (b > 0) out.push({ p: cut(), n: j }); } else if (b <= 0) out.push({ p: cut(), n: v.n }); }); poly = out; }); return poly; });
}
export function fracture(n: number, seed: number): Break {
  const r = rng(seed * 7 + n);
  let seeds = range(n).map((i): P => { const a = i * 2.39996 + r() * 0.9 + seed, d = Math.sqrt((i + 0.4 + r() * 0.5) / n) * R * 0.94; return [Math.cos(a) * d, Math.sin(a) * d]; });
  seeds = cells(seeds).map((c, i) => { const q = centroid(c.map((e) => e.p)); return [seeds[i][0] * 0.45 + q[0] * 0.55, seeds[i][1] * 0.45 + q[1] * 0.55]; });
  const C = cells(seeds), seams: Seam[] = [], line = new Map<string, P[]>();
  const jag = (i: number, j: number, a: P, b: P): P[] => { const key = `${Math.min(i, j)}-${Math.max(i, j)}`, fwd = i < j; let L = line.get(key); if (!L) { const s = fwd ? a : b, e = fwd ? b : a, len = Math.hypot(e[0] - s[0], e[1] - s[1]), q = rng(seed * 131 + Math.min(i, j) * 37 + Math.max(i, j) * 1009), k = Math.max(1, Math.round(len / 13)), nx = -(e[1] - s[1]) / len, ny = (e[0] - s[0]) / len, bow = (q() - 0.5) * len * 0.3; L = [s]; for (let t = 1; t < k; t++) { const u = t / k, o = Math.sin(u * Math.PI) * bow + (q() - 0.5) * Math.min(9, len * 0.16); L.push([s[0] + (e[0] - s[0]) * u + nx * o, s[1] + (e[1] - s[1]) * u + ny * o]); } L.push(e); line.set(key, L); seams.push({ a: Math.min(i, j), b: Math.max(i, j), line: L }); } return fwd ? L : L.slice().reverse(); };
  const polys = C.map((c, i) => { const out: P[] = []; c.forEach((v, k) => { const w = c[(k + 1) % c.length]; if (v.n < 0) out.push(v.p); else out.push(...jag(i, v.n, v.p, w.p).slice(0, -1)); }); return out; });
  const long = (s: Seam) => s.line.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - s.line[i - 1][0], p[1] - s.line[i - 1][1]) : 0), 0) > 20;
  const shards = polys.map((poly, id): Shard => { const c = centroid(poly); return { id, poly, c, r: Math.max(...poly.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]))), nb: seams.filter((s) => long(s) && (s.a === id || s.b === id)).map((s) => (s.a === id ? s.b : s.a)) }; });
  return { shards, seams };
}
export const sizeOf = (s: Shard) => Math.abs(area(s.poly));
/** 小さすぎる・支えの足りない破片がない、遊べる割れ方か */
export const playable = (b: Break) => b.shards.every((s) => s.nb.length >= 2 && sizeOf(s) > 1500 && sizeOf(s) / (s.r * s.r) > 0.72 && inside(s.c, s.poly));
export function goodBreak(n: number, seed: number) { for (let k = 0; ; k++) { const b = fracture(n, seed + k * 101); if (playable(b)) return { b, seed: seed + k * 101 }; } }
