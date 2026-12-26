import { Base, Logic, ok, rng, shuffle, soft } from './types';
/** 組み立て：支えるものと支えられるものの関係から、塔を下から組み上げる */
export interface TowerState extends Base { parts: string[]; built: number; seed: number; choices: number; floors: number }
export type TowerMove = { t: 'add'; part: string };
export const trayOf = (s: TowerState) => {
  const rest = s.parts.slice(s.built); if (!rest.length) return [];
  const [k, f] = rest[0].split('-');
  const same = rest.filter((p) => p !== rest[0] && p.split('-')[0] === k).slice(0, 1);
  const near = rest.filter((p) => p !== rest[0] && p.split('-')[0] !== k && (p.split('-')[1] === f || !f));
  const more = rest.slice(1).filter((p) => !same.includes(p) && !near.includes(p));
  return shuffle([rest[0], ...[...same, ...near, ...more].slice(0, s.choices - 1)], rng(s.seed * 31 + s.built));
};
export const tower: Logic<TowerState, TowerMove> = {
  init(mode, seed) {
    const floors = [3, 5, 5][mode], parts = ['base', 'pillar'];
    for (let i = 0; i < floors; i++) { parts.push('body-' + i); if (mode === 2) parts.push('bracket-' + i); parts.push('roof-' + i); }
    parts.push('finial');
    return { miss: 0, parts, built: 0, seed, choices: [2, 3, 4][mode], floors };
  },
  apply(s, m) {
    const want = s.parts[s.built]; if (!want) return s;
    if (m.part === want) return ok(s, { built: s.built + 1 }, 'm.stands');
    const [a, i] = m.part.split('-'), [b, j] = want.split('-');
    return soft(s, a === b && i !== j ? 'm.towerSize' : a === 'finial' ? 'm.towerLast' : b === 'base' || b === 'pillar' ? 'm.towerGround' : 'm.towerSupport');
  },
  solved: (s) => s.built >= s.parts.length,
  next: (s) => (s.built < s.parts.length ? { t: 'add', part: s.parts[s.built] } : null),
};
