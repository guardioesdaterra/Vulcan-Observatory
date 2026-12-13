// FOCOUS FEDIVERSO core: sovereign identity and signed events (Nostr, NIP-01).
// The secret key lives only in the browser, sealed in a local vault.
// No server account, no tracker, no key ever leaves the device except
// events the user explicitly signs and publishes.
import { generateSecretKey, getPublicKey, finalizeEvent, verifyEvent } from 'nostr-tools/pure'
import { decode, npubEncode, nsecEncode } from 'nostr-tools/nip19'

export const DEFAULT_RELAYS = ['wss://relay.damus.io', 'wss://nos.lol', 'wss://relay.nostr.band']

function fromSecret(secretKey) {
  if (!(secretKey instanceof Uint8Array) || secretKey.length !== 32) throw new Error('Chave secreta precisa ter 32 bytes.')
  const publicKey = getPublicKey(secretKey)
  return { secretKey, publicKey, npub: npubEncode(publicKey), nsec: nsecEncode(secretKey) }
}

export function createIdentity() {
  return fromSecret(generateSecretKey())
}

export function importIdentity(nsec) {
  let decoded
  try { decoded = decode(String(nsec || '').trim()) } catch { throw new Error('nsec inválida. Confira a chave e tente de novo.') }
  if (decoded.type !== 'nsec') throw new Error('Isso não é uma nsec. Cole a chave secreta (começa com nsec1).')
  return fromSecret(decoded.data)
}

export function identityFromSecret(secretKey) {
  return fromSecret(secretKey)
}

// Profile = kind 0. Post = kind 1. Both signed by the user's key and
// verifiable by any relay or client without asking a server for permission.
export function signProfile(secretKey, profile) {
  const name = String(profile?.name || '').trim()
  const about = String(profile?.about || '').trim()
  if (!name) throw new Error('Nome do perfil é obrigatório.')
  if (name.length > 80) throw new Error('Nome do perfil passa de 80 caracteres.')
  if (about.length > 500) throw new Error('Bio passa de 500 caracteres.')
  let picture = ''
  if (profile?.picture) {
    try {
      const u = new URL(String(profile.picture))
      if (u.protocol === 'https:') picture = u.toString().slice(0, 500)
    } catch { /* foto inválida fica fora do perfil */ }
  }
  const content = picture ? { name, about, picture } : { name, about }
  return finalizeEvent({ kind: 0, created_at: Math.floor(Date.now() / 1000), tags: [], content: JSON.stringify(content) }, secretKey)
}

export function signPost(secretKey, text) {
  const content = String(text || '').trim()
  if (!content) throw new Error('Post vazio não publica.')
  if (content.length > 2000) throw new Error('Post passa de 2000 caracteres.')
  return finalizeEvent({ kind: 1, created_at: Math.floor(Date.now() / 1000), tags: [['t', 'vulcao'], ...extractMentions(content).map((pk) => ['p', pk])], content }, secretKey)
}

export function isValidEvent(event) {
  if (!event || !Number.isInteger(event.kind)) return false
  // Rebuild from plain fields: verifyEvent caches its verdict on the object,
  // and a mutated copy would otherwise inherit a stale "valid".
  const { id, pubkey, created_at, kind, tags, content, sig } = event
  return verifyEvent({ id, pubkey, created_at, kind, tags, content, sig })
}

// Local vault: password -> PBKDF2-SHA256 (310k) -> AES-GCM-256 (WebCrypto).
// The stored blob is useless without the password; there is no recovery.
const ITERATIONS = 310_000
const toB64 = (bytes) => btoa(String.fromCharCode(...bytes))
const fromB64 = (value) => Uint8Array.from(atob(value), (c) => c.charCodeAt(0))

async function deriveKey(password, salt) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function sealSecret(secretKey, password) {
  if (String(password || '').length < 8) throw new Error('Senha do cofre precisa ter pelo menos 8 caracteres.')
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(password, salt)
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, secretKey)
  return { v: 1, salt: toB64(salt), iv: toB64(iv), data: toB64(new Uint8Array(cipher)) }
}

export async function openSecret(blob, password) {
  if (!blob || blob.v !== 1) throw new Error('Versão de cofre não suportada.')
  const key = await deriveKey(String(password || ''), fromB64(blob.salt))
  try {
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(blob.iv) }, key, fromB64(blob.data))
    return new Uint8Array(plain)
  } catch {
    throw new Error('Senha errada ou cofre corrompido.')
  }
}

