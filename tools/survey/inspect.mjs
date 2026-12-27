import assert from 'node:assert/strict'
import {join} from 'node:path'
import {gunzipSync} from 'node:zlib'
import {localFile} from '../content-file.mjs'
import {digest} from '../build/site.mjs'
import {coordinates} from '../../src/engine/survey/projection.js'

// Validate the actual packed input before exposing it to the browser.
// Bound the decompressed bytes and number of tiles touched. A valid PBF is
// not in itself a guarantee that an arbitrary contributor file is safe.
export function inspectSurvey(bytes,description,metadata={}){
  const {grid,projection}=description
  const {bounds}=coordinates(grid,projection)
  let k=grid.width*grid.height*2
  assert(k+8<=bytes.length,'Truncated survey grid')
  const data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  const count=data.getUint32(k,true),points=data.getUint32(k+4,true)
  k+=8
  assert(count<=1500000&&points<=1500000&&k+18*count+9*points<=bytes.length,'Invalid survey counts')
  assert(bounds.east<=65536&&bounds.south<=65536,'Survey beyond map limits')
  let buildings=0,vertices=0,refs=0,last=0
  for(let i=0;i<count;i++){
    const kind=data.getUint8(k)
    const name=data.getUint16(k+6,true),n=data.getUint16(k+8,true)
    let x=data.getInt32(k+10,true),z=data.getInt32(k+14,true)
    const building=kind<16
    if((building?(kind<1||kind>6):kind>22)||n<(building?3:2)||n>8192||k+14+n*4>bytes.length){
      throw Error('Invalid survey segment '+i)
    }
    last=Math.max(last,name)
    if(building)buildings++
    vertices+=n
    let w=x,e=x,t=z,b=z
    k+=18
    for(let j=1;j<n;j++,k+=4){
      x+=data.getInt16(k,true)
      z+=data.getInt16(k+2,true)
      w=Math.min(w,x);e=Math.max(e,x)
      t=Math.min(t,z);b=Math.max(b,z)
    }
    const touched=(Math.ceil((e-w)/512)+2)*(Math.ceil((b-t)/512)+2)
    refs+=touched
    // Coast-to-coast roads can have endpoints outside the playable grid.
    if(w< -786432||e>786432||t< -786432||b>786432||touched>65536||refs>16000000)
      throw Error('Excessive survey extent at '+i)
  }
  for(let j=0;j<points;j++,k+=9){
    if(Math.abs(data.getInt32(k+1,true))>786432||Math.abs(data.getInt32(k+5,true))>786432)
      throw Error('Invalid point '+j)
  }
  assert(bytes.length-k<12*1024**2,'Oversized name table')
  const [names,places]=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(k)))
  assert(Array.isArray(names)&&names.length>last&&names.length<=65536&&names.every(n=>typeof n==='string'&&n.length<=512),'Invalid survey labels')
  assert(places&&typeof places==='object'&&!Array.isArray(places)&&
    Object.values(places).every(p=>Array.isArray(p)&&p.length>=2&&Number.isFinite(p[0])&&Number.isFinite(p[1])),'Invalid survey destinations')
  metadata.places=places
  return {buildings,ways:count-buildings,vertices,points,names:names.length-1,destinations:Object.keys(places).length}
}

export function readSurvey(file,description){
  const compressed=localFile(file,25*1024**2)
  assert.equal(digest(compressed),description.sha256,'Survey bytes changed: '+file)
  const bytes=gunzipSync(compressed,{maxOutputLength:192*1024**2})
  const metadata={}
  return {compressed,bytes,stats:inspectSurvey(bytes,description,metadata),places:metadata.places}
}

// Check the provenance and byte content of the standard distribution even
// for a future city. No asset needs a renderer, a city-specific ID or a link.
export function checkImport(root,description,{stats,places,bytes}){
  const read=name=>JSON.parse(localFile(join(root,name)))
  const source=read('sources/region.json'),tiles=read('sources/terrain.json')
  const doc=read('stats.json')
  localFile(join(root,'sources/README.md'))
  const {grid,projection}=description
  assert.deepEqual(source.grid,grid,'Stale raster grid in '+root)
  assert.deepEqual(source.projection,projection,'Stale projection in '+root)
  assert.match(source.pbfSHA256,/^[a-f0-9]{64}$/)
  assert.equal(new URL(source.source).protocol,'https:')
  assert(Number.isFinite(Date.parse(source.timestamp)),'Missing source snapshot in '+root)
  assert(Object.keys(tiles).length&&Object.entries(tiles).every(([tile,sha])=>
    /^\d+\/\d+\/\d+$/.test(tile)&&/^[a-f0-9]{64}$/.test(sha)),'Missing terrain hashes in '+root)
  const cells=grid.width*grid.height
  const histogram=Array(7).fill(0)
  for(let i=cells;i<cells*2;i++)histogram[bytes[i]]++
  assert(histogram.length===7,'Unknown land cover in '+root)
  assert.equal(doc.landCells,cells-histogram[0],'Land mask mismatch in '+root)
  assert(source.inland?doc.landCells===cells:doc.landCells>0,'Missing or masked land in '+root)
  assert.deepEqual(histogram,Array.from({length:7},(_,i)=>doc.cover[i]??0),'Wrong land cover in '+root)
  for(const k of ['buildings','ways','points','names','destinations'])assert.equal(doc[k]??0,stats[k],'Stale '+k+' in '+root)
  const {project,bounds}=coordinates(grid,projection)
  for(const [label,lon,lat] of source.checkpoints??[]){
    const {x,z}=project(lon,lat)
    assert(Object.hasOwn(places,label),'Missing survey label in '+root+' · '+label)
    const [u,v]=places[label]
    assert(Math.hypot(x-u,z-v)<42&&u>=bounds.west&&u<=bounds.east&&v>=bounds.north&&v<=bounds.south,
      'Shifted geographic checkpoint in '+root+' · '+label)
  }
}
