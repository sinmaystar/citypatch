import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {archivePage} from './archive-page.mjs'
import {digest} from './site.mjs'
import {archivePath} from '../installation.mjs'

export function verifyArchive(path,city,sha256,excluded=[]){
  return JSON.parse(execFileSync('python3',['tools/survey/inventory.py',path,city,sha256,...excluded],
    {encoding:'utf8',stdio:['ignore','pipe','pipe']}))
}

export function editionArchive({city,plugins,survey},view){
  const archive=view?.archive??dataArchive(city)
  const enabled=new Set(plugins.flatMap(plugin=>plugin.layers??[]))
  const files=new Map(view?.layerAssets)
  for(const [layer,names] of Object.entries(archive.sources??{})){
    assert(view.layers.has(layer),'Unknown survey source layer '+layer+' in '+city.id)
    for(const name of names){
      assert(!files.has(name),'Duplicate survey owner for '+name+' in '+city.id)
      files.set(name,layer)
    }
  }
  const excluded=[...files].filter(([,layer])=>!enabled.has(layer)).map(([file])=>file)
  return {
    name:archive.name,
    write(target){
      archive.write(target,[...excluded])
      return verifyArchive(target,city.id,survey.sha256,excluded)
    }
  }
}

function dataArchive(city){
  return {
    name:city.id+'-Data.zip',
    write(target){execFileSync('python3',['tools/survey/archive.py',join('cities',city.id),target],{stdio:'inherit'})}
  }
}

// ODbL downloads must remain useful before a graphics context even exists.
// Each city gets its own page, archive identity and set of immutable parts.
export function buildSurvey(output,scratch,pack,home,archive){
  const {city}=pack
  const {name}=archive
  assert(/^[a-zA-Z0-9-]+\.zip$/.test(name),'Unsafe map filename')
  const target=join(scratch,city.id+'.zip')
  archive.write(target)
  const data=readFileSync(target)
  const span=8*1024*1024
  const parts=[]
  for(let offset=0;offset<data.length;offset+=span){
    const bytes=data.subarray(offset,offset+span)
    const partName='survey-'+String(parts.length+1).padStart(2,'0')+'.bin'
    const url=output.asset(partName,bytes)
    parts.push({url,name:partName,size:bytes.length,sha256:digest(bytes)})
  }
  const sha256=digest(data),path=archivePath(city.id,home)
  output.put(path,archivePage(pack,home,{name,parts,sha256}))
  return {name,path,size:data.length,sha256,parts}
}
