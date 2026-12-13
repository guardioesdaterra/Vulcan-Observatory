// Count only documentary backgrounds with a video frame displayed in the viewport.
// The prefetch/media playback margin is deliberately not the visibility gate.
export function useDocumentarySurfaces() {
  return useState<number>('vo-documentary-surfaces', () => 0)
}
