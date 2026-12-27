import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,writeFileSync,rmSync,realpathSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {registry,validateManifest,resolvePlan,vehiclePlan,settings,surfaceNames} from '../../tools/plugins/registry.mjs'
import {checkDependencies} from '../../tools/build/dependencies.mjs'

test('whole-repository checks still inspect every installed package',()=>{
  for(const [id,plugin] of registry){
    assert.equal(typeof plugin.validate,'function',id)
    assert.equal(typeof plugin.validateSite,'function',id)
    assert.equal(typeof plugin.hooks,'object',id)
  }
})

function plugin(id,extra={}){
  const manifest={id,api:1,title:id,version:'1.1.0',requires:[],dependencies:{},conflicts:[],...extra}
  validateManifest(manifest,id)
  return {...manifest,validate(){}}
}
function select(definitions,choice=definitions.map(d=>d.id)){
  const plugins=new Map(definitions.map(d=>[d.id,d]))
  const requested=choice.map(value=>typeof value==='string'?{id:value,enabled:true}:value)
  return resolvePlan(requested,{plugins,city:'delta',available:new Set(['terrain'])})
}

test('installed sites can support vehicles without tying their controllers to one map',()=>{
  const stand={id:'deck',name:'Pier',x:2,z:4,y:2.25}
  const plan=[{id:'ride',enabled:true},{id:'port',enabled:true,sites:[stand],priority:-30}]
  plan[0].vehicles=[{kind:'truck',x:0,z:2,id:1}]
  plan[1].vehicles=[{kind:'truck',x:1,z:1,id:0,site:'deck'}]
  const map={}
  const seen=[]
  const ride=plugin('ride')
  ride.hooks={vehicleKinds:['truck'],check:({map})=>seen.push(map.vehicles)}
  const plugins=new Map([['ride',ride],['port',plugin('port')]])
  const select=()=>resolvePlan(plan,{plugins,city:'delta',map,available:new Set()}).map(o=>o.id)
  assert.deepEqual(select(),['port','ride'])
  assert.deepEqual(seen[0],[{kind:'truck',x:1,z:1,y:2.25,id:0},{kind:'truck',x:0,z:2,id:1}])
  plan[1].enabled=false
  assert.deepEqual(select(),['ride'])
  assert.deepEqual(seen[1],[{kind:'truck',x:0,z:2,id:1}])
  assert.deepEqual(vehiclePlan([plan[0]],'delta').vehicles,[{kind:'truck',x:0,z:2,id:1}])
  const extra={id:'other',enabled:true,vehicles:[{kind:'truck',x:3,z:4}]}
  assert.equal(vehiclePlan([extra,...plan],'delta').vehicles.at(-1).id,'other-0')
  extra.vehicles[0].id=1
  assert.throws(()=>vehiclePlan([extra,...plan],'delta'),/ride.*vehicles.*already used.*other/)
  plan[1].enabled=true
  stand.id='pier'
  assert.throws(select,/delta.*vehicles\/0\/site.*port.*deck/)
  assert(!('y' in plan[1].vehicles[0]),'the source placement was mutated')
})

