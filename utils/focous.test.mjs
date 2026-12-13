import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  createIdentity, importIdentity, identityFromSecret, signProfile, signPost,
  isValidEvent, sealSecret, openSecret, publishToRelays,
} from './focous.mjs'

test('identidade: npub/nsec consistentes e importação volta à mesma chave', () => {
  const id = createIdentity()
  assert.ok(id.npub.startsWith('npub1'))
  assert.ok(id.nsec.startsWith('nsec1'))
  assert.equal(importIdentity(id.nsec).publicKey, id.publicKey)
  assert.equal(identityFromSecret(id.secretKey).npub, id.npub)
})

test('identidade: rejeita lixo e npub no lugar da secreta', () => {
  const id = createIdentity()
  assert.throws(() => importIdentity('lixo'))
  assert.throws(() => importIdentity(id.npub))
  assert.throws(() => importIdentity(''))
})

test('perfil kind 0 assinado verifica e adulteração falha', () => {
  const id = createIdentity()
  const event = signProfile(id.secretKey, { name: 'Tupã', about: 'Planalto Alcalino' })
  assert.equal(event.kind, 0)
  assert.equal(event.pubkey, id.publicKey)
  assert.equal(isValidEvent(event), true)
  assert.equal(isValidEvent({ ...event, content: '{"name":"outro"}' }), false)
  assert.throws(() => signProfile(id.secretKey, { name: ' ', about: '' }))
})

test('post kind 1 assinado, com tag do território, vazio rejeitado', () => {
  const id = createIdentity()
  const event = signPost(id.secretKey, 'A caldeira acordou.')
  assert.equal(event.kind, 1)
  assert.deepEqual(event.tags, [['t', 'vulcao']])
  assert.equal(isValidEvent(event), true)
  assert.throws(() => signPost(id.secretKey, '   '))
  assert.throws(() => signPost(id.secretKey, 'x'.repeat(2001)))
})

test('cofre: cifra, abre com a senha certa, falha com a errada e com senha curta', async () => {
  const id = createIdentity()
  const blob = await sealSecret(id.secretKey, 'senha-forte-123')
  assert.ok(!JSON.stringify(blob).includes(id.nsec))
  assert.deepEqual(await openSecret(blob, 'senha-forte-123'), id.secretKey)
  await assert.rejects(() => openSecret(blob, 'senha-errada-123'))
  await assert.rejects(() => sealSecret(id.secretKey, 'curta'))
})

test('publicar: relay que aceita conta, relay morto não bloqueia', async () => {
  const id = createIdentity()
  const event = signPost(id.secretKey, 'teste de relay')
  class FakeWS {
    constructor(url) {
      this.url = url
      queueMicrotask(() => {
        if (url.includes('morto')) { this.onerror?.(); return }
        this.onopen?.()
      })
    }
    send(raw) {
      const [type, sent] = JSON.parse(raw)
      assert.equal(type, 'EVENT')
      queueMicrotask(() => this.onmessage?.({ data: JSON.stringify(['OK', sent.id, true, '']) }))
    }
    close() {}
  }
  const results = await publishToRelays(event, ['wss://ok.test', 'wss://morto.test'], { WebSocketImpl: FakeWS, timeoutMs: 1000 })
  assert.deepEqual(results, [{ url: 'wss://ok.test', ok: true }, { url: 'wss://morto.test', ok: false }])
  await assert.rejects(() => publishToRelays({ ...event, content: 'adulterado' }, ['wss://ok.test'], { WebSocketImpl: FakeWS }))
})

import { fetchFromRelays, parseProfile, npubToPubkey, signFollowList } from './focous.mjs'

test('feed: lê dos relays, descarta assinatura falsa, dedupe e ordena', async () => {
  const a = createIdentity()
  const b = createIdentity()
  const e1 = signPost(a.secretKey, 'primeiro')
  const e2valid = signPost(b.secretKey, 'segundo')
  const fake = { ...e1, id: 'f'.repeat(64), content: 'forjado' }
  class FakeWS {
    constructor(url) { this.url = url; queueMicrotask(() => this.onopen?.()) }
    send(raw) {
      const [type, sub] = JSON.parse(raw)
      assert.equal(type, 'REQ')
      queueMicrotask(() => {
        for (const ev of [e1, e2valid, fake, e1]) this.onmessage?.({ data: JSON.stringify(['EVENT', sub, ev]) })
        this.onmessage?.({ data: JSON.stringify(['EOSE', sub]) })
      })
    }
    close() {}
  }
  const events = await fetchFromRelays({ kinds: [1], '#t': ['vulcao'] }, ['wss://ok.test'], { WebSocketImpl: FakeWS })
  assert.deepEqual(events.map((e) => e.content).sort(), ['primeiro', 'segundo'])
  assert.equal(events.length, 2)
})

test('perfil: parse só de kind 0 válido; npub volta para pubkey', () => {
  const id = createIdentity()
  const parsed = parseProfile(signProfile(id.secretKey, { name: 'Tupã', about: 'caldeira' }))
  assert.equal(parsed.name, 'Tupã')
  assert.equal(parsed.npub, id.npub)
  assert.equal(npubToPubkey(id.npub), id.publicKey)
  assert.equal(parseProfile(signPost(id.secretKey, 'não é perfil')), null)
  assert.throws(() => npubToPubkey(id.nsec))
})

