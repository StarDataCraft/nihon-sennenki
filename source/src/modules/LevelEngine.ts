import { LOGIC } from '../logic'; import type { Mode } from '../logic/types'; import { HintState, noHint } from './HintEngine';
/** レベルの進行。盤面の状態はすべてJSONなので、いつでも中断・再開・一手戻しができる */
export interface Session { id: string; mode: Mode; seed: number; s: any; past: any[]; hint: HintState; misses: number; asked: number }
export const start = (id: string, mode: Mode, seed: number): Session => ({ id, mode, seed, s: LOGIC[id].init(mode, seed), past: [], hint: noHint(), misses: 0, asked: 0 });
export function play(x: Session, m: any): Session { const s = LOGIC[x.id].apply(x.s, m); if (s === x.s) return x; const { msg: _a, miss: _b, ...n } = s, { msg: _c, miss: _d, ...o } = x.s; const changed = JSON.stringify(n) !== JSON.stringify(o); return { ...x, s, past: changed ? [...x.past.slice(-29), x.s] : x.past, misses: x.misses + (s.miss > x.s.miss ? 1 : 0) }; }
export const undo = (x: Session): Session => (x.past.length ? { ...x, s: { ...x.past[x.past.length - 1], msg: undefined, miss: 0 }, past: x.past.slice(0, -1) } : x);
export const finished = (x: Session) => LOGIC[x.id].solved(x.s); export const hintMove = (x: Session) => LOGIC[x.id].next(x.s);
export function remaining(x: Session) { let s = x.s, n = 0; const L = LOGIC[x.id]; while (n < 200) { const m = L.next(s); if (!m) break; s = L.apply(s, m); n++; } return n; }
export const pack = (x: Session) => ({ ...x, past: x.past.slice(-5) });
export function unpack(o: any, id: string): Session | null { try { if (o?.id !== id || !o.s) return null; LOGIC[id].next(o.s); if (LOGIC[id].solved(o.s)) return null; return { ...o, past: o.past || [], hint: o.hint || noHint() }; } catch { return null; } }