// Publish a signed event to public relays. Resolves with how many relays
// accepted it; a dead relay never blocks the others.
export function publishToRelays(event, relays = DEFAULT_RELAYS, { timeoutMs = 6000, WebSocketImpl = globalThis.WebSocket } = {}) {
  if (!isValidEvent(event)) return Promise.reject(new Error('Evento inválido: assinatura não confere.'))
  if (!WebSocketImpl) return Promise.reject(new Error('WebSocket indisponível neste navegador.'))
  const attempts = relays.map((url) => new Promise((resolve) => {
    let done = false
    const finish = (ok) => { if (!done) { done = true; resolve({ url, ok }) } }
    let ws
    try { ws = new WebSocketImpl(url) } catch { finish(false); return }
    const timer = setTimeout(() => { try { ws.close() } catch { /* já fechou */ } finish(false) }, timeoutMs)
    ws.onopen = () => ws.send(JSON.stringify(['EVENT', event]))
    ws.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data)
        if (data[0] === 'OK' && data[1] === event.id) { clearTimeout(timer); try { ws.close() } catch { /* já fechou */ } finish(Boolean(data[2])) }
      } catch { /* mensagem estranha do relay: ignora */ }
    }
    ws.onerror = () => { clearTimeout(timer); finish(false) }
    ws.onclose = () => { clearTimeout(timer); finish(false) }
  }))
  return Promise.all(attempts)
}

// Read events from relays: one REQ per relay, collect until EOSE or timeout,
// keep only events whose signature verifies, dedupe by id, newest first.
export function fetchFromRelays(filter, relays = DEFAULT_RELAYS, { timeoutMs = 6000, WebSocketImpl = globalThis.WebSocket } = {}) {
  if (!WebSocketImpl) return Promise.reject(new Error('WebSocket indisponível neste navegador.'))
  const subId = 'focous-' + Math.random().toString(36).slice(2, 10)
  const byId = new Map()
  const attempts = relays.map((url) => new Promise((resolve) => {
    let done = false
    const finish = () => { if (!done) { done = true; resolve() } }
    let ws
    try { ws = new WebSocketImpl(url) } catch { finish(); return }
    const timer = setTimeout(() => { try { ws.close() } catch { /* já fechou */ } finish() }, timeoutMs)
    ws.onopen = () => ws.send(JSON.stringify(['REQ', subId, filter]))
    ws.onmessage = (msg) => {
      try {
        const data = JSON.parse(msg.data)
        if (data[0] === 'EVENT' && data[1] === subId && isValidEvent(data[2])) byId.set(data[2].id, data[2])
        if (data[0] === 'EOSE' && data[1] === subId) { clearTimeout(timer); try { ws.close() } catch { /* já fechou */ } finish() }
      } catch { /* mensagem estranha do relay: ignora */ }
    }
    ws.onerror = () => { clearTimeout(timer); finish() }
    ws.onclose = () => { clearTimeout(timer); finish() }
  }))
  return Promise.all(attempts).then(() => [...byId.values()].sort((a, b) => b.created_at - a.created_at))
}

export function parseProfile(event) {
  if (!event || event.kind !== 0 || !isValidEvent(event)) return null
  try {
    const data = JSON.parse(event.content)
    return { pubkey: event.pubkey, npub: npubEncode(event.pubkey), name: String(data.name || ''), about: String(data.about || ''), picture: String(data.picture || '') }
  } catch { return null }
}

export function npubToPubkey(npub) {
  let decoded
  try { decoded = decode(String(npub || '').trim()) } catch { throw new Error('npub inválida.') }
  if (decoded.type !== 'npub') throw new Error('Isso não é uma npub (começa com npub1).')
  return decoded.data
}

// Follow list = kind 3 with one p tag per followed pubkey (NIP-02).
export function signFollowList(secretKey, pubkeys) {
  const unique = [...new Set(pubkeys)].filter((pk) => /^[0-9a-f]{64}$/.test(pk))
  return finalizeEvent(
    { kind: 3, created_at: Math.floor(Date.now() / 1000), tags: unique.map((pk) => ['p', pk]), content: '' },
    secretKey,
  )
}

export function npubFromPubkey(pubkey) {
  return npubEncode(pubkey)
}

// Reaction = kind 7 (NIP-25), reply = kind 1 pointing at its parent (NIP-10).
export function signReaction(secretKey, event) {
  if (!isValidEvent(event)) throw new Error('Evento inválido para reagir.')
  return finalizeEvent(
    { kind: 7, created_at: Math.floor(Date.now() / 1000), tags: [['e', event.id], ['p', event.pubkey]], content: '+' },
    secretKey,
  )
}

// Profile link = kind 30078 (NIP-78, replaceable per d tag): the key signs
// a claim pointing at an Observatory person slug. This proves possession of
// the key behind the claim — it does not by itself prove the slug belongs
// to that person; the directory only shows a seal once it records the npub.
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const profileLinkUrl = (slug) => 'https://vulcao.org/pessoa/' + slug

export function signProfileLink(secretKey, slug) {
  const clean = String(slug || '').trim().toLowerCase()
  if (!SLUG_RE.test(clean) || clean.length > 80) throw new Error('Slug inválido: use o trecho final do endereço do seu perfil em /pessoa/.')
  return finalizeEvent(
    {
      kind: 30078,
      created_at: Math.floor(Date.now() / 1000),
      tags: [['d', 'vulcao:pessoa:' + clean], ['t', 'vulcao'], ['r', profileLinkUrl(clean)]],
      content: JSON.stringify({ app: 'focous', type: 'profile-link', slug: clean, url: profileLinkUrl(clean) }),
    },
    secretKey,
  )
}

