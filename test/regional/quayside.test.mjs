import test from 'node:test'
import assert from 'node:assert/strict'
import {cpSync,copyFileSync,readFileSync,mkdirSync,mkdtempSync,realpathSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createPublicModel,starter} from '../../tools/model-cli.mjs'
import {discover,newCity,validate,checkPack} from '../../tools/cities.mjs'
import {packPage} from '../../tools/build/packs.mjs'
import {site} from '../../tools/build/site.mjs'

const catalogue=await discover({choice:'quayside'})
const district=catalogue.packs.find(p=>p.city.id==='quayside')
const file=(path,value)=>writeFileSync(path,JSON.stringify(value))
function temp(t){
  const base=realpathSync(mkdtempSync(join(tmpdir(),'citypatch-packs-')))
  t.after(()=>rmSync(base,{recursive:true,force:true}))
  const place='cities/quayside'
  mkdirSync(join(base,place),{recursive:true})
  for(const name of ['locales','plugins'])cpSync(join(place,name),join(base,place,name),{recursive:true})
  for(const name of ['city.json','models.json','map.json'])copyFileSync(join(place,name),join(base,place,name))
  cpSync('models/tide-house',join(base,'models/tide-house'),{recursive:true})
  return base
}

test('adding a plugin-free district preserves the installed district plan',async t=>{
  const base=temp(t)
  newCity('waterfront','Waterfront',base)
  const {packs}=await discover({base})
  assert.deepEqual(packs.map(pack=>pack.city.id),['quayside','waterfront'])
  assert.deepEqual(packs[0].plugins.map(plugin=>plugin.id),district.plugins.map(plugin=>plugin.id))
  assert.deepEqual(packs[1].plugins,[])
})

test('private model overlays stay out of public pages and have no authority over public model IDs',async t=>{
  const base=temp(t)
  const privateCity=join(base,'.local/cities/quayside')
  const privateModel=join(base,'.local/models/hidden-house')
  mkdirSync(privateCity,{recursive:true})
  cpSync('models/tide-house',privateModel,{recursive:true})
  const write=()=>file(join(privateCity,'models.json'),[{...district.placements[0],model:'hidden-house',name:'LOCAL CANARY'}])
  write()
  file(join(privateModel,'model.json'),{...catalogue.models.get('tide-house').meta,id:'hidden-house',name:'LOCAL CANARY'})
  writeFileSync(join(base,'models/tide-house/source.py'),"raise RuntimeError('untrusted code')")
  const local=await discover({base,privateMode:true})
  const publicData=await discover({base})
  const page=content=>packPage('</head>',content.packs[0],content,site(base,'production','test'))
  assert.match(page(local),/LOCAL CANARY/)
  assert(!page(publicData).includes('LOCAL CANARY'))
  assert(!publicData.models.has('hidden-house'))
  assert.equal(page(publicData),page({...catalogue,packs:[district]}))
  // Even a stale, partially edited private manifest must not break CI.
  file(join(privateCity,'models.json'),[{model:'../wrong'}])
  assert.equal(page(await discover({base})),page(publicData))
  await assert.rejects(discover({base,privateMode:true}),/models.json/)
  write()
  symlinkSync(privateModel,join(base,'models/linked'))
  await assert.rejects(discover({base}),/Symlink/)
})

function invalid(mutate,pattern){
  const pack=structuredClone(district)
  mutate(pack)
  assert.throws(()=>checkPack(pack,catalogue.models),pattern)
}

