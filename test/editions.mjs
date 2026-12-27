import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {activePlugins,editionCases,pluginRecipes} from '../tools/verification/plugin-recipes.mjs'
import {available,installations} from '../tools/installation.mjs'
import {mergePair} from './support/merge-pair.mjs'
import {partition} from './support/partition.mjs'

const cities=installations().filter(available)
const plugins=activePlugins(cities.map(c=>c.id))
const [mode,...args]=process.argv.slice(2)
const specific=mode==='--plugins'
assert(!mode||(specific&&args.length<=2)||(mode==='--shard'&&args.length===1),
  'Use test:editions [-- --shard N/M] or test:plugins -- [city] [plugin]')
const fixtures=[]
if(!specific){
  for(const id of plugins.keys())fixtures.push(['test/bare-city.mjs',id])
  const pair=mergePair(cities,plugins)
  if(pair)fixtures.push(['test/plugin-merge.mjs',pair.city,...pair.ids])
  else console.log('No two independent plugins installed in the same playable city')
}
const [city,plugin]=specific?args:[]
const selected=editionCases(pluginRecipes,plugins).filter(run=>
  (!city||city===run.city)&&(!plugin||plugin===run.plugin))
if(city)assert(selected.length,'No matching plugin edition for '+[city,plugin].filter(Boolean).join('/'))
for(const run of selected)fixtures.push(['plugins/'+run.plugin+'/verify-editions.mjs',run.city])

const shard=mode==='--shard'?args[0]:undefined
const jobs=partition(fixtures,shard)
console.log('Edition fixtures',jobs.length,'of',fixtures.length,shard??'local')
for(const argv of jobs){
  console.log('VERIFY',...argv)
  const result=spawnSync(process.execPath,argv,{stdio:'inherit'})
  if(result.error)throw result.error
  if(result.status!==0)process.exitCode=1
}