export function parseProfileLink(event, expectedSlug) {
  if (!event || event.kind !== 30078 || !isValidEvent(event)) return null
  let data
  try { data = JSON.parse(event.content) } catch { return null }
  const slug = String(data?.slug || '')
  if (data?.app !== 'focous' || data?.type !== 'profile-link' || !SLUG_RE.test(slug)) return null
  if (data.url !== profileLinkUrl(slug)) return null
  const dTag = (event.tags || []).find((t) => t[0] === 'd')?.[1]
  if (dTag !== 'vulcao:pessoa:' + slug) return null
  if (expectedSlug && slug !== String(expectedSlug).trim().toLowerCase()) return null
  return { slug, url: data.url, pubkey: event.pubkey, npub: npubEncode(event.pubkey) }
}

export function signReply(secretKey, event, text) {
  if (!isValidEvent(event)) throw new Error('Evento inválido para responder.')
  const content = String(text || '').trim()
  if (!content) throw new Error('Resposta vazia não publica.')
  if (content.length > 2000) throw new Error('Resposta passa de 2000 caracteres.')
  return finalizeEvent(
    { kind: 1, created_at: Math.floor(Date.now() / 1000), tags: [['e', event.id, '', 'root'], ['p', event.pubkey], ...extractMentions(content).filter((pk) => pk !== event.pubkey).map((pk) => ['p', pk]), ['t', 'vulcao']], content },
    secretKey,
  )
}

// Mentions: an npub written in a post becomes a p tag (NIP-27), so the
// mentioned key can find it with a plain #p filter — no server index.
const NPUB_RE = /npub1[02-9ac-hj-np-z]{58}/g

export function extractMentions(text) {
  const pubkeys = []
  for (const match of String(text || '').matchAll(NPUB_RE)) {
    try {
      const pubkey = npubToPubkey(match[0])
      if (!pubkeys.includes(pubkey)) pubkeys.push(pubkey)
    } catch { /* npub com checksum errado: texto comum, não menção */ }
  }
  return pubkeys
}

// Notifications are derived locally from signed events that p-tag my key:
// kind 7 = reaction, kind 1 with an e tag = reply, kind 1 without = mention.
// My own events never notify me; invalid signatures never enter.
export function classifyNotifications(events, myPubkey) {
  const out = []
  for (const event of events || []) {
    if (!event || event.pubkey === myPubkey || !isValidEvent(event)) continue
    if (!(event.tags || []).some((t) => t[0] === 'p' && t[1] === myPubkey)) continue
    const type = event.kind === 7 ? 'reaction' : event.kind === 1 ? ((event.tags || []).some((t) => t[0] === 'e') ? 'reply' : 'mention') : null
    if (type) out.push({ type, event })
  }
  return out.sort((a, b) => b.event.created_at - a.event.created_at)
}

// Reel = kind 22 short video (NIP-71) with an imeta tag clients render
// inline, Instagram-style. The video file stays where it already lives;
// the signed event is the fediverse post that carries it everywhere.
export function signReel(secretKey, reel) {
  const title = String(reel?.title || '').trim().slice(0, 200)
  const caption = String(reel?.caption || title).trim().slice(0, 2000)
  let url
  try { url = new URL(String(reel?.url || '')) } catch { throw new Error('URL do reel inválida.') }
  if (url.protocol !== 'https:') throw new Error('URL do reel precisa ser https.')
  const tags = [
    ['title', title || 'Reel do Vulcão'],
    ['imeta', `url ${url.toString()}`, 'm video/mp4'],
    ['t', 'vulcao'],
    ['t', 'reels'],
  ]
  if (reel?.speaker) tags.push(['speaker', String(reel.speaker).slice(0, 120)])
  if (reel?.poster) {
    try {
      const poster = new URL(String(reel.poster))
      if (poster.protocol === 'https:') tags[1].push(`image ${poster.toString()}`)
    } catch { /* poster inválido fica fora */ }
  }
  for (const pk of extractMentions(caption)) tags.push(['p', pk])
  return finalizeEvent({ kind: 22, created_at: Math.floor(Date.now() / 1000), tags, content: caption }, secretKey)
}

export function reelVideoUrl(event) {
  if (!event || (event.kind !== 22 && event.kind !== 21)) return ''
  const imeta = (event.tags || []).find((t) => t[0] === 'imeta')
  const part = imeta?.find((x) => typeof x === 'string' && x.startsWith('url '))
  if (!part) return ''
  try {
    const url = new URL(part.slice(4))
    return url.protocol === 'https:' ? url.toString() : ''
  } catch { return '' }
}
