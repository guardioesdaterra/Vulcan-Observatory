export const reelDownloadCap = 64 * 1024 * 1024
const origin = 'https://vulcan-preview.earthguardians-host.workers.dev'
export function chamberDownloadUrl(event, id, available, alternate) {
  if (event !== 'camara-2026-12-10' || !available || alternate || typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(id)) return ''
  return `${origin}/api/reels/camara-2026-12-10/download/${id}`
}
// A canonical download is available only when the manifest's active version
// explicitly agrees with the default file and revision (legacy zero = absent).
export function chamberSaveSource(reel) {
  if (!reel || reel.url != null || reel.src != null || reel.mp4 != null || reel.download_url != null || !reel.file || !reel.active_version) return false
  const matches = (reel.versions || []).filter(v => v.key === reel.active_version)
  if (matches.length !== 1) return false
  const version = matches[0]
  return !version.historical && version.public_selector !== false && (!version.visibility || version.visibility === 'public') && version.file === reel.file && String(version.v || '') === String(reel.v || '')
}
export async function fetchReelDownload(url, signal, fetcher = fetch, cap = reelDownloadCap) {
  if (!url.startsWith(`${origin}/api/reels/camara-2026-12-10/download/`) || !/^[a-zA-Z0-9_-]{1,128}$/.test(url.split('/').at(-1) || '')) throw Error('unavailable')
  const response = await fetcher(url, { signal, credentials: 'omit', redirect: 'error', cache: 'no-store' })
  if (response.status !== 200 || !/^video\/mp4(?:;|$)/i.test(response.headers.get('content-type') || '') || !response.body) {
    await response.body?.cancel().catch(() => {})
    throw Error('unavailable')
  }
  const size = Number(response.headers.get('content-length'))
  if (size > cap) { await response.body.cancel().catch(() => {}); throw Error('size') }
  let received = 0
  const signature = new Uint8Array(8), parts = []
  const reader = response.body.getReader()
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (received + value.length > cap) throw Error('size')
      if (received < signature.length) signature.set(value.subarray(0, signature.length - received), received)
      parts.push(value)
      received += value.length
    }
    signal.throwIfAborted()
    if (received < 12 || (size > 0 && size !== received) || String.fromCharCode(...signature.subarray(4)) !== 'ftyp') throw Error('unavailable')
    return new Blob(parts, { type: 'video/mp4' })
  } catch (error) { await reader.cancel().catch(() => {}); throw error }
  finally { reader.releaseLock() }
}
