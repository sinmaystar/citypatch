import {installations,available} from '../installation.mjs'
import {pluginRecipes,activePlugins} from './plugin-recipes.mjs'
import {regionalRecipes} from './regional-recipes.mjs'
import {registry} from '../plugins/registry.mjs'
import {language} from './language.mjs'
import {selection,geography} from './cities.mjs'
import {districts} from './districts.mjs'
import {atlasPlatform} from './atlas-platform.mjs'
import {enter} from './enter.mjs'
import assert from 'node:assert/strict'
import {readCatalog} from '../locales.mjs'
import {mapDownload} from './map-data.mjs'

async function arrival(ui,keyboard){
  const {p,report,snap,press,click,mobile,show,locale}=ui
  const city=report.city
  const labels=readCatalog('cities/'+city+'/locales')[locale]
  await enter(ui,keyboard)
  const location=labels['map.spawn.name']
  if(location)await p.locator('#play-status').filter({hasText:location}).waitFor({state:'attached'})
  else await p.waitForFunction(()=>document.querySelector('#play-status')?.textContent.trim())
  await snap('street')
  if(mobile)await click('#map')
  else await press('m')
  await show('#atlas')
  await show('#atlas canvas')
  if(ui.run.build.maps[city])await show('#atlas input[type="search"]')
  report.effects.atlas=(await p.locator('#atlas').innerText()).slice(0,320)
  assert(report.effects.atlas.trim())
  await snap('atlas')
}

const playing=installations().filter(available)
const ids=playing.map(c=>c.id)
function perCity(cities,profiles){
  return {entries:Object.fromEntries(cities.flatMap(({id:city})=>
    Object.entries(profiles).map(([name,profile])=>[city+'-'+name,{city,...profile}])))}
}
export const catalogue={
  language,
  selection,
  geography,
  districts,
  'atlas-platform':atlasPlatform,
  arrival:perCity(playing,{
    button:{drive:ui=>arrival(ui,false)},
    enter:{drive:ui=>arrival(ui,true)},
    touch:{mobile:true,drive:ui=>arrival(ui,false)}
  }),
  'map-data':perCity(playing.filter(c=>c.preset==='survey'),{
    title:{drive:ui=>mapDownload(ui,false)},
    atlas:{drive:ui=>mapDownload(ui,true)}
  })
}

for(const recipes of [pluginRecipes,await regionalRecipes(ids)]){
  for(const [id,group] of Object.entries(recipes)){
    assert(!Object.hasOwn(catalogue,id),'Conflicting verification feature '+id)
    catalogue[id]=group
  }
}

// Named journeys are fixtures for the cities they describe. Omit a fixture
// only when its city is not installed. Missing or broken play in an installed
// city must still fail. Every installed city also has a general journey.
export function availableFeatures(all,ids,plugins){
  const found=new Set(ids)
  const result={}
  for(const [key,group] of Object.entries(all)){
    const entries=Object.fromEntries(Object.entries(group.entries).filter(([,entry])=>{
      const city=entry.city??group.city
      const cities=[city,...entry.needs??[]]
      if(!cities.every(id=>found.has(id)))return false
      if(group.plugin&&!cities.every(id=>plugins?.get(id)?.has(group.plugin)))return false
      const required=[...group.needsPlugins??[],...entry.needsPlugins??[]]
      return required.every(id=>plugins?.get(city)?.has(id))
    }))
    if(Object.keys(entries).length)result[key]={...group,entries}
  }
  return result
}
const enabled=activePlugins(ids)
for(const plugins of enabled.values()){
  for(const id of plugins)if(!registry.has(id))plugins.delete(id)
}
export const features=availableFeatures(catalogue,ids,enabled)
