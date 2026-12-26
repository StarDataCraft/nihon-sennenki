import type { Mode } from '../logic/types';
import type { Progress } from './SaveAndRestore';
/** 楽しみ方の調整。活動（しくみ）ごとに別々に考え、ほかの活動の様子は参照しない。
 *  能力の判定ではなく「次はこうしてみますか」という提案だけを行う。 */
export const modeFor = (p: Progress, engine: string, base: Mode): Mode => p.activity[engine]?.mode ?? base;
export function record(p: Progress, engine: string, hint: number, miss: number): Partial<Progress> { const a = p.activity[engine] ?? { mode: null, log: [] }; return { activity: { ...p.activity, [engine]: { ...a, log: [...a.log, { hint, miss }].slice(-3) } } }; }
export const choose = (p: Progress, engine: string, mode: Mode | null): Partial<Progress> => ({ activity: { ...p.activity, [engine]: { log: p.activity[engine]?.log ?? [], mode } } });
export function suggest(p: Progress, engine: string, now: Mode): 'gentler' | 'deeper' | null {
  const l = p.activity[engine]?.log ?? []; if (!l.length) return null; const x = l[l.length - 1];
  if (now > 0 && x.hint >= 4) return 'gentler';
  if (now < 2 && x.hint <= 1 && x.miss <= 2) return 'deeper';
  return null;
}