test('seguir: kind 3 com p tags únicas e válidas', () => {
  const id = createIdentity()
  const other = createIdentity()
  const event = signFollowList(id.secretKey, [other.publicKey, other.publicKey, 'lixo'])
  assert.equal(event.kind, 3)
  assert.deepEqual(event.tags, [['p', other.publicKey]])
  assert.equal(isValidEvent(event), true)
})

import { signReaction, signReply, npubFromPubkey } from './focous.mjs'

test('interação: reação kind 7 e resposta kind 1 apontam para o post', () => {
  const author = createIdentity()
  const reader = createIdentity()
  const post = signPost(author.secretKey, 'post da caldeira')
  const reaction = signReaction(reader.secretKey, post)
  assert.equal(reaction.kind, 7)
  assert.deepEqual(reaction.tags, [['e', post.id], ['p', author.publicKey]])
  assert.equal(isValidEvent(reaction), true)
  const reply = signReply(reader.secretKey, post, 'concordo')
  assert.equal(reply.kind, 1)
  assert.ok(reply.tags.some((t) => t[0] === 'e' && t[1] === post.id))
  assert.equal(isValidEvent(reply), true)
  assert.throws(() => signReply(reader.secretKey, post, ' '))
  assert.throws(() => signReaction(reader.secretKey, { ...post, content: 'forjado' }))
  assert.equal(npubFromPubkey(author.publicKey), author.npub)
})

import { signProfileLink, parseProfileLink, profileLinkUrl } from './focous.mjs'

test('vínculo: prova de posse assinada liga a chave ao slug, e só a ele', () => {
  const id = createIdentity()
  const event = signProfileLink(id.secretKey, 'Tupa-Exemplo')
  assert.equal(event.kind, 30078)
  assert.equal(isValidEvent(event), true)
  const parsed = parseProfileLink(event, 'tupa-exemplo')
  assert.equal(parsed.slug, 'tupa-exemplo')
  assert.equal(parsed.npub, id.npub)
  assert.equal(parsed.url, profileLinkUrl('tupa-exemplo'))
  // Outra pessoa assinando o mesmo slug prova posse da chave dela, não do slug:
  // o parse devolve a npub de quem assinou, para o diretório conferir.
  const impostor = createIdentity()
  assert.equal(parseProfileLink(signProfileLink(impostor.secretKey, 'tupa-exemplo')).npub, impostor.npub)
  assert.equal(parseProfileLink(event, 'outra-pessoa'), null)
  assert.equal(parseProfileLink({ ...event, content: event.content.replace('tupa-exemplo', 'outra-pessoa') }), null)
  assert.equal(parseProfileLink(signPost(id.secretKey, 'não é vínculo')), null)
  assert.throws(() => signProfileLink(id.secretKey, 'slug com espaço'))
  assert.throws(() => signProfileLink(id.secretKey, '../etc'))
  assert.throws(() => signProfileLink(id.secretKey, ''))
})

import { extractMentions, classifyNotifications } from './focous.mjs'

test('menções e notificações: npub no texto vira p tag e notifica local', () => {
  const me = createIdentity()
  const other = createIdentity()
  const post = signPost(other.secretKey, 'oi ' + me.npub + ' e de novo ' + me.npub)
  assert.deepEqual(extractMentions(post.content), [me.publicKey])
  assert.deepEqual(post.tags.filter((t) => t[0] === 'p'), [['p', me.publicKey]])
  assert.deepEqual(extractMentions('npub1lixo e texto comum'), [])
  const mine = signPost(me.secretKey, 'meu post')
  const notes = classifyNotifications([
    post,
    signReaction(other.secretKey, mine),
    signReply(other.secretKey, mine, 'resposta'),
    signPost(me.secretKey, 'falando de mim ' + me.npub),
    { ...post, id: 'f'.repeat(64), content: 'forjado ' + me.npub },
    signPost(other.secretKey, 'sem menção'),
  ], me.publicKey)
  assert.deepEqual(notes.map((n) => n.type).sort(), ['mention', 'reaction', 'reply'])
})

import { signReel, reelVideoUrl } from './focous.mjs'

test('reel kind 22 com imeta de vídeo e perfil com foto do Google', () => {
  const id = createIdentity()
  const reel = signReel(id.secretKey, { title: 'Fala na Câmara', url: 'https://vulcao.org/videos/reels/x.mp4', speaker: 'Tupã' })
  assert.equal(reel.kind, 22)
  assert.equal(isValidEvent(reel), true)
  assert.equal(reelVideoUrl(reel), 'https://vulcao.org/videos/reels/x.mp4')
  assert.throws(() => signReel(id.secretKey, { title: 'x', url: 'http://inseguro.test/x.mp4' }))
  const profile = parseProfile(signProfile(id.secretKey, { name: 'Tupã', about: '', picture: 'https://lh3.googleusercontent.com/a/foto' }))
  assert.equal(profile.picture, 'https://lh3.googleusercontent.com/a/foto')
})
