import data from '../content/regions.json';
export interface Pref { id: string; n: string; r: string; t: string; x: string; s: string[]; lv: string[]; d: string }
export const REGIONS = data.regions as Record<string, string>; export const PREFS = data.prefs as Pref[]; export const VIEWBOX = data.viewBox;
export const prefsOf = (r: string) => PREFS.filter((p) => p.r === r);
export const pref = (id: string) => PREFS.find((p) => p.id === id)!;
