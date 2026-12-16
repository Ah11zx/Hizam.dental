import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const page=readFileSync('dist/index.html','utf8')
test('pearl landing keeps original artwork and doctor shortcut',()=>{
 for(const token of ['data-edition="pearl"','./emerald.css','./pearl.webp','class="meet" href="#team"','id="team"'])assert.ok(page.includes(token))
})
test('review controls stay isolated from landing',()=>{
 assert.doesNotMatch(page,/class="concept-dock"/)
 assert.match(readFileSync('dist/compare.html','utf8'),/class="concept-dock"/)
})
