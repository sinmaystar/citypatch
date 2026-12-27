import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {basename} from 'node:path'
import {trafficLayout} from '../../tools/build/fleet.mjs'
import {packMesh} from '../../tools/build/mesh-planes.mjs'

// The on-disk Blender formats belong to this city. Only the reversible
// byte transform is shared with other packs.
export function resortMesh(raw,rows){
  const sections=[]
  for(const [,,,,,n,i] of rows){
    if(n)sections.push([2,n])
    if(i)sections.push([n<65536?4:5,i])
  }
  return packMesh(raw,sections)
}

export function heritageLayout(raw){
  const k=raw.indexOf(10)
  if(k<0)throw Error('Missing heritage header')
  const meta=JSON.parse(raw.toString('utf8',0,k))
  const sections=[[0,k+1]]
  for(const [,n,t] of meta.batches){
    if(n)sections.push([1,n])
    if(t)sections.push([n<65536?2:3,t])
  }
  return sections
}

export function archivePackets(web){
  return {name:'singapore-mesh-archives',setup(esbuild){
    esbuild.onLoad({filter:/[/\\](sg-heritage[/\\][^/\\]+|sg-cars[/\\]traffic)\.gz$/},({path})=>{
      const original=readFileSync(path)
      const raw=gunzipSync(original)
      const layout=basename(path)==='traffic.gz'?trafficLayout:heritageLayout
      const data=packMesh(raw,layout(raw))
      return {contents:data.length<original.length?data:original,loader:web?'file':'binary'}
    })
  }}
}
