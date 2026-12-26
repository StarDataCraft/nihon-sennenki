import { progress, update } from '../modules/SaveAndRestore'; import type { BenchState } from './Bench'; import type { Fill, SeamK } from './text';
export type Lv = 0 | 1 | 2;
export interface Run { lv: Lv; step: number; jig?: BenchState; order: number[]; fill?: Fill; seam: SeamK; asked: number[]; day?: number; k?: number }
export interface Told { at: number; day: number; lv: Lv; fill: Fill; seam: SeamK; read?: boolean }
export const run = (k: string): Run | undefined => { const r = progress().kiln['run:' + k]; return r && typeof r.step === 'number' && Array.isArray(r.order) ? r : undefined; };
export const setRun = (k: string, p: Partial<Run> | null) => update((o) => { const n = { ...o.kiln }; if (p) n['run:' + k] = { ...(n['run:' + k] ?? { lv: 0, step: 0, order: [], seam: 'gold', asked: [] }), ...p }; else delete n['run:' + k]; return { kiln: n }; });
export const told = (): Told | undefined => progress().kiln.tsuma; export const setTold = (p: Told) => update((o) => ({ kiln: { ...o.kiln, tsuma: p } }));
/** 今日、何個目の器か */
export const todayK = (day: number): number => { const d = progress().kiln.daily; return d && d.day === day ? d.k : 0; };
export const setTodayK = (day: number, k: number) => update((o) => ({ kiln: { ...o.kiln, daily: { day, k } } }));
/** 棚に置く。古いものから静かに片づける（最大200） */
export const shelve = (m: any) => update((o) => ({ shelf: [m, ...o.shelf.filter((x) => x.id !== m.id)].slice(0, 200) }));
