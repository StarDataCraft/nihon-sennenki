import { Base, Logic, ok, rng, shuffle, soft } from './types';
/** 商店街：名前ではなく「役目」から道具をさがす */
export const SHOPS: Record<string, string[]> = { denki: ['tv', 'fridge', 'washer', 'radio', 'fan'], dagashi: ['jar', 'ramune', 'menko', 'kuji', 'paperfusen'], sento: ['oke', 'bandai', 'scale', 'milk', 'noren'], kissa: ['jukebox', 'siphon', 'phone', 'match', 'soda'] };
export const SHOP_IDS = Object.keys(SHOPS);
export const shopOf = (o: string) => SHOP_IDS.find((k) => SHOPS[k].includes(o))!;
export interface ShopState extends Base { shop: string; ask: string[]; i: number; seen: string[]; look: string | null; where: boolean }
export type ShopMove = { t: 'go'; shop: string } | { t: 'tap'; o: string };
const ASK = ['fridge', 'washer', 'jar', 'oke', 'phone', 'siphon', 'menko', 'bandai', 'radio', 'jukebox', 'scale', 'ramune'];
export const shops: Logic<ShopState, ShopMove> = {
  init(mode, seed) { return { miss: 0, shop: 'denki', ask: shuffle(ASK, rng(seed + 41)).slice(0, [3, 5, 7][mode]), i: 0, seen: [], look: null, where: mode === 0 }; },
  apply(s, m) {
    if (m.t === 'go') return { ...s, shop: m.shop, look: null, msg: undefined };
    const seen = s.seen.includes(m.o) ? s.seen : [...s.seen, m.o];
    return m.o === s.ask[s.i] ? ok(s, { seen, look: m.o, i: s.i + 1 }, 'm.toolFound') : soft(s, 'm.toolOther', { seen, look: m.o });
  },
  solved: (s) => s.i >= s.ask.length,
  next(s) { const o = s.ask[s.i]; if (!o) return null; return shopOf(o) === s.shop ? { t: 'tap', o } : { t: 'go', shop: shopOf(o) }; },
};
