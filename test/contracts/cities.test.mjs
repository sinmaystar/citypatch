import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,realpathSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {discover,newCity} from '../../tools/cities.mjs'
import {checkDependencies} from '../../tools/build/dependencies.mjs'
import {labelSpace} from '../../src/client/hud-surface.js'
import {fixedLoop,playerTicks} from '../../src/engine/loop.js'

test('a new city uses separate plugin settings and never executes local scripts',async t=>{
  const base=realpathSync(mkdtempSync(join(tmpdir(),'citypatch-packs-')))
  t.after(()=>rmSync(base,{recursive:true,force:true}))
  assert.throws(()=>newCity('../bad','bad',base),/Invalid/)
  assert.throws(()=>newCity('assets','bad',base),/reserved/)
  assert.throws(()=>newCity('target','<script>',base),/pattern/)
  const dir=newCity('waterfront','Waterfront',base)
  assert.throws(()=>newCity('waterfront','Again',base),/EEXIST/)
  writeFileSync(join(dir,'bundle.mjs'),"throw Error('untrusted code')")
  const {packs}=await discover({base})
  assert.deepEqual(packs.map(p=>p.city.id),['waterfront'])
  assert.deepEqual(packs[0].plugins,[])
  mkdirSync(join(dir,'plugins'))
  writeFileSync(join(dir,'plugins/missing-venue.json'),'{"enabled":true}')
  await assert.rejects(discover({base}),/Unknown plugin/)
})

test('resolved dependency edges enforce direction and isolate a surveyed city payload',()=>{
  const edge=(from,path,external=false)=>()=>checkDependencies({[from]:{imports:[{path,external}]}},'cities/waterfront')
  edge('plugins/trails/index.js','src/engine/math.js')()
  edge('src/models/kit.js','art/sg-flora/sculpt.js')()
  for(const pair of [
    ['src/engine/a.js','src/models/hero.js'],['src/models/a.js','plugins/homes/index.js'],
    ['src/gameplay/a.js','cities/waterfront/traffic.js'],['src/client/a.js','cities/waterfront/geo/atlas.jpg'],
    ['src/gameplay/a.js','node_modules/three/build/three.module.js',true],
    ['art/sg-people-head.js','cities/waterfront/a.js'],['src/client/a.js','.local/floorplan.glb']
  ])assert.throws(edge(...pair),/Forbidden/)
  assert.throws(()=>checkDependencies({'cities/waterfront/geo/atlas.jpg':{imports:[]}},'district'),/loads survey/)
})

test('two clients share a fixed timestep with bounded catch-up and no duplicate fast frames',()=>{
  let active=true
  const events=[]
  const loop=fixedLoop({active:()=>active,tick:s=>events.push(s),render:()=>events.push('frame')})
  loop.reset(0)
  for(const t of [5,10,16,20,24,33])loop.advance(t)
  assert.deepEqual(events,[1/60,'frame',1/60,'frame'])
  active=false;loop.advance(235)
  active=true;loop.reset(1000);loop.advance(1002)
  assert.equal(events.length,4)
  loop.advance(9000)
  assert.equal(events.length,11)
})

test('a new touch is not backdated into held input during a slow frame',()=>{
  const input={keys:new Set(['KeyW','KeyJ']),taps:new Set(['KeyJ','KeyQ']),dx:9,dy:2,mx:.4,mz:0}
  const frames=[],samples=[]
  const tick=playerTicks(input,(dt,controls)=>{
    const {keys,taps,dx,dy,mx}=controls
    samples.push([dt,[...keys],[...taps],dx,dy,mx])
  })
  const loop=fixedLoop({active:()=>true,tick,render:()=>frames.push(samples.length),catchUp:.2})
  loop.reset(0)
  loop.advance(1200)
  assert.deepEqual(frames,[12])
  assert.deepEqual(samples.slice(0,-1),Array(11).fill([1/60,['KeyW'],[],0,0,.4]))
  assert.deepEqual(samples.at(-1),[1/60,['KeyW','KeyJ'],['KeyJ','KeyQ'],9,2,.4])
  input.keys.delete('KeyJ')
  loop.advance(1217)
  assert.deepEqual(samples.at(-1),[1/60,['KeyW'],[],0,0,.4])
  input.keys.add('KeyJ')
  input.taps.add('KeyJ')
  loop.advance(1234)
  loop.advance(1434)
  assert.deepEqual(samples[13],[1/60,['KeyW','KeyJ'],['KeyJ'],0,0,.4])
  assert.deepEqual(samples.at(-1),[1/60,['KeyW','KeyJ'],[],0,0,.4])
})

test('returning from travel presents the arrival before the first simulation tick',t=>{
  t.mock.method(performance,'now',()=>2000)
  const events=[]
  let active=false
  const loop=fixedLoop({active:()=>active,tick:()=>events.push('tick'),render:()=>events.push('present')})
  loop.resume()
  assert.deepEqual(events,[])
  active=true
  loop.resume()
  assert.deepEqual(events,['present'])
  loop.advance(2017)
  assert.deepEqual(events,['present','tick','present'])
})

test('floating labels respect the live HUD, the screen edge and earlier annotations',()=>{
  const first=labelSpace(568,320)
  first.reserve(284,76,390,28)
  assert.equal(first.claim(110,80,74,18),false)
  assert.equal(first.claim(19,165,60,19),false)
  assert.equal(first.claim(280,185,77,22),true)
  assert.equal(first.claim(279,172,91,18),false)
  assert.equal(first.claim(NaN,190,61,25),false)
  assert.equal(labelSpace(568,320).claim(110,80,74,18),true)
})
