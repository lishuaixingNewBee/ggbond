// The island map loads its tile index and street plan as separate files.
import assert from 'node:assert/strict'
import test from 'node:test'
import {gzipSync} from 'node:zlib'
import worker from '../worker/index.js'
import {planResponse} from '../src/island/plan.js'
import {planFile} from '../src/island/planFile.js'

const ASSETS={async fetch(request){
  const {pathname}=new URL(request.url)
  return new Response(pathname,{headers:{'Content-Type':'text/plain'}})
}}
const get=path=>worker.fetch(new Request('https://example.com'+path),{ASSETS})

test('the island index and street plan are served as JSON, read afresh',async()=>{
  for(const path of ['/island/index.json','/island/plan.json']){
    const response=await get(path)
    assert.equal(response.status,200,path)
    assert.equal(response.headers.get('Content-Type'),'application/json',path)
    assert.equal(response.headers.get('Cache-Control'),'no-cache',path)
  }
})

test('island tiles are served and kept; other island files are not',async()=>{
  const tile=await get('/island/t0_0-ee0ba48453.bin')
  assert.equal(tile.status,200)
  assert.match(tile.headers.get('Cache-Control'),/immutable/)
  assert.equal((await get('/island/secret.txt')).status,404)
})

test('a compressed street plan is served intact for both page and tile readers',async()=>{
  const path='/island/plan-0123456789abcdef.bin'
  const table={fields:[],rows:[]}
  const data={version:3,streets:table,junctions:table,blocks:table,shore:table,piers:table}
  const payload=gzipSync(JSON.stringify(data))
  const original=globalThis.fetch
  globalThis.fetch=request=>worker.fetch(new Request(request),{ASSETS:{
    fetch:async()=>new Response(payload)
  }})
  try{
    const url='https://example.com'+path
    const served=await fetch(url)
    assert.equal(served.headers.get('Content-Type'),'application/octet-stream')
    assert.match(served.headers.get('Cache-Control'),/immutable/)
    assert.deepEqual(await (await planResponse(url)).json(),data)
    const tile=planFile(await (await planResponse(url)).arrayBuffer())
    assert.deepEqual(tile.near(0,0).streets,[])
  }finally{globalThis.fetch=original}
})

test('a missing island file fails by its name and status',async()=>{
  const {needJSON}=await import('../src/island/plan.js')
  const real=globalThis.fetch
  globalThis.fetch=async()=>new Response(null,{status:404})
  try{await assert.rejects(needJSON('https://example.com/island/plan.json'),/^Error: plan\.json 404$/)}
  finally{globalThis.fetch=real}
})
