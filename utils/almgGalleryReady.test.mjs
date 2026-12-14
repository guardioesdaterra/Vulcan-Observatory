import test from 'node:test'
import assert from 'node:assert/strict'
import { ALMG_ID } from './almgPublication.mjs'
import { almgGalleryReadyIds } from './almgGalleryReady.mjs'
const revision = 'a'.repeat(64)
const ids = Array.from({length:27},(_,i)=>`${ALMG_ID}-reel-${String(i+1).padStart(2,'0')}`)
const reels=ids.map(id=>{const url=`https://vulcan-preview.earthguardians-host.workers.dev/api/reels/archive/${id}.mp4`;return {id,url,download_url:url+'?download=1'}})
const event={id:ALMG_ID,publication_revision:revision,reels}
test('existing marker cannot authorize any media while footage is unverified',()=>assert.deepEqual([...almgGalleryReadyIds([event],revision)],[]))
test('future verified receipt intersects the exact matching and unique ALMG manifest only',()=>{ const receipt={revision,readyIds:[ids[2]]}; assert.deepEqual([...almgGalleryReadyIds([event],revision,receipt)],[ids[2]]); for(const events of [[],[event,event],[{...event,reels:reels.slice(1)}],[{...event,publication_revision:'b'.repeat(64)}],[{...event,reels:[{...reels[0],url:'https://example.com/a.mp4'},...reels.slice(1)]}]]) assert.equal(almgGalleryReadyIds(events,revision,receipt).size,0) })
test('duplicates, another cohort, out-of-range IDs and stale receipts are rejected',()=>{for(const receipt of [{revision,readyIds:[ids[2],ids[2]]},{revision,readyIds:['prata-ativa-2024-reel-03']},{revision,readyIds:[`${ALMG_ID}-reel-28`]},{revision:'b'.repeat(64),readyIds:ids}]) assert.equal(almgGalleryReadyIds([event],revision,receipt).size,0)})
