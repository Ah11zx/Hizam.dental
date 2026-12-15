import {test} from 'node:test'
import assert from 'node:assert/strict'
import {services,doctors,optionsFor,message} from './dist/catalog.mjs'
test('each service can be requested and has a compatible fixture',()=>{
 services.forEach(([title],i)=>{
  assert.ok(optionsFor(i).length)
  assert.ok(message(i).includes(title))
  for(const d of doctors)assert.equal(message(i,d).includes(d.name),d.services.includes(i))
 })
})
test('no preference, doctor only and generic requests',()=>{
 assert.equal(optionsFor(-1).length,doctors.length)
 assert.ok(message(-1,doctors[0]).includes(doctors[0].name))
 assert.ok(!message(-1).includes('undefined'))
})
