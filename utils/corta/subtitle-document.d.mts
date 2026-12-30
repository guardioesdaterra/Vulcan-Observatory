import type { Cue } from './subtitle-types'
export const formats: Record<string, string>;
export const ms: (seconds: number) => number;
export function clamp(n: number, lo: number, hi: number): number;
export function timestamp(seconds: number, separator?: string, digits?: number, padHours?: boolean): string;
export function parseTime(s: string | null | undefined): number;
export function readSubtitleBytes(bytes: Uint8Array, encoding?: string): string;
export function cueStatistics(text: string, duration: number, locale?: string): { chars: number; lengths: number[]; cps: number };
export function plainSubtitle(text: string): string;
export function visualLines(text: string, limit?: number, locale?: string): string;
export function timing(start: number, end: number, duration?: number): { start: number; end: number } | null;
export function activeCue(cues: Cue[], at: number): Cue[];
export function subtitleIssues(cues: Cue[], maxCps?: number, maxLine?: number, locale?: string): Map<number, string[]>;
export function parseSubtitles(raw: string, filename?: string, opts?: { fps?: number }): { format: string; cues: Omit<Cue, 'id'>[]; metadata: Record<string, unknown>; warnings: string[]; invalid: number };
export function serializeSubtitles(cues: Cue[], format: string, opts?: { metadata?: Record<string, unknown>; source?: string; fps?: number }): string;
export function transformTimings(cues: Cue[], fn: (cue: Cue) => [number,number], duration?: number): Cue[] | null;
