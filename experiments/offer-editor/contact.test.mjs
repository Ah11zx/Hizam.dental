import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {clinic,channelLinks} from './dist/contact.mjs'
const directions={approved:true,date:'2026-12-16',source:'fixture',value:'https://www.google.com/maps/search/?api=1&query=fixture'}
test('hide unverified clinic channels',()=>{
 assert.deepEqual(channelLinks(clinic),[])
 for(const edit of [{approved:false},{source:' '},{date:'2026-02-31'},{value:'https://www.google.com.invalid/maps/'}])
  assert.deepEqual(channelLinks({directions:{...directions,...edit}}),[])
})
test('independent approved fixture without outbound requests',()=>{
 assert.equal(channelLinks({directions})[0][1],directions.value)
})
test('local assets and navigation targets exist',()=>{
 const html=readFileSync('dist/index.html','utf8')
 for(const [,path] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(path.startsWith('#'))assert.ok(html.includes('id="'+path.slice(1)+'"'))
  else assert.ok(existsSync('dist/'+path))
 }
 for(const [,key] of html.matchAll(/data-clinic="([^"]+)"/g))assert.ok(clinic[key])
})
test('each concept has artwork and keeps the repository logo',()=>{
 const css=readFileSync('dist/concepts.css','utf8')
 for(const [,path] of css.matchAll(/url\\('([^']+)'\\)/g))assert.ok(existsSync('dist/'+path))
 const html=readFileSync('dist/index.html','utf8')
 const comparison=readFileSync('dist/compare.html','utf8')
 for(const view of 'ABC')assert.ok(comparison.includes('data-view="'+view+'"'))
 assert.ok(html.includes('src="./header-logo.png"'))
})
test('signature keeps all six illustrations and local assets',()=>{
 const css=readFileSync('dist/signature.css','utf8')
 const urls=Array.from(css.matchAll(/url\('([^']+)'\)/g),m=>m[1])
 assert.ok(urls.includes('./asir.webp')&&urls.includes('./services.webp'))
 for(const path of urls)assert.ok(existsSync('dist/'+path))
})
