import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import test from 'node:test'
import { checkSeats, contourModel, geodesic } from './homeContour.ts'
const data = JSON.parse(readFileSync(new URL('../public/data/municipios/sedes-ibge.json', import.meta.url)))
test('all 13 IBGE seats use the exact reviewed ring assignments', () => {
  const {cities,rings}=contourModel(checkSeats(data));
  assert.deepEqual(rings.map(r=>r.count),[4,3,6]);
  assert.equal(new Set(cities.map(c=>c.slug)).size,13);
  assert.deepEqual([0,1,2].map(i=>cities.filter(c=>c.group===i).map(c=>c.slug).sort()), [
    ['aguas-da-prata','andradas','caldas','pocos-de-caldas'],
    ['bandeira-do-sul','ibitiura-de-minas','sao-joao-da-boa-vista'],
    ['botelhos','divinolandia','santa-rita-de-caldas','santo-antonio-do-jardim','sao-sebastiao-da-grama','vargem-grande-do-sul'],
  ]);
  assert.ok(cities.every(c=>Number.isFinite(c.x)&&Number.isFinite(c.y)&&!('km' in c)));
});
test('official seats plus the supplied approximate origin determine direction only',()=>{
  const city=data.cities.find(c=>c.slug==='pocos-de-caldas');
  const origin={...city,lat:-21.867,lon:-46.572};
  assert.ok(Math.abs(geodesic(origin,city).km-8.9)<.5);
  assert.ok(contourModel(checkSeats(data)).cities.find(c=>c.slug===city.slug).y<500);
});
test('do not replace the verified snapshot with incomplete or wrong identities', () => {
  assert.throws(()=>checkSeats({...data,cities:data.cities.slice(1)},data))
  const changed=structuredClone(data); changed.cities[1].ibge=1234567
  assert.throws(()=>checkSeats(changed,data))
})
