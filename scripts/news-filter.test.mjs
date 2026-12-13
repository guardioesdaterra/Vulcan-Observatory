import test from 'node:test'
import assert from 'node:assert/strict'
import { scoreItem, decide, citiesIn } from './news-filter.mjs'
const k = (title, o = {}, w = false) => decide(scoreItem({ title, ...o }), { wide: w })
test('keeps place + topic', () => {
  assert.equal(k('Poços de Caldas apresenta a Sinfonia das Águas nesta sexta').keep, true)
  assert.equal(k('INB: barragem em Caldas segue em Emergência 1').keep, true)
  assert.equal(k('Terras raras: projeto em Poços de Caldas recebe licença').keep, true)
})
test('rejects celebrity, sport, police, other Caldas', () => {
  assert.equal(k('Chitãozinho e Xororó fazem um dos últimos shows juntos, em navio').keep, false)
  assert.equal(k('Caldas Novas tem água termal contaminada').keep, false)
  assert.equal(k('Campeonato: time de Poços de Caldas vence por 2 a 0').keep, false)
  assert.equal(k('Homem é preso em Andradas após atropelar pedestre').keep, false)
  assert.equal(k('Água potável: nova lei do Congresso').keep, false)
})
test('Santa Rita de Caldas is not Caldas', () => {
  assert.deepEqual(citiesIn('Obra em Santa Rita de Caldas'), ['Santa Rita de Caldas'])
  assert.deepEqual(citiesIn('Poços de Caldas e Caldas'), ['Poços de Caldas', 'Caldas'])
})
test('municipal feed gives the place', () => {
  assert.equal(k('Caldas declara situação de emergência por chuvas intensas', { municipal: 'Caldas' }).keep, true)
  assert.equal(k('1ª Taça Esporte Escola Futsal', { municipal: 'Caldas' }).keep, false)
})

test('new municipalities are recognised, Divinolândia de Minas is not Divinolândia', () => {
  assert.deepEqual(citiesIn('Obra em Santo Antônio do Jardim e Vargem Grande do Sul'), ['Santo Antônio do Jardim', 'Vargem Grande do Sul'])
  assert.deepEqual(citiesIn('Botelhos e São Sebastião da Grama'), ['Botelhos', 'São Sebastião da Grama'])
  assert.deepEqual(citiesIn('Prefeitura de Divinolândia de Minas'), [])
  assert.deepEqual(citiesIn('Bandeira do Sul e Divinolândia'), ['Bandeira do Sul', 'Divinolândia'])
})
