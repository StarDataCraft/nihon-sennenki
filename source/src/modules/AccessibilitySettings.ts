import type { Mode } from '../logic/types';
import { ls } from './SaveAndRestore';
export interface Settings { size: 0 | 1 | 2 | 3; ruby: boolean; contrast: boolean; calm: boolean; sound: boolean; rate: number; voice: string; mode: Mode; audioConsent: boolean }
export const SIZES = [22, 25, 29, 34]; // 本文は22px以上
const KEY = 'sennenki.settings';
const def = (): Settings => ({ size: 0, ruby: true, contrast: false, calm: false, sound: true, rate: 0.9, voice: '', mode: 0, audioConsent: false });
export function normalize(o: any): Settings { const d = def(); if (!o || typeof o !== 'object') return d; return { size: [0, 1, 2, 3].includes(o.size) ? o.size : d.size, ruby: o.ruby !== false, contrast: !!o.contrast, calm: !!o.calm, sound: o.sound !== false, rate: typeof o.rate === 'number' ? Math.min(1.3, Math.max(0.6, o.rate)) : d.rate, voice: typeof o.voice === 'string' ? o.voice : '', mode: [0, 1, 2].includes(o.mode) ? o.mode : d.mode, audioConsent: !!o.audioConsent }; }
let cur: Settings | null = null; const subs = new Set<() => void>();
export function settings(): Settings { if (!cur) { let raw = null; try { raw = JSON.parse(ls.get(KEY) || 'null'); } catch { /* 既定値 */ } cur = normalize(raw); } return cur; }
export function setSettings(p: Partial<Settings>) { cur = normalize({ ...settings(), ...p }); ls.set(KEY, JSON.stringify(cur)); applySettings(); subs.forEach((s) => s()); }
export const onSettings = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const reduced = () => settings().calm || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
export function applySettings() { const s = settings(), d = document.documentElement; d.style.setProperty('--fs', SIZES[s.size] + 'px'); d.dataset.size = String(s.size); d.dataset.contrast = s.contrast ? 'high' : ''; d.dataset.calm = s.calm ? '1' : ''; }
