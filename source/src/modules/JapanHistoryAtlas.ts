import eras from '../content/eras.json'; import { CATALOG, LEVELS } from './CulturalContentRegistry';
export interface Era { id: number; t: string; y: string; s: string; x: string; v: string }
export const ERAS = eras as Era[];
export const era = (id: number) => ERAS[id - 1];
export const levelsOf = (id: number) => LEVELS.filter((l) => l.era === id);
export const topicsOf = (id: number) => CATALOG.topics[String(id)] ?? [];
/** 次におすすめする体験。まだのもの → 前に見てから間があいたもの の順 */
export function nextLevel(done: Record<string, { at: number }>, day: number) { const fresh = LEVELS.filter((l) => !done[l.id]); if (fresh.length) return fresh[0]; return LEVELS.slice().sort((a, b) => done[a.id].at - done[b.id].at)[day % 3]; }
