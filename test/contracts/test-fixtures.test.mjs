import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,rmSync,writeFileSync,readFileSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fixtureEdition,readFixtures,selectFixtures} from '../../tools/test-fixtures.mjs'

function scratch(t){
  const base=mkdtempSync(join(tmpdir(),'citypatch-test-selection-'))
  t.after(()=>rmSync(base,{recursive:true,force:true}))
  function put(path,value){
    const full=join(base,path)
    mkdirSync(join(full,'..'),{recursive:true})
    writeFileSync(full,value)
  }
  return {base,put}
}

test('regional fixtures are selected from installed city data and enabled packages',t=>{
  const {base,put}=scratch(t)
  put('cities/harbour/city.json','{}')
  put('cities/harbour/bundle.mjs','throw Error("city data must never run a script")')
  put('plugins/rowing/plugin.json','{}')
  put('plugins/rowing/build.mjs','throw Error("test selection must never run a plugin hook")')
  put('test/regional/harbour.test.mjs','')
  put('test/regional/rowing.test.mjs','')
  put('test/regional/island.test.mjs','')
  put('test/fixtures/harbour.json',JSON.stringify({contracts:{
    'test/regional/harbour.test.mjs':{},
    'test/regional/rowing.test.mjs':{plugins:['rowing']}
  }}))
  put('test/fixtures/island.json','{"contracts":{"test/regional/island.test.mjs":{}}}')
  const read=()=>selectFixtures(readFixtures(base),fixtureEdition(base),['contracts']).map(row=>row.test)
  assert.deepEqual(read(),['test/regional/harbour.test.mjs'])
  put('cities/harbour/plugins/rowing.json','{"enabled":true}')
  assert.deepEqual(read(),['test/regional/harbour.test.mjs','test/regional/rowing.test.mjs'])
  rmSync(join(base,'plugins/rowing'),{recursive:true})
  assert.throws(read,/cities[/]harbour[/]plugins[/]rowing.json.*Unknown plugin rowing/)
  rmSync(join(base,'cities/harbour/plugins/rowing.json'))
  assert.deepEqual(read(),['test/regional/harbour.test.mjs'])
})

test('broken reviewed fixtures still fail with the city absent',t=>{
  const {base,put}=scratch(t)
  const entry='test/regional/island.test.mjs'
  const path='test/fixtures/island.json'
  put(path,JSON.stringify({contracts:{[entry]:{}}}))
  assert.throws(()=>readFixtures(base),/Missing or linked test fixture input.*island.test.mjs/)
  put(entry,'')
  for(const options of [{plugins:['rowing','rowing']},{plugins:['../rowing']},{plugin:['rowing']},{args:['extra']}]){
    put(path,JSON.stringify({contracts:{[entry]:options}}))
    assert.throws(()=>readFixtures(base),/island.json.*island.test.mjs/)
  }
  for(const options of [{variants:[]},{variants:['touch']},{args:['desk'],variants:[['touch']]},{variants:[['a'],['a']]}]){
    put(path,JSON.stringify({diagnostics:{[entry]:options}}))
    assert.throws(()=>readFixtures(base),/island.json.*island.test.mjs/)
  }
  put(path,JSON.stringify({contracts:{'test/../build.mjs':{}}}))
  assert.throws(()=>readFixtures(base),/expected a reviewed script path/)
})

test('regional tests declare direct package imports, including inline browser bundles',()=>{
  for(const row of readFixtures()){
    const script=readFileSync(row.test,'utf8')
    const imports=/(?:from\s*|import\s*(?:\(\s*)?)['"](?:\.\.?\/)+(?:cities\/[^/]+\/)?plugins\/([a-z][a-z0-9-]*)(?:\/|\.json['"])/g
    for(const [,plugin] of script.matchAll(imports)){
      assert(row.plugins.includes(plugin),'test/fixtures/'+row.city+'.json — '+row.test+' needs '+plugin)
    }
  }
})

test('showroom and passport diagnostics require the plugins that supply their controls',()=>{
  const showroom='test/sg-cars-play.mjs',passport='test/sg-passport.mjs'
  const diagnostics=readFixtures().filter(row=>row.city==='singapore'&&[showroom,passport].includes(row.test))
  assert(diagnostics.every(row=>row.simulation))
  const enabled=new Set(diagnostics.flatMap(row=>row.plugins))
  const selection=()=>selectFixtures(diagnostics,new Map([['singapore',enabled]]),['diagnostics']).map(row=>row.test)
  assert.deepEqual(selection(),[showroom,passport,passport])
  assert.deepEqual(diagnostics.filter(row=>row.test===passport).map(row=>row.args),
    [['ci'],['ci-touch','drive','phone']])
  enabled.delete('ride-picker')
  assert.deepEqual(selection(),[showroom])
  enabled.add('ride-picker')
  enabled.delete('driving')
  assert.deepEqual(selection(),[])
})

test('city test entry points cannot silently drop out of regional regression',()=>{
  const paths=new Set(readFixtures().map(row=>row.test))
  for(const dir of ['test','test/regional']){
    for(const name of readdirSync(dir).filter(file=>file.endsWith('.mjs'))){
      const path=dir+'/'+name
      const source=readFileSync(path,'utf8')
      if(/from\s*['"]node:test['"]/.test(source)&&/(\.\.?\/)+cities\//.test(source)){
        assert(paths.has(path),path+' needs an entry in test/fixtures')
      }
    }
  }
})
