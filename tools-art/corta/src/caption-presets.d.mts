import type {AnimationMode,SourceCue} from './word-timing.mjs';
export type CaptionPreset={font:string;weight:number;size:number;fill:string;box:string|null;auto?:boolean};
export const captionPresets:Readonly<Record<string,Readonly<CaptionPreset>>>;
export function knownCaptionPreset(id:unknown):id is string;
export function wordAnimationEnabled(preset:string,mode?:AnimationMode):boolean;
export function simpleCaption(text:unknown):string;
export function normalizedCaption(text:unknown):string;
export function paintCaption(ctx:CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D,opts:{text?:string;cue?:SourceCue;time?:number;animation?:AnimationMode;width:number;height:number;preset?:string;bottom?:number}):string[];
