import { Base, Logic, Mode, ok } from './types';
/** 自由制作：置く・動かす・消す。判定はせず、画面の性質だけを観察する（余白の水墨画／金地の屏風） */
export interface Item { id: number; k: string; x: number; y: number; z: number; tone: number; flip: boolean }
export interface ComposeState extends Base { items: Item[]; max: number; min: number; ground: string; mist: boolean; nid: number; done: boolean }
export type ComposeMove = { t: 'add'; k: string; x: number; y: number; z?: number; tone?: number; flip?: boolean } | { t: 'mv'; id: number; x: number; y: number } | { t: 'set'; id: number; z?: number; tone?: number; flip?: boolean } | { t: 'del'; id: number } | { t: 'ground'; v: string } | { t: 'mist' } | { t: 'repeat'; id: number } | { t: 'done' };
export const makeCompose = (max: [number, number, number], min: number, ground: string, example: Omit<Extract<ComposeMove, { t: 'add' }>, 't'>[]): Logic<ComposeState, ComposeMove> => ({
  init: (mode: Mode) => ({ miss: 0, items: [], max: max[mode], min, ground, mist: false, nid: 1, done: false }),
  apply(s, m) {
    switch (m.t) {
      case 'add': if (s.items.length >= s.max) return { ...s, msg: 'm.brushRest' }; return ok(s, { items: [...s.items, { id: s.nid, k: m.k, x: m.x, y: m.y, z: m.z ?? 1, tone: m.tone ?? 1, flip: !!m.flip }], nid: s.nid + 1 });
      case 'mv': return ok(s, { items: s.items.map((i) => (i.id === m.id ? { ...i, x: m.x, y: m.y } : i)) });
      case 'set': return ok(s, { items: s.items.map((i) => (i.id === m.id ? { ...i, z: m.z ?? i.z, tone: m.tone ?? i.tone, flip: m.flip ?? i.flip } : i)) });
      case 'del': return ok(s, { items: s.items.filter((i) => i.id !== m.id) }, 'm.removed');
      case 'ground': return ok(s, { ground: m.v });
      case 'mist': return ok(s, { mist: !s.mist });
      case 'repeat': {
        const a = s.items.find((i) => i.id === m.id); if (!a) return s;
        const step = [0.13, 0.17, 0.22][a.z], items = s.items.slice(); let nid = s.nid;
        for (let q = 1; q <= 2 && items.length < s.max; q++) { let x = a.x + step * q; if (x > 0.97) x = a.x - step * (q + 0.0); if (x < 0.03 || x > 0.97) continue; items.push({ ...a, id: nid++, x, y: Math.max(0.05, Math.min(0.95, a.y + (q % 2 ? -0.05 : 0.03))) }); }
        return ok(s, { items, nid }, 'm.repeated');
      }
      case 'done': return s.items.length >= s.min ? ok(s, { done: true }) : { ...s, msg: 'm.needMore' };
    }
  },
  solved: (s) => s.done,
  next(s) { if (s.done) return null; if (s.items.length < Math.max(s.min, Math.min(example.length, s.max)) && s.items.length < example.length) return { t: 'add', ...example[s.items.length] }; return { t: 'done' }; },
});
const AREA: Record<string, number> = { mountain: 0.16, pine: 0.07, boat: 0.02, bird: 0.01, moon: 0.03, rock: 0.05, bamboo: 0.06, hut: 0.04 };
/** 画面のうち、何も描いていないおおよその割合 */
export const emptiness = (items: Item[]) => Math.max(0.05, 1 - items.reduce((a, i) => a + (AREA[i.k] ?? 0.05) * [0.55, 1, 1.7][i.z], 0));
/** 重さの中心（0=左端 1=右端） */
export const balance = (items: Item[]) => { const w = items.reduce((a, i) => a + (AREA[i.k] ?? 0.05) * (i.z + 1), 0); return w ? items.reduce((a, i) => a + i.x * (AREA[i.k] ?? 0.05) * (i.z + 1), 0) / w : 0.5; };
