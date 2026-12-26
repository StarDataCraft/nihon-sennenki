import { range, rng } from '../logic/types';
type P = [number, number];
export interface Shard { d: string; c: P; box: [number, number, number, number] }
const finish = (p: P[]): Shard => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); const x = Math.min(...xs), y = Math.min(...ys), X = Math.max(...xs), Y = Math.max(...ys); return { d: 'M' + p.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z', c: [(x + X) / 2, (y + Y) / 2], box: [x, y, X - x, Y - y] }; };
export function gridShards(n: number, W: number, H: number, seed: number): Shard[] {
  const [cx, cy] = n === 4 ? [2, 2] : n === 6 ? [2, 3] : [3, 3], r = rng(seed + 77), w = W / cx, h = H / cy, j = (v: number) => (r() - 0.5) * v;
  const V = range(cy + 1).map((y) => range(cx + 1).map((x): P => [x * w + (x % cx ? j(w * 0.34) : 0), y * h + (y % cy ? j(h * 0.34) : 0)]));
  const mid = (a: P, b: P, k: number): P => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = 0.35 + r() * 0.3; return [a[0] + (b[0] - a[0]) * m - ((b[1] - a[1]) / L) * k, a[1] + (b[1] - a[1]) * m + ((b[0] - a[0]) / L) * k]; };
  const Hm = range(cy + 1).map((y) => range(cx).map((x) => mid(V[y][x], V[y][x + 1], y % cy ? j(44) : 0)));
  const Vm = range(cy).map((y) => range(cx + 1).map((x) => mid(V[y][x], V[y + 1][x], x % cx ? j(44) : 0)));
  // 器の胴の細りに合わせて割れ目を寄せ、どのかけらにも手がかりの文様が残るようにする
  const hw = (y: number) => (y < 120 ? 132 : Math.max(58, 132 - (y - 120) * 0.42)), fit = (q: P): P => [W / 2 + ((q[0] - W / 2) / (W / 2)) * hw(q[1]), q[1]];
  return range(n).map((i) => { const x = i % cx, y = (i / cx) | 0; return finish([V[y][x], Hm[y][x], V[y][x + 1], Vm[y][x + 1], V[y + 1][x + 1], Hm[y + 1][x], V[y + 1][x], Vm[y][x]].map((q) => fit(q))); });
}
export function radialShards(n: number, W: number, H: number, seed: number): Shard[] {
  const r = rng(seed + 55), c: P = [W / 2 + (r() - 0.5) * 50, H / 2 + (r() - 0.5) * 50], R = W * 0.49, s = r() * 6;
  const an = range(n).map((i) => s + ((i + (r() - 0.5) * 0.5) * 2 * Math.PI) / n);
  const ray = an.map((a) => { const e: P = [W / 2 + Math.cos(a) * R, H / 2 + Math.sin(a) * R]; const k = (r() - 0.5) * 34, k2 = (r() - 0.5) * 26, dx = e[0] - c[0], dy = e[1] - c[1], L = Math.hypot(dx, dy); return [[c[0] + dx * 0.38 - (dy / L) * k, c[1] + dy * 0.38 + (dx / L) * k], [c[0] + dx * 0.7 - (dy / L) * k2, c[1] + dy * 0.7 + (dx / L) * k2], e] as P[]; });
  return range(n).map((i) => { const a = an[i], b = an[(i + 1) % n] + (i === n - 1 ? 2 * Math.PI : 0), k = (i + 1) % n; const arc = range(9).map((q): P => { const t = a + ((b - a) * q) / 8; return [W / 2 + Math.cos(t) * R, H / 2 + Math.sin(t) * R]; }); return finish([c, ray[i][0], ray[i][1], ...arc, ray[k][1], ray[k][0]]); });
}
