import ko from '../content/ko72.json'; import d from '../content/daily.json'; import { LEVELS, WAKA } from './CulturalContentRegistry'; import { PREFS } from './RegionalCultureAtlas'; import { SCENES } from './MemoryAlbum'; import { allStyles } from './JapaneseArtStyleRegistry'; import type { Progress } from './SaveAndRestore';
/** 太陽の見かけの黄経（度）。誤差は0.01度ほどで、暦の日付には十分 */
export function solarLongitude(date: Date) { const n = date.getTime() / 86400000 + 2440587.5 - 2451545, r = Math.PI / 180, g = (357.529 + 0.98560028 * n) * r, q = 280.459 + 0.98564736 * n, T = n / 36525; return (((q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g) - 0.0057 - 0.00478 * Math.sin((125.04 - 1934.136 * T) * r)) % 360) + 360) % 360; }
export const KO = ko.ko.map((s) => { const m = s.match(/^([^|]+)\|([^|]+)\|(.*)$/)!; return { n: m[1], y: m[2], x: m[3] }; });
/** 日本時間のその日の終わりまでに入った候 */
export function koOf(date: Date) { const day = Math.floor((date.getTime() + 9 * 3600e3) / 86400e3), end = new Date((day + 1) * 86400e3 - 9 * 3600e3 - 1000); const i = Math.floor((((solarLongitude(end) - 315) % 360) + 360) % 360 / 5) % 72; return { i, ...KO[i], sekki: ko.sekki[Math.floor(i / 3)] }; }
export const dayNo = (dt: Date) => Math.floor((dt.getTime() - dt.getTimezoneOffset() * 60000) / 86400e3);
export function today(dt: Date, p: Progress) {
  const n = dayNo(dt), pick = <T,>(a: T[], k = 1) => a[(n * k) % a.length], w = Math.floor((n + 3) / 7);
  // 以前に出会った品を、間をあけて別の問いとともに思い出す
  const old = LEVELS.filter((l) => p.done[l.id] && dt.getTime() - p.done[l.id].at > 20 * 3600e3).sort((a, b) => p.done[a.id].at - p.done[b.id].at);
  const again = old.length ? old[n % Math.min(old.length, 4)] : null;
  return { item: again ?? pick(LEVELS, 7), again: !!again, waka: pick(WAKA), pattern: pick(d.patterns), craft: pick(allStyles(), 5), science: pick(d.science, 3), pref: pick(PREFS, 11), ko: koOf(dt), memory: pick(SCENES, 7), show: d.exhibits[w % d.exhibits.length] as [string, string[]] };
}
export const PRESET_SHOWS = d.exhibits as [string, string[]][];
