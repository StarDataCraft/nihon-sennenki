import { Base, Logic, ok, rng, soft } from './types';
/** 多色摺り：見当を合わせ、版を一枚ずつ重ねる */
export interface Plate { id: string; dx: number; dy: number; printed: boolean }
export interface PrintState extends Base { plates: Plate[]; sel: number; sky: string | null }
export type PrintMove = { t: 'sel'; i: number } | { t: 'nudge'; dx: number; dy: number } | { t: 'print' } | { t: 'sky'; v: string };
export const print: Logic<PrintState, PrintMove> = {
  init(mode, seed) {
    const r = rng(seed + 17), ids = [['key', 'ai', 'beni'], ['key', 'usu', 'ai', 'beni'], ['key', 'usu', 'ki', 'ai', 'beni']][mode];
    const off = () => { const a = 1 + Math.floor(r() * [2, 2, 3][mode]); return r() < 0.5 ? -a : a; };
    return { miss: 0, sel: 0, sky: null, plates: ids.map((id) => ({ id, dx: off(), dy: mode === 0 ? 0 : off(), printed: false })) };
  },
  apply(s, m) {
    if (m.t === 'sel') return ok(s, { sel: m.i });
    if (m.t === 'sky') return s.plates.every((p) => p.printed) ? ok(s, { sky: m.v }) : s;
    const p = s.plates[s.sel]; if (p.printed) return s;
    const put = (q: Partial<Plate>) => s.plates.map((x, i) => (i === s.sel ? { ...x, ...q } : x));
    if (m.t === 'nudge') { const c = (v: number) => Math.max(-4, Math.min(4, v)); const dx = c(p.dx + m.dx), dy = c(p.dy + m.dy); return ok(s, { plates: put({ dx, dy }) }, !dx && !dy ? 'm.kentoOn' : undefined); }
    if (s.sel !== 0 && !s.plates[0].printed) return soft(s, 'm.keyFirst');
    if (p.dx || p.dy) return soft(s, 'm.kentoOff');
    const plates = put({ printed: true }), n = plates.findIndex((x) => !x.printed);
    return ok(s, { plates, sel: n < 0 ? s.sel : n }, n < 0 ? 'm.allPrinted' : 'm.printed');
  },
  solved: (s) => s.plates.every((p) => p.printed) && !!s.sky,
  next(s) {
    if (s.plates.every((p) => p.printed)) return s.sky ? null : { t: 'sky', v: 'dawn' };
    const w = s.plates.findIndex((p) => !p.printed);
    if (s.sel !== w) return { t: 'sel', i: w };
    const p = s.plates[w]; if (p.dx) return { t: 'nudge', dx: -Math.sign(p.dx), dy: 0 }; if (p.dy) return { t: 'nudge', dx: 0, dy: -Math.sign(p.dy) };
    return { t: 'print' };
  },
};
