import { Base, Logic } from './types';
/** 町歩き：なぞめいた道案内を、町の景色から読み解く */
export const NODES: Record<string, [number, number]> = { ido: [60, 330], nagaya: [150, 380], hashi: [150, 262], soba: [52, 230], yagura: [268, 250], kura: [330, 330], terako: [250, 372], inari: [62, 128], kashi: [168, 158], gofuku: [280, 150], hanmoto: [330, 62], yuya: [180, 58], tera: [70, 40] };
export const ROADS: [string, string][] = [['ido', 'nagaya'], ['ido', 'soba'], ['nagaya', 'hashi'], ['nagaya', 'terako'], ['soba', 'hashi'], ['soba', 'inari'], ['terako', 'kura'], ['terako', 'yagura'], ['kura', 'yagura'], ['hashi', 'kashi'], ['yagura', 'gofuku'], ['inari', 'tera'], ['inari', 'kashi'], ['kashi', 'yuya'], ['kashi', 'gofuku'], ['gofuku', 'hanmoto'], ['yuya', 'tera'], ['yuya', 'hanmoto'], ['hashi', 'yagura']];
export const near = (n: string) => ROADS.filter((r) => r.includes(n)).map((r) => (r[0] === n ? r[1] : r[0]));
export interface EdoState extends Base { pos: string; legs: string[]; leg: number; path: string[]; plain: boolean }
export type EdoMove = { t: 'go'; to: string };
const ROUTES = [['hashi', 'inari', 'yuya'], ['yagura', 'kashi', 'tera'], ['soba', 'kashi', 'gofuku'], ['terako', 'hashi', 'tera']];
export function route(a: string, b: string): string[] { const prev: Record<string, string> = { [a]: '' }, q = [a]; while (q.length) { const n = q.shift()!; if (n === b) break; for (const m of near(n)) if (!(m in prev)) { prev[m] = n; q.push(m); } } const p = [b]; while (p[0] !== a) p.unshift(prev[p[0]]); return p; }
export const edo: Logic<EdoState, EdoMove> = {
  init(mode, seed) { const base = seed % ROUTES.length, L = ROUTES[base]; return { miss: 0, pos: 'nagaya', legs: [...(mode === 0 ? L.slice(0, 1) : mode === 1 ? L.slice(0, 2) : L), 'hanmoto'], leg: 0, path: ['nagaya'], plain: mode === 0 }; },
  apply(s, m) {
    if (!near(s.pos).includes(m.to)) return { ...s, msg: 'm.noRoad' };
    const hit = m.to === s.legs[s.leg];
    return { ...s, pos: m.to, path: [...s.path, m.to], leg: s.leg + (hit ? 1 : 0), msg: hit ? 'm.clueMet' : undefined, miss: hit ? 0 : s.miss + 0.4 };
  },
  solved: (s) => s.leg >= s.legs.length,
  next: (s) => (s.leg >= s.legs.length ? null : { t: 'go', to: route(s.pos, s.legs[s.leg])[1] ?? near(s.pos)[0] }),
};
