export type Cue = { id: number; start: number; end: number; text: string; marker?: string; settings?: string; ass?: string[] }
export type EditorMedia = { file: File; url: string; duration: number }
export type EditorSnapshot = { media: EditorMedia | null; cues: Cue[]; busy: boolean }
export type TranscribeOptions = { language: string; signal: AbortSignal; onProgress: (n: number, text: string) => void; onBackend: (v: { mode?: string; phase?: string; reason?: string }) => void }
export type TranscribeFile = (file: File, options: TranscribeOptions) => Promise<Omit<Cue, 'id'>[]>
export type CortaController = (() => void) & {
  subtitleSnapshot: () => EditorSnapshot
  subscribeSubtitles: (listener: (state: EditorSnapshot) => void) => () => void
  setSubtitles: (cues: Cue[]) => boolean
}
