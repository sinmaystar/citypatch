import {test} from 'node:test'
import assert from 'node:assert/strict'
import {unlinkSync,cpSync,existsSync,mkdirSync,mkdtempSync,realpathSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {studio} from '../../tools/studio.mjs'

function district(t){
  const base=realpathSync(mkdtempSync(join(tmpdir(),'citypatch-studio-')))
  t.after(()=>rmSync(base,{recursive:true,force:true}))
  for(const path of ['cities/quayside','models/tide-house'])cpSync(path,join(base,path),{recursive:true})
  // An unrelated work in progress should not break a single-city edit.
  mkdirSync(join(base,'models/unfinished'))
  return base
}

test('a studio rebuild swaps the preview only after validation and never serves Blender sources',async t=>{
  const base=district(t)
  const app=await studio({base,place:'blossom',watchFiles:false})
  try{
    const read=async file=>{
      const res=await fetch(app.url+file)
      assert(res.ok)
      assert.equal(res.headers.get('Cache-Control'),'no-store')
      return res
    }
    const status=async()=> (await read('_studio.json')).json()
    const html=async()=> (await read('')).text()
    const initial=await html()
    const pack=JSON.parse(initial.match(/id="city-pack">([^<]+)</)[1])
    assert.equal(pack.city.id,'quayside')
    assert.equal(pack.cities.length,1)
    assert.match(initial,/id="studio-meta"/)
    const page=await (await read('plan.html')).text()
    const plan=JSON.parse(page.match(/id="studio-data"[^>]*>([^<]+)</)[1])
    assert.deepEqual(plan.editable,pack.placements.map(x=>x.id))
    assert(!page.includes('starter.blend')&&!page.includes(base))
    assert(plan.library['tide-house'].triangles>0)
    assert.deepEqual(plan.library['tide-house'].solids,pack.library['tide-house'].solids)
    assert.equal((await fetch(app.url+'plan.html',{method:'POST'})).status,405)
    assert.equal((await fetch(app.url+'plan.html',{headers:{origin:'https://example.org'}})).status,403)
    assert.equal(pack.map.spawn.name,'花信')
    assert.equal((await (await read('release.json')).json()).channel,'studio')
    assert.equal((await fetch(app.url+'models/tide-house/starter.blend')).status,404)
    assert.equal((await fetch(app.url+'_studio.json',{headers:{origin:'https://example.org'}})).status,403)
    const missing=join(base,'cities/quayside/plugins/bad-idea.json')
    writeFileSync(missing,JSON.stringify({enabled:true}))
    await app.refresh()
    assert.equal((await status()).version,'1')
    assert.match((await status()).error,/Unknown plugin/)
    assert.equal(await html(),initial)
    unlinkSync(missing)
    writeFileSync(join(base,'cities/quayside/plugins/trail.json'),JSON.stringify({enabled:false}))
    await Promise.all([app.refresh(),app.refresh()])
    assert.deepEqual(await status(),{version:'3',error:null})
    const fresh=JSON.parse((await html()).match(/id="city-pack">([^<]+)</)[1])
    assert(pack.plugins.some(p=>p.id==='trail'))
    assert(!fresh.plugins.some(p=>p.id==='trail'))
    const cache=await read(pack.library['tide-house'].url.slice(1))
    assert.equal(cache.headers.get('Content-Type'),'model/gltf-binary')
    await cache.arrayBuffer()
  }finally{await app.close()}
  assert(!existsSync(app.directory))
  await assert.rejects(fetch(app.url))
})

test('unknown places and the wrong preview mode fail before listening', async t=>{
  const base=district(t)
  await assert.rejects(studio({base,place:'missing'}),/No placement/)
  await assert.rejects(studio({base,city:'quayside',privateMode:true}),/Cannot read/)
})
