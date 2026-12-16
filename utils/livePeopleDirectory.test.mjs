import { strict as assert } from 'node:assert'
import test from 'node:test'
import { comparePeople, directoryKey, distinctRoles, roleKey } from './livePeopleDirectory.mjs'
const entry = (id, display_name, city, roles = [], featured_rank = 0) => ({ id, display_name, city, roles, featured_rank })
test('Portuguese A–Z ignores featured rank and breaks ties consistently', () => {
  const people = [entry('1','Zeca','Caldas',[],1),entry('4','Élia','Poços de Caldas'),entry('3','Ágata','Caldas'),entry('2','Elia','Botelhos')]
  assert.deepEqual(people.toSorted(comparePeople).map(p=>p.id),['3','2','4','1'])
  assert.equal(directoryKey('  Águas da Prata '),'aguas da prata')
})
test('hosts share one filter, while artivism and activism remain distinct', () => {
  const people = [entry('1','Ana','Caldas',['ANFITRIÃ','artivista']),entry('2','Bia','Caldas',['anfitrião','agente cultural']),entry('3','Caio','Poços de Caldas',['ativista'])]
  assert.deepEqual(distinctRoles(people),[['agente cultural','Agentes culturais'],['anfitriao','Anfitriões'],['artivista','artivista'],['ativista','ativista']])
  assert.deepEqual(people.filter(p=>p.city==='Caldas'&&p.roles.some(r=>roleKey(r)==='anfitriao')).map(p=>p.id),['1','2'])
})
