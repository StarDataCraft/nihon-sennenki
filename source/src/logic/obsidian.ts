import { Base, Logic, ok, rng, shuffle, soft } from './types';
/** 推理：石に含まれる元素の量を見比べて、ふるさとを突き止める */
export const ELEMENTS = ['rb', 'sr', 'zr', 'fe'] as const;
/** 産地試料の分析値（明治大学黒耀石研究センター紀要9号の表より、Rb・Sr・Zr は ppm、Fe は Fe2O3 0.01wt% 単位に丸めた値） */
export const SOURCES: Record<string, number[]> = { shirataki: [160, 28, 70, 116], takahara: [116, 107, 157, 183], hoshigato: [143, 39, 75, 61], kozu: [69, 75, 77, 81] };
/** 広い範囲で見つかった例として研究で報告されている組み合わせ */
const FINDS: [string, string][] = [['noto', 'kozu'], ['sannai', 'hoshigato'], ['funabashi', 'takahara'], ['mie', 'kozu'], ['karafuto', 'shirataki']];
export interface ObsState extends Base { srcs: string[]; pieces: { site: string; src: string; v: number[] }[]; cur: number; found: string[] }
export type ObsMove = { t: 'pick'; src: string };
export const obsidian: Logic<ObsState, ObsMove> = {
  init(mode, seed) {
    const r = rng(seed), noise = [0.02, 0.06, 0.08][mode];
    const pool = FINDS.slice(0, [3, 4, 5][mode]);
    return { miss: 0, srcs: mode === 2 ? ['shirataki', 'takahara', 'hoshigato', 'kozu'] : ['takahara', 'hoshigato', 'kozu'], cur: 0, found: [],
      pieces: shuffle(pool, r).map(([site, src]) => ({ site, src, v: SOURCES[src].map((x) => Math.round(x * (1 + (r() * 2 - 1) * noise))) })) };
  },
  apply(s, m) {
    const p = s.pieces[s.cur];
    if (!p) return s;
    return p.src === m.src ? ok(s, { cur: s.cur + 1, found: [...s.found, p.site] }, 'm.sameStone') : soft(s, 'm.otherStone');
  },
  solved: (s) => s.cur >= s.pieces.length,
  next: (s) => (s.pieces[s.cur] ? { t: 'pick', src: s.pieces[s.cur].src } : null),
};
