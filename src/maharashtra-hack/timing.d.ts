export type Word = {text: string; hl: boolean; t0: number; t1: number};
export const TAIL: number;
export function syllables(word: string): number;
export function cueWords(text: string, start: number, dur: number, wt?: [number, number][]): Word[];
export function resolveAt(at: number | string, beat: any): number;
export function buildTimeline(script: any): {beats: any[]; cues: any[]; events: any[]; total: number};
export function measureVoice(line: string, sylPerSec: number): {syl: number; pause: number; seconds: number};
