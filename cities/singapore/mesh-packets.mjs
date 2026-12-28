import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {basename} from 'node:path'
import {strides} from '../../src/engine/mesh-planes.js'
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

function heritageHeader(raw){
  const k=raw.indexOf(10)
  if(k<0)throw Error('Missing heritage header')
  return {meta:JSON.parse(raw.toString('utf8',0,k)),start:k+1}
}

function heritageSections([,n,t]){
  const sections=[]
  if(n)sections.push([1,n])
  if(t)sections.push([n<65536?2:3,t])
  return sections
}

export function heritageLayout(raw){
  const {meta,start}=heritageHeader(raw)
  return [[0,start],...meta.batches.flatMap(heritageSections)]
}

function zoneBounds(raw,offset,batches){
  const boxes=[]
  for(const batch of batches){
    const [band,n]=batch
    if(band===1){
      let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity
      for(let i=offset;i<offset+n*6;i+=6){
        const x=raw.readInt16LE(i),z=raw.readInt16LE(i+4)
        minX=Math.min(minX,x);minZ=Math.min(minZ,z)
        maxX=Math.max(maxX,x);maxZ=Math.max(maxZ,z)
      }
      boxes.push([minX,minZ,maxX,maxZ].map(v=>v*.01))
    }
    for(const [id,count] of heritageSections(batch))offset+=strides[id]*count
  }
  return boxes
}

function monumentPackets(raw){
  const {meta,start}=heritageHeader(raw)
  const split=meta.batches.findIndex(([band])=>band!==0)
  const base=meta.batches.slice(0,split),detail=meta.batches.slice(split)
  if(split<1||detail.some(([band])=>band===0))throw Error('Invalid monument bands for '+meta.name)
  const sections=base.flatMap(heritageSections)
  const end=sections.reduce((offset,[id,count])=>offset+strides[id]*count,start)
  const zoned=meta.batches.length>4
  const bounds=zoned?zoneBounds(raw,end,detail):undefined
  function packet(batches,body,layout){
    const header=Buffer.from(JSON.stringify({...meta,batches})+'\n')
    return packMesh(Buffer.concat([header,body]),[[0,header.length],...layout])
  }
  // Only .gz files on the static import graph get fetch preloads.
  return {
    loader:'js',
    contents:'import base from "monument:base.gz";import detail from "monument:detail.bin";'+
      'export default {base,detail,...'+JSON.stringify({zoned,bounds})+'}',
    pluginData:{
      'base.gz':packet(base,raw.subarray(start,end),sections),
      'detail.bin':packet(detail,raw.subarray(end),detail.flatMap(heritageSections))
    }
  }
}

export function archivePackets(web){
  const loader=web?'file':'binary'
  return {name:'singapore-mesh-archives',setup(esbuild){
    esbuild.onResolve({filter:/^monument:(base\.gz|detail\.bin)$/},({path,importer,pluginData})=>{
      const part=path.slice('monument:'.length)
      return {path:importer.replace(/\.gz$/,'-'+part),pluginData:pluginData[part]}
    })
    esbuild.onLoad({filter:/-(base\.gz|detail\.bin)$/},({pluginData})=>{
      if(pluginData)return {contents:pluginData,loader}
    })
    esbuild.onLoad({filter:/[/\\](sg-heritage[/\\][^/\\]+|sg-cars[/\\]traffic)\.gz$/},({path,suffix})=>{
      const original=readFileSync(path)
      const raw=gunzipSync(original)
      if(suffix==='?monument')return monumentPackets(raw)
      const layout=basename(path)==='traffic.gz'?trafficLayout:heritageLayout
      const data=packMesh(raw,layout(raw))
      return {contents:data.length<original.length?data:original,loader}
    })
  }}
}
