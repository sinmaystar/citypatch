import assert from 'node:assert/strict'
import {readdirSync,lstatSync,readFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

// Only reviewed scenery in this checkout can add rendering code. A studio
// --base or a contributed map never chooses a module or supplies one.
const root=fileURLToPath(new URL('../',import.meta.url))
const config=JSON.parse(readFileSync(join(root,'citypatch.json')))
const scenery=new Map()
for(const entry of config.scenery){
  assert(/^cities\/[a-z][a-z0-9-]*\/bundle\.mjs$/.test(entry),'Invalid scenery path')
  const id=entry.split('/')[1]
  assert(!scenery.has(id),'Duplicate scenery directory')
  scenery.set(id,new URL('../'+entry,import.meta.url))
}
export const standardScene=id=>!scenery.has(id)
export async function loadScenery(id,base='.'){
  const url=scenery.get(id)
  if(!url||resolve(base)!==resolve(root))return
  assert(lstatSync(url).isFile(),'Invalid scenery file for '+id)
  const {layers,layerAssets}=sceneryLayers(fileURLToPath(new URL('./',url)))
  const {template,archive,courtKinds,layoutSurface,clock=false}=await import(url.href)
  assert(typeof clock==='boolean','Expected a clock capability flag in '+id)
  assert(typeof layoutSurface==='function','Reviewed scenery needs a layoutSurface for '+id)
  return {layers,layerAssets,template,archive,courtKinds,clock,layoutSurface}
}

// Optional scenery and its exclusive city files travel together, even when
// a shared rendering module tries to import an asset indirectly.
export function sceneryLayers(cityRoot){
  const dir=join(cityRoot,'layers')
  const layers=new Set(),layerAssets=new Map()
  if(!lstatSync(dir,{throwIfNoEntry:false}))return {layers,layerAssets}
  assert(lstatSync(dir).isDirectory(),'Invalid scenery directory '+dir)
  const manifests=[]
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    const match=/^([a-z][a-z0-9-]*)[.](js|assets[.]json)$/.exec(entry.name)
    assert(entry.isFile()&&match,'Invalid scenery layer '+join(dir,entry.name))
    const [,name,type]=match
    if(type==='assets.json')manifests.push(name)
    else{
      layers.add(name)
      layerAssets.set('layers/'+entry.name,name)
    }
  }
  for(const name of manifests){
    const path=join(dir,name+'.assets.json')
    assert(layers.has(name),'Missing scenery layer for '+path)
    const assets=JSON.parse(readFileSync(path,'utf8'))
    assert(Array.isArray(assets)&&assets.length>0,'Expected exclusive scenery inputs in '+path)
    for(const file of assets){
      assert(typeof file==='string'&&/^(?:[a-zA-Z0-9_-]+[/])+[a-zA-Z0-9_-]+(?:[.][a-zA-Z0-9_-]+)+$/.test(file),
        'Invalid asset path in '+path+': '+file)
      assert(!layerAssets.has(file),'Duplicate scenery owner in '+path+': '+file)
      let current=cityRoot
      for(const part of file.split('/')){
        current=join(current,part)
        const stat=lstatSync(current,{throwIfNoEntry:false})
        assert(stat&&!stat.isSymbolicLink(),'Missing or linked asset in '+path+': '+file)
      }
      assert(lstatSync(current).isFile(),'Expected asset file in '+path+': '+file)
      layerAssets.set(file,name)
    }
  }
  return {layers,layerAssets}
}

// CITYPATCH_CITIES selects a non-empty ordered edition, e.g. when rehearsing a
// single city. Without it a missing preferred home falls back deterministically.
export function installed(base='cities',choice=process.env.CITYPATCH_CITIES){
  const ids=readdirSync(base,{withFileTypes:true})
    .filter(entry=>{
      assert(!entry.isSymbolicLink(),'Symlinks are not supported: '+entry.name)
      return entry.isDirectory()&&!entry.name.startsWith('.')
    }).map(entry=>entry.name).sort()
  assert(ids.length,'Install at least one city in '+base)
  if(choice!=null){
    const selected=choice.split(',')
    assert(selected.length===new Set(selected).size,'Repeated city in CITYPATCH_CITIES')
    for(const id of selected)assert(ids.includes(id),'City not installed: '+id)
    return selected
  }
  const home=ids.indexOf(config.home)
  if(home>0)ids.unshift(ids.splice(home,1)[0])
  return ids
}
export function available(city){
  return city.status!=='coming-soon'
}
export function installations(base='cities',choice=process.env.CITYPATCH_CITIES){
  return installed(base,choice).map(id=>{
    const city=JSON.parse(readFileSync(join(base,id,'city.json')))
    assert.equal(city.id,id,'City ID must match the directory')
    return city
  })
}
export function cityPath(id,home){
  return id===home?'/':'/'+id+'/'
}
export const pagePath=(id,home)=>cityPath(id,home).slice(1)+'index.html'
export const archivePath=(id,home)=>cityPath(id,home).slice(1)+'survey.html'
