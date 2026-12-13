import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chamberDownloadUrl, chamberSaveSource, fetchReelDownload } from './reelDownload.mjs'
const event = 'camara-2026-12-10', id = 'camara-2026-12-10-reel-26', url = chamberDownloadUrl(event, id, true, false)
const signal = new AbortController().signal
const mp4 = Uint8Array.of(0, 0, 0, 12, 102, 116, 121, 112, 0, 0, 0, 0)
const response = (data, headers = {}, status = 200) => new Response(data, { status, headers: { 'Content-Type': 'video/mp4', ...headers } })
test('only eligible Câmara originals use the allowlisted endpoint', () => {
  assert.match(url, /\/download\/camara-2026-12-10-reel-26$/)
  for (const args of [[event,id,false,false],[event,id,true,true],['almg',id,true,false],[event,'../../file',true,false]]) assert.equal(chamberDownloadUrl(...args), '')
})
test('bounded MP4 stream and credential-free, redirect-refusing fetch', async () => {
 const blob = await fetchReelDownload(url, signal, async (u, opts) => { assert.equal(u,url); assert.equal(opts.credentials,'omit'); assert.equal(opts.redirect,'error'); return response(mp4) }, 12)
 assert.deepEqual(new Uint8Array(await blob.arrayBuffer()), mp4)
 for (const [fixture,error] of [[response(mp4,{'Content-Length':'65'}),/size/],[response(mp4),/size/],[response(mp4,{'Content-Type':'text/html'}),/unavailable/],[response(mp4,{},206),/unavailable/],[response(new Uint8Array(12)),/unavailable/],[response(mp4,{'Content-Length':'13'}),/unavailable/]]) {
   const cap = error.source === 'size' && !fixture.headers.has('Content-Length') ? 11 : 64
   await assert.rejects(fetchReelDownload(url,signal,async()=>fixture,cap),error)
 }
 await assert.rejects(fetchReelDownload('https://example.org/clip', signal, async()=>{throw Error('should not fetch')}),/unavailable/)
})

test('explicit custom playback without download_url cannot use canonical Save', () => {
 const ver = { key:'A',file:'clip.mp4',v:123,visibility:'public' }
 const row = { file:'clip.mp4',v:123,active_version:'A',versions:[ver] }
 assert.equal(chamberSaveSource(row),true)
 assert.equal(chamberSaveSource({...row,v:undefined,versions:[{...ver,v:0}]}),true)
 for (const bad of [{...row,url:'https://example.org/custom.mp4'},{...row,src:'https://example.org/custom.mp4'},{...row,mp4:'https://example.org/custom.mp4'},{...row,download_url:'https://example.org/custom.mp4'},{...row,active_version:'B'},{...row,v:124},{...row,versions:[{...ver,file:'different.mp4'}]},{...row,versions:[{...ver,historical:true}]},{...row,versions:[{...ver,public_selector:false}]},{...row,versions:[{...ver,visibility:'private'}]},{...row,versions:[ver,ver]}]) assert.equal(chamberSaveSource(bad),false)
})
