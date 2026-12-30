import { ALL_FORMATS, AudioSampleSink, BlobSource, Input } from 'mediabunny'

self.onmessage = async ({ data }: MessageEvent<{ file: Blob; duration: number }>) => {
  const input = new Input({ source: new BlobSource(data.file), formats: ALL_FORMATS })
  try {
    const audio = await input.getPrimaryAudioTrack()
    if (!audio) return self.postMessage({ type: 'silent' })
    if (!(await audio.canDecode())) return self.postMessage({ type: 'unsupported' })
    const origin = (await (await input.getPrimaryVideoTrack())?.getFirstTimestamp()) ?? await audio.getFirstTimestamp()
    // 50 envelope frames per second, capped at 500,000; no full-track PCM in memory.
    const density = Math.min(50, 500000 / data.duration)
    const peaks = new Float32Array(Math.max(1, Math.ceil(data.duration * density)))
    const sink = new AudioSampleSink(audio)
    let prior = -1
    let samples = new Float32Array(0)
    for await (const packet of sink.samples(Math.min(0, origin), origin + data.duration)) {
      try {
        const frames = packet.numberOfFrames
        if (samples.length < frames) samples = new Float32Array(frames)
        for (let ch = 0; ch < packet.numberOfChannels; ch++) {
          packet.copyTo(samples, { planeIndex: ch, format: 'f32-planar' })
          for (let i = 0; i < frames; i++) {
            const bin = Math.floor((packet.timestamp - origin + i / packet.sampleRate) * density)
            if (bin < 0 || bin >= peaks.length) continue
            peaks[bin] = Math.max(peaks[bin] || 0, Math.abs(samples[i] || 0))
          }
        }
        const percent = Math.floor(Math.max(0, Math.min(1, (packet.timestamp - origin) / data.duration)) * 20)
        if (percent !== prior) { prior = percent; self.postMessage({ type: 'progress', value: percent * 5 }) }
      } finally { packet.close() }
    }
    self.postMessage({ type: 'done', density, peaks }, { transfer: [peaks.buffer] })
  } catch { self.postMessage({ type: 'unsupported' }) }
  finally { input.dispose() }
}
