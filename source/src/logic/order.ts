import { Base, Logic, ok, range, rng, shuffle } from './types';
/** 順序：入れ替えながら流れを見つける（銅鐸の音くらべ／消えた絵巻） */
export interface OrderState extends Base { order: number[]; mode: number }
export type OrderMove = { t: 'swap'; a: number; b: number };
export const links = (o: number[]) => o.slice(1).map((v, i) => v === o[i] + 1);
export const makeOrder = (counts: [number, number, number]): Logic<OrderState, OrderMove> => ({
  init(mode, seed) {
    const r = rng(seed + 3), n = counts[mode];
    let o = shuffle(range(n), r);
    while (links(o).filter(Boolean).length > (n > 3 ? 1 : 0) || o.every((v, i) => v === i)) o = shuffle(range(n), r);
    return { miss: 0, order: o, mode };
  },
  apply(s, m) {
    const order = s.order.slice(); [order[m.a], order[m.b]] = [order[m.b], order[m.a]];
    const g = links(order).filter(Boolean).length - links(s.order).filter(Boolean).length;
    return g > 0 ? ok(s, { order }, 'm.linked') : { ...s, order, msg: undefined, miss: s.miss + 1 };
  },
  solved: (s) => s.order.every((v, i) => v === i),
  next(s) { const a = s.order.findIndex((v, i) => v !== i); return a < 0 ? null : { t: 'swap', a, b: s.order.indexOf(a) }; },
});
