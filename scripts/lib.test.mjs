import test from 'node:test'
import assert from 'node:assert/strict'
import { parseFeed, nearestCity, decodeEntities } from './lib.mjs'

test('nearestCity picks Poços de Caldas near its center and null far away', () => {
  assert.equal(nearestCity({ lat: -21.79, lon: -46.56 }), 'Poços de Caldas')
  assert.equal(nearestCity({ lat: -23.5, lon: -46.6 }), null)
})
test('parseFeed reads RSS items', () => {
  const xml = '<rss><channel><item><title><![CDATA[Olá &amp; mundo]]></title><link>https://x.test/a</link><pubDate>Fri, 04 Dec 2026 12:35:35 +0000</pubDate></item></channel></rss>'
  const [i] = parseFeed(xml)
  assert.equal(i.title, 'Olá & mundo'); assert.equal(i.link, 'https://x.test/a'); assert.ok(i.date.startsWith('2026-12-04'))
})
test('decodeEntities', () => assert.equal(decodeEntities('a &#8211; b'), 'a – b'))
