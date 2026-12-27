import {gunzipSync} from 'node:zlib'
import {packMesh} from './mesh-planes.mjs'
import {localFile} from '../content-file.mjs'
import {carSpec} from '../../src/models/vehicles/fleet/cars.js'

export function trafficLayout(raw){
  const header=8+raw.readUInt32LE(4)
  const sections=[[0,header]]
  for(let p=header;p<raw.length;){
    const n=raw.readUInt32LE(p),i=raw.readUInt32LE(p+4)
    sections.push([0,8])
    // Vehicle coordinates, normals and colours are already planar.
    if(n)sections.push([4,6*n],[0,4*n])
    if(i)sections.push([4,i])
    p+=8+n*16+i*2
    const pad=(4-p%4)%4
    if(pad)sections.push([0,pad])
    p+=pad
  }
  return sections
}

// Each car owns a contiguous sequence of body, wheel, and cabin records.
// Preserve all three LODs and the palette while omitting unused models.
export function selectFleet(raw,ids){
  if(raw.readUInt32LE(0)!==0x31524453)throw Error('Bad fleet header')
  const start=8+raw.readUInt32LE(4)
  const {records,palette}=JSON.parse(raw.subarray(8,start))
  const output={},parts=[]
  let length=0
  const sorted=Object.entries(records).sort((a,b)=>a[1][0]-b[1][0])
  for(const [i,[id,offsets]] of sorted.entries()){
    if(!ids.has(id))continue
    const a=offsets[0],b=sorted[i+1]?.[1][0]??raw.length-start
    const body=raw.subarray(start+a,start+b)
    if(offsets.length!==7||!offsets.every(n=>n%4===0&&n>=a&&n<b)||body.length!==b-a)
      throw Error('Corrupt geometry for '+id)
    parts.push(body)
    output[id]=offsets.map(n=>n-a+length)
    length+=body.length
  }
  if(!ids.size||Object.keys(output).length!==ids.size)throw Error('Missing selected vehicle')
  const meta=Buffer.from(JSON.stringify({records:output,palette}))
  const head=Buffer.alloc(8+Math.ceil(meta.length/4)*4,32)
  head.writeUInt32LE(0x31524453)
  head.writeUInt32LE(head.length-8,4)
  meta.copy(head,8)
  return Buffer.concat([head,...parts])
}

export function streetFleet(rows){
  const selected=new Set(rows.filter(v=>v.kind==='car').map(v=>carSpec(v.fleet).id))
  const raw=gunzipSync(localFile('art/sg-cars/traffic.gz',24*1024**2))
  const subset=selectFleet(raw,selected)
  return packMesh(subset,trafficLayout(subset))
}
