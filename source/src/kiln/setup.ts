import { fracture, goodBreak } from './fracture'; import { DAILY, Spec } from './paint';
/** 客の茶碗：もう一方の茶碗の片が、欠けをちょうど覆う割れ方（scripts で探し、テストで確かめている） */
export const TSUMA: Record<0 | 1 | 2, { n: number; seed: number; hole: number; mate: { look: string; n: number; seed: number; id: number } }> = {"0":{"n":7,"seed":4118,"hole":1,"mate":{"look":"otto","n":5,"seed":4158,"id":0}},"1":{"n":10,"seed":836,"hole":2,"mate":{"look":"otto","n":5,"seed":841,"id":0}},"2":{"n":13,"seed":170,"hole":2,"mate":{"look":"otto","n":5,"seed":175,"id":0}}};
export const SIZES_N = [7, 10, 13];
export const guestSpec = (lv: 0 | 1 | 2): Spec & { mateId: number } => { const t = TSUMA[lv]; return { look: 'tsuma', n: t.n, seed: t.seed, hole: t.hole, mate: { look: t.mate.look, n: t.mate.n, seed: t.mate.seed }, mateId: t.mate.id, seam: 'gold' }; };
/** 今日の器。日付と何個目かで決まり、同じ日ならだれでも同じ器になる */
export function dailySpec(day: number, k: number, lv: 0 | 1 | 2): Spec { const base = day * 13 + k * 7919 + lv * 3, { seed } = goodBreak(SIZES_N[lv], base % 100000); const look = DAILY[(day + k * 3) % DAILY.length], o = DAILY[(day + k * 3 + 4) % DAILY.length]; return { look, n: SIZES_N[lv], seed, seam: 'gold', ...(lv ? { mate: { look: o, n: 8, seed: goodBreak(8, (base + 5) % 100000).seed } } : {}) }; }
export const breakOf = (s: { n: number; seed: number }) => fracture(s.n, s.seed);