test('dependency order is stable and disabled entries create no instance',()=>{
  const a=plugin('clockwork'),b=plugin('lesson',{dependencies:{clockwork:'^1.0.0'}})
  const order=select([a,b,plugin('quiet'),plugin('board')],[
    'board','lesson',{id:'quiet',enabled:false},'clockwork'
  ])
  assert.deepEqual(order.map(o=>o.id),['board','clockwork','lesson'])
})
test('authors can locate a missing package, a bad version, a conflict or a cycle',()=>{
  const a=plugin('clockwork'),b=plugin('lesson',{dependencies:{clockwork:'^1.0.0'}})
  assert.throws(()=>select([a],['unknown']),/cities\/delta\/plugins\/unknown.json.*[Uu]nknown/)
  assert.throws(()=>select([a,b],['lesson']),/lesson.json.*clockwork@\^1.0.0/)
  assert.throws(()=>select([a,b],['clockwork','clockwork']),/clockwork.json.*duplicate/)
  assert.throws(()=>select([a,plugin('lesson',{dependencies:{clockwork:'^2.0.0'}})]),/lesson.json.*clockwork@\^2.0.0.*1.1.0/)
  assert.throws(()=>select([a,plugin('lesson',{conflicts:['clockwork']})]),/lesson.json.*conflicts.*clockwork.json/)
  assert.throws(()=>select([plugin('clockwork',{dependencies:{lesson:'*'}}),b]),/clockwork.json.*cycle.*lesson.*clockwork/)
  assert.throws(()=>plugin('lesson',{version:'whatever'}),/lesson\/plugin.json.*version/)
  assert.throws(()=>plugin('lesson',{dependencies:{clockwork:'unknown'}}),/lesson\/plugin.json.*range/)
  assert.throws(()=>plugin('lesson',{api:42}),/lesson\/plugin.json.*api/)
})
test('capabilities are required on the chosen map, not in some other installed city',()=>{
  const vessel=plugin('vessel',{requires:['water']})
  assert.throws(()=>select([vessel]),/cities\/delta\/plugins\/vessel.json.*water/)
  assert.deepEqual(select([vessel],[{id:'vessel',enabled:false}]),[])
})
test('city contributions are JSON only, with no script, entry path or grant escape',t=>{
  const dir=realpathSync(mkdtempSync(join(tmpdir(),'citypatch-settings-')))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const folder=join(dir,'plugins')
  mkdirSync(folder)
  const file=join(folder,'inlet.json')
  for(const key of ['script','entry','controller','requires','assets','path']){
    writeFileSync(file,JSON.stringify({enabled:true,[key]:'./run.js'}))
    assert.throws(()=>settings(dir),new RegExp('inlet.json.*'+key))
  }
  writeFileSync(file,JSON.stringify({enabled:true}))
  writeFileSync(join(folder,'foreign.js'),"throw Error('executed city data')")
  assert.throws(()=>settings(dir),/foreign.js.*json/)
})
test('resolved browser graph rejects even lazy imports across owners',()=>{
  const edge=(from,to,enabled)=>()=>checkDependencies({[from]:{imports:[{path:to,kind:'dynamic-import'}]}},undefined,enabled)
  const entry='plugins/fable/index.js'
  edge(entry,'plugins/fable/controls.js')()
  for(const dependency of ['plugins/tales/index.js','cities/delta/private.js','src/client/world.js','src/models/stage-material.js','src/engine/progress.js','src/client/plugin-list.js'])
    assert.throws(edge(entry,dependency),/Forbidden dependency/)
  assert.throws(edge('src/engine/loop.js',entry),/Forbidden dependency/)
  assert.throws(edge(entry,'src/engine/math.js',['tales']),/Disabled plugin/)
})

test('surfaces follow consumers in the selected edition',()=>{
  const city=['sky','rock','wood']
  assert.deepEqual(surfaceNames({plugins:[]},city),city)
  const cliff=plugin('cliff',{surfaces:['basalt']})
  const reef=plugin('reef',{surfaces:['sand','basalt']})
  const catalog=new Map([cliff,reef].map(p=>[p.id,p]))
  assert.deepEqual(surfaceNames({plugins:[cliff]},[],catalog),['basalt'])
  assert.deepEqual(surfaceNames({plugins:[cliff,reef]},[],catalog),['basalt','sand'])
  assert.deepEqual(surfaceNames({plugins:[reef]},[...city,'sand'],catalog),[...city,'sand','basalt'])
  assert.throws(()=>plugin('fable',{surfaces:['../escape']}),/surfaces/)
})

test('conflict-free merges cannot conceal a repeated key in a plugin setting',t=>{
  const dir=realpathSync(mkdtempSync(join(tmpdir(),'citypatch-duplicate-')))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const folder=join(dir,'plugins')
  mkdirSync(folder)
  const file=join(folder,'inlet.json')
  writeFileSync(file,'{"enabled":true,"config":{"a":[{"k":"}"}],"\\u0061":3}}')
  assert.throws(()=>settings(dir),/inlet.json.*Duplicate JSON key "a"/)
  writeFileSync(file,'{"enabled":true,"config":{"a":[{"k":"}"},{"k":"{"}]}}')
  assert.equal(settings(dir)[0].config.a.length,2)
})

test('reading weather on a survey does not imply a writable clock',async()=>{
  const {capabilities}=await import('../../tools/plugins/registry.mjs')
  const survey={classes:[0]},map={}
  const light=plugin('light',{requires:['clock']})
  const plan=scene=>resolvePlan([{id:'light',enabled:true}],{city:'city',available:capabilities(map,survey,[],new Set(),scene),
    plugins:new Map([['light',light]])})
  assert(capabilities(map,survey,[]).has('weather'))
  assert.throws(()=>plan(),/cities[/]city[/]plugins[/]light.json.*clock/)
  assert.equal(plan({clock:true})[0].id,'light')
})

test('world render and readback grants require their declared lifecycle',()=>{
  for(const [world,scope] of [
    ['world-composite','composite'],['world-viewport','render'],['world-depth','media']
  ]){
    assert.throws(()=>plugin('scene',{requires:[world]}),new RegExp('scene/plugin.json.*'+world+' requires '+scope))
    assert.deepEqual(plugin('scene',{requires:[scope,world]}).requires,[scope,world])
  }
})
