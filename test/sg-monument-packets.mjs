import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Box3,Vector3} from 'three'
import {archivePackets} from '../cities/singapore/mesh-packets.mjs'
import {inflate} from '../src/engine/archive.js'
import {bundle} from '../tools/build/compiler.mjs'

const owner='cities/singapore'
const files=new Map()
const output={directory:'test/output/monuments',put(name,bytes){
  files.set('/'+name,bytes)
  return name
}}
const {script,links}=await bundle({
  owner,output,id:'monuments',entry:owner+'/places/heritage/monument-assets.js',
  plugins:[archivePackets(true)],test:false
})
const entry=files.get(script.match(/src="([^"]+)"/)[1])
const {monumentAssets}=await import('data:text/javascript;base64,'+Buffer.from(entry).toString('base64'))
const preloads=new Set(Array.from(links.matchAll(/href="([^"]+)"/g),m=>m[1]))

function unpack(raw){
  const end=raw.indexOf(10)
  const {batches,...metadata}=JSON.parse(raw.toString('utf8',0,end))
  return {batches,metadata,body:raw.subarray(end+1)}
}

// Match unroll's triangle corners, including wide indices and repeated zones.
function visibleBounds({body,batches}){
  const boxes=[],point=new Vector3()
  let offset=0
  for(const [band,n,triangles] of batches){
    const width=n<65536?2:4,stride=3*width+4
    const indices=offset+n*6
    if(band===1){
      const box=new Box3()
      for(let i=0;i<triangles;i++)for(let j=0;j<3;j++){
        const vertex=offset+body.readUIntLE(indices+i*stride+j*width,width)*6
        box.expandByPoint(point.set(body.readInt16LE(vertex),0,body.readInt16LE(vertex+4)))
      }
      boxes.push([box.min.x,box.min.z,box.max.x,box.max.z].map(v=>v*.01))
    }
    offset=indices+triangles*stride
  }
  return boxes
}

assert.equal(Object.keys(monumentAssets).length,15)
for(const [key,{base,detail,zoned,bounds}] of Object.entries(monumentAssets)){
  assert(preloads.has(base),key+' base must preload')
  assert(!preloads.has(detail),key+' detail must load on demand')
  const archive=readFileSync(owner+'/art/sg-heritage/'+key+'.gz')
  assert(files.get(base).length<archive.length,key+' base must be smaller than the original')
  const source=unpack(gunzipSync(archive))
  const first=unpack(Buffer.from(await inflate(files.get(base))))
  const rest=unpack(Buffer.from(await inflate(files.get(detail))))
  assert.equal(zoned,source.batches.length>4,key)
  assert.deepEqual(bounds,zoned?visibleBounds(source):undefined,key)
  assert.deepEqual(first.metadata,source.metadata,key)
  assert.deepEqual(rest.metadata,source.metadata,key)
  assert.deepEqual(first.batches,source.batches.filter(([band])=>band===0),key)
  assert.deepEqual(rest.batches,source.batches.filter(([band])=>band!==0),key)
  assert(Buffer.concat([first.body,rest.body]).equals(source.body),key)
}
console.log(Object.keys(monumentAssets).length,'monuments match their archives')
