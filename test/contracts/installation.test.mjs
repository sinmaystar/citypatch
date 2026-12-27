import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {archivePath,installed,pagePath,cityPath,loadScenery,sceneryLayers} from '../../tools/installation.mjs'
import {checkDependencies,checkLayerInputs} from '../../tools/build/dependencies.mjs'
import {availableFeatures} from '../../tools/verification/features.mjs'
import {regionalRecipes} from '../../tools/verification/regional-recipes.mjs'

test('no required city, explicit editions, an installed fallback and stable nested archive links',async t=>{
  const root=mkdtempSync(join(tmpdir(),'coasts-'))
  t.after(()=>rmSync(root,{force:true,recursive:true}))
  assert.throws(()=>installed(root,null),/at least one/)
  for(const name of ['dawn','beach','.wip'])mkdirSync(join(root,name))
  writeFileSync(join(root,'beach/bundle.mjs'),'throw Error("never import data as code")')
  assert.equal(await loadScenery('beach'),undefined)
  assert.deepEqual(installed(root,null),['beach','dawn'])
  assert.deepEqual(installed(root,'dawn,beach'),['dawn','beach'])
  for(const ids of ['dawn,dawn','a','../beach','dawn,',''])assert.throws(()=>installed(root,ids))
  const home=installed(root,'dawn')[0]
  assert.equal(pagePath('dawn',home),'index.html')
  assert.equal(cityPath('beach',home),'/beach/')
  assert.equal(archivePath('dawn',home),'survey.html')
  assert.equal(archivePath('beach',home),'beach/survey.html')
})

test('one regional renderer cannot load another city even indirectly',()=>{
  const edge=path=>checkDependencies({'cities/south/paint.js':{imports:[{path}]}},'cities/south')
  edge('src/models/paint.js')
  edge('cities/south/water.js')
  assert.throws(()=>edge('cities/south-east/private.js'),/Forbidden/)
  assert.throws(()=>checkDependencies({'cities/south/x.js':{imports:[]}},'cities/east'),/Foreign/)
})

test('journeys select installed fixtures, retaining every available entry with its original target',()=>{
  const fixtures={
    visit:{city:'north',entries:{one:{},two:{city:'south'},cross:{needs:['south']}}},
    birth:{city:'west',entries:{one:{}}}
  }
  assert.deepEqual(availableFeatures(fixtures,['north']),{visit:{city:'north',entries:{one:{}}}})
  assert.deepEqual(availableFeatures(fixtures,['south']),{visit:{city:'north',entries:{two:{city:'south'}}}})
  assert.deepEqual(availableFeatures(fixtures,['north','south','west']),fixtures)
})

test('a journey cannot use a disabled plugin at either end of a crossing',()=>{
  const pack={camera:{plugin:'camera',city:'east',entries:{
    normal:{},tour:{needs:['west']},album:{needsPlugins:['gallery']}
  }}}
  const ids=['east','west']
  const plugins=new Map(ids.map(id=>[id,new Set()]))
  plugins.get('east').add('camera')
  assert.deepEqual(Object.keys(availableFeatures(pack,ids,plugins).camera.entries),['normal'])
  plugins.get('west').add('camera')
  plugins.get('east').add('gallery')
  assert.deepEqual(availableFeatures(pack,ids,plugins),pack)
  plugins.get('east').delete('camera')
  assert.deepEqual(availableFeatures(pack,ids,plugins),{})
})

test('regional driver pairs appear only in their owning edition and honor optional plugins',async()=>{
  assert.deepEqual(await regionalRecipes([]),{})
  if(!installed('cities',null).includes('singapore'))return
  const regions=await regionalRecipes(['singapore'])
  const bare=availableFeatures(regions,['singapore'],new Map())
  assert.deepEqual(Object.keys(bare['jewel-gallery'].entries),['desktop'])
  assert(!Object.hasOwn(bare,'ridge-play'))
  assert.equal(typeof bare['sg-heritage'].entries.chijmes.drive,'function')
  const plugins=new Map([['singapore',new Set(['lifts','photography'])]])
  const enabled=availableFeatures(regions,['singapore'],plugins)
  assert.deepEqual(Object.keys(enabled['jewel-gallery'].entries),['desktop','touch'])
  assert.deepEqual(Object.keys(enabled['ridge-play'].entries),['pinnacle'])
})

test('disabled scenery cannot leak a route or its art through the city graph',t=>{
  const root=mkdtempSync(join(tmpdir(),'scenery-'))
  t.after(()=>rmSync(root,{force:true,recursive:true}))
  mkdirSync(join(root,'layers'))
  mkdirSync(join(root,'art'))
  writeFileSync(join(root,'layers/boats.js'),'')
  writeFileSync(join(root,'art/sails.js'),'')
  const list=assets=>writeFileSync(join(root,'layers/boats.assets.json'),JSON.stringify(assets))
  list(['art/sails.js'])
  const {layerAssets}=sceneryLayers(root)
  const check=(files,enabled)=>checkLayerInputs(Object.fromEntries(files.map(f=>['cities/sea/'+f,{}])),
    'cities/sea',layerAssets,enabled?[{layers:['boats']}]:[])
  check([],false)
  check(['art/sails.js','layers/boats.js'],true)
  assert.throws(()=>check(['layers/boats.js'],false),/disabled layer boats: cities[/]sea[/]layers[/]boats/)
  assert.throws(()=>check(['art/sails.js'],false),/disabled layer boats: cities[/]sea[/]art[/]sails/)
  assert.throws(()=>check(['layers/boats.js'],true),/Missing input for layer boats.*sails/)
  for(const files of [['../art/sails.js'],['art/../sails.js'],['art/missing.js'],['art/sails.js','art/sails.js']]){
    list(files)
    assert.throws(()=>sceneryLayers(root),/boats.assets.json/)
  }
})
