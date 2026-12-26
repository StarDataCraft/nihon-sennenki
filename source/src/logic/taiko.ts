import { Base, Logic, ok, rng, soft } from './types';
/** 太鼓：口唱歌を聞いて、同じ順に打つ。速さは問わない */
export type Beat = 'don' | 'ka' | 'doko';
export interface TaikoState extends Base { phrases: Beat[][]; round: number; input: Beat[]; hide: boolean; heard: boolean }
export type TaikoMove = { t: 'hear' } | { t: 'beat'; b: Beat };
const P: Beat[][] = [['don', 'don', 'ka'], ['don', 'ka', 'don', 'ka'], ['don', 'don', 'ka', 'ka'], ['doko', 'don', 'ka', 'don'], ['don', 'ka', 'doko', 'don', 'ka'], ['doko', 'doko', 'don', 'ka', 'ka'], ['don', 'don', 'doko', 'ka', 'don', 'ka'], ['doko', 'ka', 'don', 'doko', 'ka', 'don', 'don']];
export const taiko: Logic<TaikoState, TaikoMove> = {
  init(mode, seed) { const r = rng(seed + 43), o = [0, 2, 4][mode]; const pick = (a: number, b: number) => P[a + Math.floor(r() * (b - a + 1))]; return { miss: 0, phrases: mode === 0 ? [P[0], pick(1, 2)] : [pick(o - 1, o), pick(o, o + 1), pick(o + 2, o + (mode === 2 ? 3 : 2))], round: 0, input: [], hide: mode > 0, heard: false }; },
  apply(s, m) {
    const p = s.phrases[s.round]; if (!p) return s;
    if (m.t === 'hear') return ok(s, { heard: true });
    if (p[s.input.length] !== m.b) return soft(s, 'm.listenAgain');
    const input = [...s.input, m.b];
    return input.length >= p.length ? ok(s, { round: s.round + 1, input: [], heard: false }, 'm.phraseDone') : ok(s, { input });
  },
  solved: (s) => s.round >= s.phrases.length,
  next: (s) => (s.round >= s.phrases.length ? null : !s.heard ? { t: 'hear' } : { t: 'beat', b: s.phrases[s.round][s.input.length] }),
};
