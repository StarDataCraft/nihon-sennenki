import assets from '../content/assets.json'; import { SRC } from './CulturalContentRegistry';
export interface Asset { n: string; by: string; lic: string; note: string; u?: string }
export const ASSETS = assets as Asset[]; export const SOURCES = Object.entries(SRC).map(([id, s]) => ({ id, ...s })); export const CHECKED = '2026-12-26';
export const unlicensed = () => ASSETS.filter((a) => !a.lic || !a.by);
