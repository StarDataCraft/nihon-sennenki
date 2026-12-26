import { Base, Logic, ok, range, rng, shuffle, soft } from './types';
/** 七十二候：暦をまわし、庭の小さな変化から「今」を見つける。0..7 は春から冬へ */
export const SIGNS = ['ice', 'peach', 'firefly', 'lotus', 'swallow', 'kiku', 'suisen', 'bear'] as const;
export interface SeasonState extends Base { t: number; targets: number[]; i: number; found: number[]; explain: boolean }
export type SeasonMove = { t: 'turn'; d: number } | { t: 'tap'; k: number };
export const season: Logic<SeasonState, SeasonMove> = {
  init(mode, seed) { const targets = shuffle(range(8), rng(seed + 37)).slice(0, [3, 5, 7][mode]); let t = (targets[0] + 3) % 8; return { miss: 0, t, targets, i: 0, found: [], explain: mode < 2 }; },
  apply(s, m) {
    if (m.t === 'turn') return { ...s, t: (s.t + m.d + 8) % 8, msg: undefined };
    if (m.k === s.targets[s.i] && s.t === m.k) return ok(s, { i: s.i + 1, found: [...s.found, m.k] }, 'm.signFound');
    return soft(s, 'm.otherSign');
  },
  solved: (s) => s.i >= s.targets.length,
  next(s) { const k = s.targets[s.i]; if (k === undefined) return null; if (s.t === k) return { t: 'tap', k }; const f = (k - s.t + 8) % 8; return { t: 'turn', d: f <= 4 ? 1 : -1 }; },
};
