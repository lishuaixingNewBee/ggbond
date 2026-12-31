import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8')

test('branding stays off the loading and gameplay screens',()=>{
  assert.doesNotMatch(read('index.html')+read('src/main.js')+read('src/screen.css'),/made-with|dawn-made|RenderBoy/i)
})

test('local course editor and results have no publishing controls or network dependency',()=>{
  for (const file of ['index','maker','card']) {
    const source = read('src/game/courses/'+file+'.js')
    assert.doesNotMatch(source,/from ['"].*net\.js|data-act="(?:share|publish)"|ticket\(/,file)
  }
})
