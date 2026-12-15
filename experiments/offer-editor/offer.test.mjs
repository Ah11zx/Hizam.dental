import {test} from 'node:test'
import assert from 'node:assert/strict'
import {phase,change,request,summary,valid} from './dist/offer.mjs'
const d={titleField:'تجربة',terms:'تجربة',price:'123',kind:'دفعة أولى',start:'2030-01-02T00:00',end:'2030-01-02T00:01'}
const t=Date.parse('2030-01-01T21:00Z')
test('Riyadh start inclusive and end exclusive',()=>{
  assert.deepEqual([-1,0,59999,60000].map(ms=>phase(d,t+ms)),['مجدول','متاح الآن','متاح الآن','منتهٍ'])
})
test('invalid records hidden',()=>{
  for(const bad of [{price:'0'},{terms:' '},{end:d.start},{start:'invalid'},{kind:''}])
    assert.equal(valid({...d,...bad}),false)
})
test('price and payment type in message match card',()=>assert.ok(request(d).includes(summary(d)[1])))
test('stopped offer remains expired after restore',()=>{
  const stopped=change(change({},d),null)
  assert.equal(phase(stopped.current,t),'غير منشور')
  assert.equal(phase(stopped.previous,t+60000),'منتهٍ')
})
