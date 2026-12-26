import { Base, Logic, ok, range, soft } from './types';
/** 組子：三角の地組みに葉をはめる。60度の仲間だけがぴたりと収まる */
export interface Tri { p: [number, number][]; c: [number, number]; up: boolean }
const S3 = Math.sqrt(3);
export const TRIS: Tri[] = (() => {
  const out: Tri[] = [], R = 2, pt = (a: number, b: number): [number, number] => [a + b / 2, (b * S3) / 2];
  const inside = (c: [number, number]) => { const [x, y] = c; return Math.abs(y) < (R * S3) / 2 && Math.abs(S3 * x + y) < R * S3 && Math.abs(S3 * x - y) < R * S3; };
  for (let b = -3; b < 3; b++) for (let a = -4; a < 4; a++) for (const p of [[pt(a, b), pt(a + 1, b), pt(a, b + 1)], [pt(a + 1, b), pt(a + 1, b + 1), pt(a, b + 1)]] as [number, number][][]) {
    const c: [number, number] = [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
    if (inside(c)) out.push({ p, c, up: false });
  }
  return out;
})();
const idx = (x: number, y: number) => TRIS.findIndex((t) => Math.hypot(t.c[0] - x, t.c[1] - y) < 0.05);
export const orbit = (i: number, sym: number) => { const [x, y] = TRIS[i].c; return [...new Set(range(sym).map((k) => { const a = (k * 2 * Math.PI) / sym; return idx(x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)); }))]; };
export const LEAF = ['asanoha', 'goma', 'kikkou', 'sakura']; // 60度の仲間
export const MISFIT = ['kaku', 'hisi45']; // 角ばった仲間（この地組みには合わない）
export interface KumikoState extends Base { cells: (string | null)[]; sym: number; tray: string[]; light: string; done: boolean }
export type KumikoMove = { t: 'fill'; i: number; k: string } | { t: 'sym'; v: number } | { t: 'light'; v: string } | { t: 'done' };
export const kumiko: Logic<KumikoState, KumikoMove> = {
  init: (mode) => ({ miss: 0, cells: TRIS.map(() => null), sym: mode === 0 ? 6 : 3, tray: mode === 0 ? ['asanoha', 'kaku', 'goma'] : [...LEAF.slice(0, 2), 'kaku', ...LEAF.slice(2), 'hisi45'], light: 'warm', done: false }),
  apply(s, m) {
    if (m.t === 'sym') return ok(s, { sym: m.v });
    if (m.t === 'light') return ok(s, { light: m.v });
    if (m.t === 'done') return s.cells.every(Boolean) ? ok(s, { done: true }) : { ...s, msg: 'm.stillGap' };
    if (MISFIT.includes(m.k)) return soft(s, 'm.angle');
    const cells = s.cells.slice(); for (const j of orbit(m.i, s.sym)) if (j >= 0) cells[j] = m.k;
    return ok(s, { cells }, cells.every(Boolean) ? 'm.kumikoFull' : undefined);
  },
  solved: (s) => s.done,
  next(s) { if (s.done) return null; const i = s.cells.findIndex((c) => !c); if (i < 0) return { t: 'done' }; const [x, y] = TRIS[i].c; return { t: 'fill', i, k: Math.hypot(x, y) < 1 ? 'asanoha' : s.tray.includes('goma') ? 'goma' : 'asanoha' }; },
};
