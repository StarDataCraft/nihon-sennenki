import { reading } from './LocalizationEngine';
import { settings } from './AccessibilitySettings';
/** 読み上げ。ブラウザの音声合成を使い、使えない端末では文字だけで続けられる */
export type NState = 'idle' | 'speaking' | 'paused';
/** ふりがな記法で補えない読みの辞書（長い語から順に置き換える） */
export const YOMI: Record<string, string> = { 上の句: 'かみのく', 下の句: 'しものく', 七十二候: 'しちじゅうにこう', 二十四節気: 'にじゅうしせっき', 火焔型土器: 'かえんがたどき', 深鉢形: 'ふかばちがた', 黒曜石: 'こくようせき', 能登: 'のと', 五重塔: 'ごじゅうのとう', 初重: 'しょじゅう', 銅鐸: 'どうたく', 裂: 'きれ', 版元: 'はんもと', 彫師: 'ほりし', 摺師: 'すりし', 絵師: 'えし', 摺る: 'する', 摺っ: 'すっ', 版木: 'はんぎ', 稲荷: 'いなり', 湯屋: 'ゆや', 俵: 'たわら', 額: 'がく', 襟: 'えり', 借景: 'しゃっけい', 緑釉: 'りょくゆう', 侘び: 'わび', 寂び: 'さび', 幽玄: 'ゆうげん', 雅: 'みやび', 粋: 'いき', 見立て: 'みたて', 不均斉: 'ふきんせい', 守破離: 'しゅはり', 歳時記: 'さいじき', 千年館: 'せんねんかん', 千年紀: 'せんねんき', 金地: 'きんじ', 建立: 'こんりゅう', 飛鳥: 'あすか', 上野彦馬: 'うえのひこま', 下岡蓮杖: 'しもおかれんじょう', 民藝: 'みんげい', '〜': 'から', '／': '、' };
const KEYS = Object.keys(YOMI).sort((a, b) => b.length - a.length);
export function toSpeech(s: string) { let r = reading(s); for (const k of KEYS) r = r.split(k).join(YOMI[k]); return r.replace(/[「」『』]/g, ' '); }
let state: NState = 'idle', last = '', gen = 0, status: 'unknown' | 'ready' | 'novoice' | 'none' = 'unknown';
const subs = new Set<() => void>(); const emit = () => subs.forEach((f) => f());
export const onNarration = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null);
export const jaVoices = (): SpeechSynthesisVoice[] => { try { return (synth()?.getVoices() || []).filter((v) => /^ja/i.test(v.lang)); } catch { return []; } };
export function detect() { const s = synth(); const next = !s || typeof SpeechSynthesisUtterance === 'undefined' ? 'none' : jaVoices().length ? 'ready' : s.getVoices().length ? 'novoice' : 'unknown'; if (next !== status) { status = next; emit(); } return status; }
export function initNarration() { detect(); const s = synth(); if (s) { try { s.addEventListener?.('voiceschanged', detect); } catch { /* 古い端末 */ } } let n = 0; const id = setInterval(() => { detect(); if (++n > 12) { clearInterval(id); if (status === 'unknown') { status = 'novoice'; emit(); } } }, 500); }
export const narration = () => ({ state, status, last });
const chunks = (s: string) => (s.match(/[^。！？\n]+[。！？\n]?/g) || [s]).reduce<string[]>((a, c) => { if (a.length && a[a.length - 1].length + c.length < 70) a[a.length - 1] += c; else a.push(c); return a; }, []);
export function speak(text: string) {
  const s = synth(); last = text; if (!s || status === 'none' || status === 'novoice') { emit(); return false; }
  const g = ++gen; try { s.cancel(); } catch { return false; }
  const parts = chunks(toSpeech(text)), v = jaVoices().find((x) => x.voiceURI === settings().voice) || jaVoices()[0];
  state = 'speaking'; emit();
  const say = (i: number) => { if (g !== gen) return; if (i >= parts.length) { state = 'idle'; emit(); return; } const u = new SpeechSynthesisUtterance(parts[i]); u.lang = 'ja-JP'; if (v) u.voice = v; u.rate = settings().rate; u.onend = () => say(i + 1); u.onerror = () => { if (g === gen) { state = 'idle'; emit(); } }; s.speak(u); };
  setTimeout(() => say(0), 30); return true;
}
export function pause() { try { synth()?.pause(); state = 'paused'; emit(); } catch { /* 停止できない端末 */ } }
export function resume() { try { synth()?.resume(); state = 'speaking'; emit(); } catch { /* 同上 */ } }
export function stop() { gen++; try { synth()?.cancel(); } catch { /* 同上 */ } state = 'idle'; emit(); }
export const replay = () => last && speak(last);
