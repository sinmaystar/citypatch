import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {roadSurvey} from '../layout.js'
import {computeProfiles,railIndex} from './bridges.js'
import {restoreRoadbeds,signature} from './roadbeds.js'
import survey from '../survey.json' with {type:'json'}

function bake(data){
  const ids=new Map(data.ways.map((way,i)=>[way,i]))
  const routes=data.ways.filter(f=>f.profile)
  const sites=data.overhead.sites.filter(q=>q.line>=0)
  const words=[]
  const scalar=new DataView(new ArrayBuffer(8))
  const two=(lo,hi)=>{
    assert.ok(lo>=0&&lo<=65535&&hi>=0&&hi<=65535)
    words.push(lo|(hi<<16))
  }
  words.push(signature,data.ways.length,sites.length,data.passages.length,routes.length)
  for(const site of sites){
    assert.ok(Number.isFinite(site.datum))
    scalar.setFloat64(0,site.datum,true)
    words.push(site.id,scalar.getUint32(0,true),scalar.getUint32(4,true))
  }
  let samples=0,hubs=0
  for(const f of routes){
    const {pts,profile:{ramp,starts,y,joints}}=f
    words.push(ids.get(f))
    two(starts.length,joints?.size??0)
    for(const j of [0,1,pts.length-2,pts.length-1])words.push(Math.round(pts[j]*8))
    words.push(+ramp)
    assert.equal(y.length,starts.at(-1)+1)
    for(let i=0;i<starts.length;i+=2)two(starts[i],starts[i+1]??0)
    for(const h of y){
      scalar.setFloat32(0,h,true)
      words.push(scalar.getUint32(0,true))
    }
    samples+=y.length
    for(const [j,hub] of joints??[]){
      hubs++
      two(j,hub.arms.length)
      for(const {f:g,i,dx,dz} of hub.arms){
        const p=g.pts
        const edge=[i-2,i+2].find(t=>{
          const x=p[t]-hub.x,z=p[t+1]-hub.z,d=Math.hypot(x,z)
          return x/d===dx&&z/d===dz
        })
        words.push(ids.get(g))
        two(i,edge)
      }
    }
  }
  const bytes=Buffer.alloc(words.length*4)
  for(let i=0;i<words.length;i++)bytes.writeUInt32LE(words[i]>>>0,i*4)
  console.log({ways:data.ways.length,profiles:routes.length,samples,stations:sites.length,hubs,bytes:bytes.length})
  return bytes
}

function compare(data,bytes){
  const saved=data.ways.map(f=>f.profile)
  const stations=data.overhead.sites.map(q=>q.datum)
  for(const f of data.ways)if(f.profile)delete f.profile
  for(const q of data.overhead.sites)delete q.datum
  restoreRoadbeds(data,bytes)
  for(const [i,f] of data.ways.entries()){
    const a=saved[i],b=f.profile
    if(!a){assert.equal(b,undefined);continue}
    assert.equal(a.ramp,b.ramp)
    assert.deepEqual(a.starts,b.starts)
    assert.deepEqual(a.y,b.y)
    assert.equal(a.joints?.size,b.joints?.size)
    for(const [j,h] of a.joints??[]){
      const hub=b.joints.get(j)
      assert.equal(hub.x,h.x)
      assert.equal(hub.z,h.z)
      assert.equal(hub.arms.length,h.arms.length)
      for(const [k,arm] of h.arms.entries()){
        const other=hub.arms[k]
        for(const key of ['f','dx','dz','width','i'])assert.equal(other[key],arm[key])
      }
    }
  }
  assert.deepEqual(data.overhead.sites.map(q=>q.datum),stations)
}

const read=name=>gunzipSync(readFileSync(new URL(name,import.meta.url)))
const {data}=roadSurvey(read('../survey.bin.gz'),survey,read('region.gz'),read('infill.gz'))
computeProfiles(data,railIndex(data))
const bytes=bake(data),target=new URL('roadbeds.gz',import.meta.url)
compare(data,bytes)
if(process.argv.includes('--check')){
  const actual=read('roadbeds.gz')
  assert.ok(actual.equals(bytes),'Xi’an road profiles need to be updated')
}else{
  const packed=gzipSync(bytes,{level:9})
  writeFileSync(target,packed)
  console.log('Wrote',target.pathname,packed.length)
}
