import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {blockSurvey} from '../layout.js'
import {refineBlocks} from './layout.js'
import {footprintOrder,restoreBlocks,signature} from './levels.js'
import survey from '../survey.json' with {type:'json'}

const read=name=>gunzipSync(readFileSync(new URL(name,import.meta.url)))
const args=[read('../survey.bin.gz'),survey,read('../geo/region.gz'),read('../geo/infill.gz')]

function solve({data,reserved}){
  const list=data.buildings,ids=new Map(list.map((f,i)=>[f,i]))
  const order=[]
  const start=process.cpuUsage()
  refineBlocks(data,reserved,f=>order.push(ids.get(f)))
  const {user,system}=process.cpuUsage(start)
  const bytes=Buffer.alloc(16+list.length*2+order.length*4)
  bytes.writeUInt32LE(signature)
  bytes.writeUInt32LE(list.length,4)
  bytes.writeUInt32LE(footprintOrder(list),8)
  bytes.writeUInt32LE(order.length,12)
  let at=16,estimated=0
  for(const f of list){
    if(!f.bot&&f.type!==5&&!(f.flags&4)&&!reserved(f)){
      const h=Math.round(f.h*10)
      assert.ok(h>0&&h/10===f.h)
      bytes.writeUInt16LE(h,at)
      estimated++
    }
    at+=2
  }
  for(const i of order){
    bytes.writeUInt32LE(i,at)
    at+=4
  }
  console.log({buildings:list.length,estimated,roofs:order.length,solveMs:(user+system)/1000})
  return bytes
}

function verify(original,bytes){
  const {data,reserved}=blockSurvey(...args)
  const start=process.cpuUsage()
  restoreBlocks(data,reserved,bytes)
  const {user,system}=process.cpuUsage(start)
  let pitches=0,solids=0
  for(const [id,f] of original.buildings.entries()){
    const other=data.buildings[id]
    assert.equal(f.h,other.h)
    assert.equal(!!f.roofY,!!other.roofY)
    assert.equal(!!f.blockRoof,!!other.blockRoof)
    if(f.blockRoof){
      assert.deepEqual(other.blockRoof,f.blockRoof)
      solids++
    }
    if(f.roofY){
      const {x,z,pts}=f
      assert.equal(other.roofY(x,z),f.roofY(x,z))
      for(let i=0;i<pts.length;i+=2){
        const a=(x+pts[i])*.5,b=(z+pts[i+1])*.5
        assert.equal(other.roofY(a,b),f.roofY(a,b))
      }
      pitches++
    }
  }
  console.log({pitches,solids,replayMs:(user+system)/1000})
}

const source=blockSurvey(...args)
const bytes=solve(source)
verify(source.data,bytes)
const target=new URL('levels.gz',import.meta.url)
if(process.argv.includes('--check')){
  assert.ok(read('levels.gz').equals(bytes),'Xi’an estimated heights need to be updated')
}else{
  const packed=gzipSync(bytes,{level:9})
  writeFileSync(target,packed)
  console.log('Wrote',target.pathname,packed.length)
}