test('walkable routes include neighbouring models and street furniture',()=>{
  invalid(p=>p.map.furnishings.push({kind:'lantern',x:12.22,z:6.32,yaw:0}),/Blocked doorway/)
  invalid(p=>p.map.stops[0].x=300,/Outside/)
  invalid(p=>p.placements[0].palette={Imaginary:'#999999'},/Missing material/)
  invalid(p=>p.placements.push(p.placements[0]),/Duplicate placement/)
  invalid(p=>p.placements[1].model='unknown',/Missing model/)
  invalid(p=>p.placements[1].x=2.98,/Blocked doorway/)
  invalid(p=>p.map.bounds.east=-15,/outside/i)
  // Previous street frontage left a 4.1 cm overlap between column bases.
  invalid(p=>p.placements[1].x=-6.12,/Overlapping solids/)
  invalid(p=>p.placements[1].yaw=.13,/Overlapping solids/)
  invalid(p=>p.map.furnishings.push({kind:'lantern',x:-2.79,z:1.98,yaw:0}),/Overlapping solids.*map/)
  assert.throws(()=>validate('model',{...catalogue.models.get('tide-house').meta,source:'../private.blend'}),/pattern/)
  assert.throws(()=>validate('models',[{...district.placements[0],address:'secret'}]),/additional/)
})

const enabled=id=>district.plugins.some(plugin=>plugin.id===id)
const fleet=p=>p.settings.find(row=>row.id==='cycling').vehicles
test('parked bicycles keep the arrival, other vehicles and their own exits clear',{skip:!enabled('cycling')},()=>{
  invalid(p=>Object.assign(fleet(p)[0],{x:p.map.spawn.x,z:p.map.spawn.z}),/Obstructed/)
  invalid(p=>Object.assign(fleet(p)[0],{x:fleet(p)[1].x,z:fleet(p)[1].z}),/Obstructed parking/)
  invalid(p=>Object.assign(fleet(p)[0],{x:-2.79,z:1.98}),/Obstructed parking/)
})

test('an enabled court sport needs a matching court',{skip:!enabled('badminton')},()=>{
  invalid(p=>p.map.courts.pop(),/Missing a badminton/)
})

test('an explicit public model uses the reviewed original, never a private project',async t=>{
  const base=temp(t)
  const city=join(base,'cities/quayside')
  const {destination}=starter('my-secret','quayside','blossom',base)
  writeFileSync(join(destination,'house.blend'),'private-file')
  assert.throws(()=>createPublicModel('my-secret','quayside','blossom',base),/unused/)
  assert.throws(()=>createPublicModel('assets',undefined,undefined,base),/reserved/)
  assert.throws(()=>createPublicModel('bad','quayside',undefined,base),/both/)
  assert.throws(()=>createPublicModel('bad','quayside','missing',base),/placement/)
  const model=createPublicModel('lighthouse','quayside','blossom',base)
  assert.deepEqual(readFileSync(join(model,'source.blend')),readFileSync('models/tide-house/starter.blend'))
  const snapshot=readFileSync(join(city,'models.json'))
  assert.throws(()=>createPublicModel('lighthouse','quayside','clay',base),/unused/)
  assert.throws(()=>createPublicModel('second','quayside','blossom',base),/placement/)
  assert.deepEqual(snapshot,readFileSync(join(city,'models.json')))
  const {packs,models}=await discover({base})
  const here=packs.find(p=>p.city.id==='quayside')
  assert.equal(here.placements.find(p=>p.id==='blossom').model,'lighthouse')
  assert.equal(here.placements.find(p=>p.id==='blossom').palette,undefined)
  assert(!models.has('my-secret'))
  const meta=models.get('lighthouse').meta
  assert.equal(meta.entryCheck.light,'reading')
  const modified={...meta,rights:'CC-BY-4.0'}
  assert.throws(()=>validate('model',modified),/changes/)
  const credited=validate('model',{...modified,changes:'Roof geometry adjusted'})
  const page=packPage('<head></head>',here,{packs,models:new Map([...models,['lighthouse',{...models.get('lighthouse'),meta:credited}]]),privateMode:false},{asset:name=>name})
  assert(page.includes('Roof geometry adjusted'))
  assert(!page.includes('private-file'))
  file(join(model,'model.json'),{...meta,entryCheck:{input:'forward',light:'ghost'}})
  await assert.rejects(discover({base}),/Missing entry check light/)
})
