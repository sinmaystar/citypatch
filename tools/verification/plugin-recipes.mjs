import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {localFile,slug} from '../content-file.mjs'
import {languages} from '../../src/engine/locale.js'
import {registry,settings} from '../plugins/registry.mjs'

const folder=id=>new URL('../../plugins/'+id+'/',import.meta.url)

// Like the game build, proof drivers come exclusively from reviewed packages.
// Map data can enable a package but cannot choose a script or a test runner.
async function discover(){
  const result={}
  for(const id of registry.keys()){
    const path=name=>fileURLToPath(new URL(name,folder(id)))
    const driver=path('verify.mjs'),recipe=path('verification.md')
    const edition=path('verify-editions.mjs')
    if(!existsSync(driver)&&!existsSync(recipe)&&!existsSync(edition))continue
    localFile(driver)
    localFile(recipe)
    const {default:group,checkCity}=await import(new URL('verify.mjs',folder(id)))
    if(checkCity!==undefined)assert.equal(typeof checkCity,'function',driver+' /checkCity')
    assert(group?.entries&&Object.keys(group.entries).length,driver+' must default-export {entries}')
    if(group.editions!==undefined||existsSync(edition)){
      checkEditions(group.editions,driver)
      localFile(edition)
    }
    for(const [key,entry] of Object.entries(group.entries)){
      const where=driver+' /entries/'+key
      for(const list of [entry.needs,entry.needsPlugins,group.needsPlugins]){
        if(list!==undefined)assert(Array.isArray(list)&&list.every(name=>/^[a-z][a-z0-9-]{0,47}$/.test(name)),where+' expects an array of package identifiers')
      }
      assert(/^[a-z0-9-]+$/.test(key)&&typeof entry.drive==='function',where+' needs a named drive(ui)')
      if(entry.locale!==undefined)assert(languages.includes(entry.locale),where+' needs one of '+languages.join(', '))
      assert(typeof (entry.city??group.city)==='string',where+' needs a city')
    }
    result[id]={...group,plugin:id,checkCity}
  }
  return result
}

export function checkEditions(rows,driver){
  assert(Array.isArray(rows)&&rows.length,driver+' /editions needs at least one city for verify-editions.mjs')
  const seen=new Set()
  for(const [index,row] of rows.entries()){
    const where=driver+' /editions/'+index
    assert(typeof row?.city==='string'&&slug.test(row.city),where+' needs a city identifier')
    assert(!seen.has(row.city),where+' duplicates '+row.city)
    seen.add(row.city)
    for(const key of Object.keys(row))assert(['city','needsPlugins'].includes(key),where+' unknown key '+key)
    if(row.needsPlugins!==undefined)assert(Array.isArray(row.needsPlugins)&&row.needsPlugins.every(id=>
      typeof id==='string'&&slug.test(id)),where+' /needsPlugins needs package identifiers')
  }
}

export function editionCases(recipes,installed){
  const cases=[]
  for(const [plugin,group] of Object.entries(recipes)){
    for(const {city,needsPlugins=[]} of group.editions??[]){
      const required=[plugin,...group.needsPlugins??[],...needsPlugins]
      if(required.every(id=>installed.get(city)?.has(id)))cases.push({plugin,city})
    }
  }
  return cases
}

export const pluginRecipes=await discover()

export function activePlugins(ids){
  return new Map(ids.map(id=>[id,new Set(settings('cities/'+id).filter(row=>row.enabled).map(row=>row.id))]))
}
