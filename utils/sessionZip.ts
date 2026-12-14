// ZIP STORE: MP4 is already compressed. Keep only one source buffer in flight.
export const maxZipBytes = 250 * 1024 ** 2
const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; i++) n = (n & 1 ? 0xedb88320 : 0) ^ (n >>> 1)
  return n >>> 0
})
const token = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 74) || 'video'
export const zipName = (s: string) => `camara-10-12-${token(s)}.zip`
type Input = { id: string; title: string; entity: string; person: string; url: string }
export async function createSessionZip(items: Input[], signal: AbortSignal, progress: (n: number) => void, load = fetch) {
  if (!items.length || items.length > 999) throw Error('Selecione de 1 a 999 vídeos.')
  const local: BlobPart[] = [], central: Uint8Array<ArrayBuffer>[] = []
  let offset = 0, centralSize = 0
  for (const [i, clip] of items.entries()) {
    signal.throwIfAborted()
    let response: Response
    try { response = await load(clip.url, { signal, credentials: 'omit', redirect: 'error' }) } catch (error) { if (signal.aborted) throw error; throw Error(`Não foi possível baixar: ${clip.title}.`) }
    if (response.status !== 200 || !/^video\/mp4(?:;|$)/i.test(response.headers.get('content-type') || '')) {
      await response.body?.cancel().catch(() => {})
      throw Error(`Vídeo indisponível: ${clip.title}.`)
    }
    const name = new TextEncoder().encode(`${token(clip.entity)}/${token(clip.person)}/${token(clip.id)}-${token(clip.title)}.mp4`)
    const pendingSize = maxZipBytes - offset - centralSize - 22 - 30 - 46 - 2 * name.length
    const expected = Number(response.headers.get('content-length'))
    if (pendingSize < 12 || expected > pendingSize) { await response.body?.cancel().catch(() => {}); throw Error('ZIP acima de 250 MiB. Selecione menos vídeos.') }
    const reader = response.body?.getReader()
    if (!reader) throw Error(`Vídeo indisponível: ${clip.title}.`)
    const parts: Uint8Array<ArrayBuffer>[] = [], header = new Uint8Array(12)
    let size = 0, crc = 0xffffffff
    try {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        if (size < header.length) header.set(value.subarray(0, header.length - size), size)
        size += value.length
        if (size > pendingSize) throw Error('ZIP acima de 250 MiB. Selecione menos vídeos.')
        for (const byte of value) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255]
        parts.push(Uint8Array.from(value))
      }
    } catch (err) { await reader.cancel().catch(() => {}); throw err } finally { reader.releaseLock() }
    if (size < 12 || (expected > 0 && size !== expected) || String.fromCharCode(...header.subarray(4, 8)) !== 'ftyp') throw Error(`O arquivo não é um MP4 válido: ${clip.title}.`)
    crc = (crc ^ 0xffffffff) >>> 0
    const lh = new Uint8Array(30 + name.length), lv = new DataView(lh.buffer)
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(12, 0x5d8a, true)
    lv.setUint32(14, crc, true); lv.setUint32(18, size, true); lv.setUint32(22, size, true); lv.setUint16(26, name.length, true); lh.set(name, 30)
    const ch = new Uint8Array(46 + name.length), cv = new DataView(ch.buffer)
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(14, 0x5d8a, true)
    cv.setUint32(16, crc, true); cv.setUint32(20, size, true); cv.setUint32(24, size, true); cv.setUint16(28, name.length, true); cv.setUint32(42, offset, true); ch.set(name, 46)
    local.push(lh, new Blob(parts)); central.push(ch); offset += lh.length + size; centralSize += ch.length
    progress(i + 1)
  }
  signal.throwIfAborted()
  const end = new Uint8Array(22), v = new DataView(end.buffer)
  v.setUint32(0, 0x06054b50, true); v.setUint16(8, items.length, true); v.setUint16(10, items.length, true)
  v.setUint32(12, centralSize, true); v.setUint32(16, offset, true)
  return new Blob([...local, ...central, end], { type:'application/zip' })
}
