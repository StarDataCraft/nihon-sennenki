import { Base, Logic, ok, range, rng, shuffle, soft } from './types';
/** 記憶：歌に出会い、少し別のことをしてから、上の句と下の句を結ぶ */
export interface WakaState extends Base { poems: number[]; phase: 0 | 1 | 2; seen: number; words: number[]; laid: number; lower: number[]; cur: number; pic: boolean }
export type WakaMove = { t: 'seen' } | { t: 'word'; w: number } | { t: 'pair'; p: number };
export const waka: Logic<WakaState, WakaMove> = {
  init(mode, seed) {
    const r = rng(seed + 5), n = [2, 3, 4][mode], poems = shuffle(range(4), r).slice(0, n);
    return { miss: 0, poems, phase: 0, seen: 0, words: shuffle(range(5), r), laid: 0, lower: shuffle(poems, r), cur: 0, pic: mode < 2 };
  },
  apply(s, m) {
    if (m.t === 'seen') { const seen = s.seen + 1; return ok(s, seen >= s.poems.length ? { seen, phase: 1 } : { seen }); }
    if (m.t === 'word') { if (m.w !== s.laid) return soft(s, 'm.wakaBeat'); const laid = s.laid + 1; return ok(s, laid >= 5 ? { laid, phase: 2 } : { laid }, laid >= 5 ? 'm.wakaDone' : undefined); }
    if (m.p !== s.poems[s.cur]) return soft(s, 'm.wakaOther');
    return ok(s, { cur: s.cur + 1 }, 'm.wakaPair');
  },
  solved: (s) => s.phase === 2 && s.cur >= s.poems.length,
  next: (s) => (s.phase === 0 ? { t: 'seen' } : s.phase === 1 ? { t: 'word', w: s.laid } : s.cur < s.poems.length ? { t: 'pair', p: s.poems[s.cur] } : null),
};
