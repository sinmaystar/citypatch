import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import test from 'node:test'
import {readCatalog} from '../../tools/locales.mjs'
import rail from '../../cities/singapore/geo/rail.json' with {type:'json'}

test('Singapore travel catalogs cover stations and line IDs in all three languages',()=>{
  const keys=rail.flatMap(({id,stations})=>['line.'+id,...stations.map(({code})=>'station.'+code)])
  const tables=readCatalog('cities/singapore/locales/travel',keys)
  assert.equal(tables.en['station.EW14'],'Raffles Place')
  assert.equal(tables['zh-CN']['station.EW14'],'莱佛士坊')
  assert.equal(tables['zh-TW']['station.EW14'],'萊佛士坊')
  assert.equal(tables.en['line.DT'],'Downtown Line')
  assert.equal(tables['zh-TW']['line.DT'],'濱海市區線')
})

const copy={
  en:['Merlion Park','Street starting point','Raffles Place Station Exit F','After Blk 23','Bedok Jetty'],
  'zh-CN':['鱼尾狮公园','从街道起点出发','莱佛士坊地铁站 F 出口','第 23 座 后','勿洛码头'],
  'zh-TW':['魚尾獅公園','從街道起點出發','萊佛士坊地鐵站 F 出口','第 23 座 後','勿洛碼頭']
}
for(const [locale,words] of Object.entries(copy))test('Singapore travel text and atlas aliases in '+locale,()=>{
  const lang=locale==='en'?'en_US.UTF-8':locale.replace('-','_')+'.UTF-8'
  const output=execFileSync(process.execPath,['--input-type=module','-e',`
    import {featured} from './cities/singapore/travel/landmarks.js'
    import {mapLandmarks} from './src/client/atlas-content.js'
    import {locale} from './src/engine/locale.js'
    import {readCatalog} from './tools/locales.mjs'
    import map from './cities/singapore/map.json' with {type:'json'}
    import {busStopName} from './cities/singapore/transit/bus-names.js'
    import {layer} from './cities/singapore/layers/water-regions.js'
    const tables=readCatalog('cities/singapore/locales')
    map.spawn.name=tables[locale]['map.spawn.name']
    const [{id,name,label,aliases,x,z}]=mapLandmarks(map,[],tables)
    const stop=busStopName('Raffles Place Station Exit F')
    const block=busStopName('After Blk 23')
    const ground=layer({}).at(6703,-3347,4)
    const pier=featured.find(stop=>stop.id==='bedok-jetty')
    console.log(JSON.stringify({id,x,z,aliases,words:[name,label,stop,block,pier.name],
      habitat:ground.habitat,region:ground.zone}))
  `],{encoding:'utf8',env:{...process.env,LANG:lang,LC_ALL:lang}})
  assert.deepEqual(JSON.parse(output),{
    id:'start',x:-3074,z:-1295,aliases:['Merlion Park','鱼尾狮公园','魚尾獅公園'],words,
    habitat:'shore',region:'seafront'
  })
})

test('all shoreline polygons refer to stable localized survey keys',async()=>{
  const {waters}=await import('../../cities/singapore/art/sg-fish/habitat.js')
  const regions=Array.from(new Set(waters.map(row=>row[5])))
  assert(regions.length>=50)
  assert(regions.every(key=>/^water[.][a-z-]+$/.test(key)))
  readCatalog('cities/singapore/locales/water-regions',regions)
})
