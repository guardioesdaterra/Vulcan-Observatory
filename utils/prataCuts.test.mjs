import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parsePrataCuts, prataCutId, PRATA_COLLECTION, PRATA_MEDIA_ROOT } from './prataCuts.mjs'
const fixture = () => ({ id: PRATA_COLLECTION, cuts: Array.from({ length:44 }, (_,i) => ({ id:prataCutId(i+1) })) })
test('exact 44 canonical ids only; construct same documented endpoint', () => {
  const rows = parsePrataCuts(fixture()); assert.equal(rows.length,44); assert.equal(rows[0].number,'01'); assert.equal(rows[43].url, PRATA_MEDIA_ROOT + prataCutId(44) + '.mp4')
})
test('reject missing/duplicate/out-of-range ids, unexpected url or other catalog', () => {
  for (const alter of [x=>x.cuts.pop(),x=>x.cuts[1]=x.cuts[0],x=>x.cuts[43].id=prataCutId(45),x=>x.cuts[0].url='https://invalid.example/',x=>x.id='other']) { const x=fixture(); alter(x); assert.deepEqual(parsePrataCuts(x),[]) }
  assert.deepEqual(parsePrataCuts(null),[])
})
