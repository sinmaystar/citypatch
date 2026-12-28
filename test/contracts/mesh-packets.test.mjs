import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {inflate} from '../../src/engine/archive.js'
import {strides,restorePlanes} from '../../src/engine/mesh-planes.js'
import {stableGzip} from '../../tools/build/compression.mjs'
import {splitPlanes,packMesh} from '../../tools/build/mesh-planes.mjs'

const unpack=frame=>restorePlanes(Uint8Array.from(frame).buffer)

test('all layouts preserve odd offsets, precision, signed wrap and raw colour codes',async()=>{
  const sections=[[0,7],[1,200],[2,500],[3,101],[4,6],[5,6]]
  const len=sections.reduce((size,[id,n])=>size+strides[id]*n,0)
  const raw=Buffer.from(Array.from({length:len},(_,i)=>(i*73847)^(i>>3)))
  for(const [i,v] of [0xffff,0,0x8000,0x7fff,0xffff,1].entries())raw.writeUInt16LE(v,len-36+2*i)
  for(const [i,v] of [0xffffffff,0,0x80000000,0x7fffffff,0xffffffff,1].entries())raw.writeUInt32LE(v,len-24+4*i)
  const frame=splitPlanes(raw,sections)
  assert.equal(Buffer.from(frame).toString('ascii',0,4),'CPMP')
  assert.deepEqual(Buffer.from(unpack(frame)),raw)
  assert.deepEqual(Buffer.from(await inflate(packMesh(raw,sections))),raw)
  assert.deepEqual(Buffer.from(await inflate(gzipSync(raw))),raw)
  assert.equal(unpack([0,1]).byteLength,2)
})

test('a frame cannot enlarge a short payload by declaring arbitrary sections',()=>{
  const raw=Buffer.alloc(20)
  const packet=splitPlanes(raw,[[2,2]])
  assert.throws(()=>splitPlanes(raw,[[5,4]]),/Incomplete/)
  assert.throws(()=>splitPlanes(raw,[[2,3]]),/Invalid mesh span/)
  for(const [offset,value,error] of [[4,2,/version/],[8,0xffffffff,/Truncated/],[12,9,/section/],[13,0,/section/],[13,1,/Trailing/],[13,0xffffffff,/too short/]]){
    const bad=Buffer.from(packet)
    offset===12?bad.writeUInt8(value,offset):bad.writeUInt32LE(value,offset)
    assert.throws(()=>unpack(bad),error)
  }
  assert.throws(()=>unpack(packet.subarray(0,-1)),/too short/)
})

test('raster and mesh archives use the same gzip header as Linux on every build host',async()=>{
  const raw=Buffer.alloc(14000,42)
  for(const compressed of [stableGzip(raw),packMesh(raw,[[4,7000]])]){
    assert.deepEqual([...compressed.subarray(0,10)],[31,139,8,0,0,0,0,0,0,3])
    assert.deepEqual(Buffer.from(await inflate(compressed)),raw)
  }
})

test('web inflations share an in-flight request and allow a retry after failure',async t=>{
  const raw=Buffer.alloc(14000,42)
  const compressed=packMesh(raw,[[4,7000]])
  let requests=0
  t.mock.method(globalThis,'fetch',async()=>{
    if(++requests===1)return new Response(null,{status:503})
    return new Response(compressed)
  })
  await assert.rejects(inflate('/test.gz'),/test.gz/)
  const [a,b]=await Promise.all([inflate('/test.gz'),inflate('/test.gz')])
  assert.equal(requests,2)
  assert.equal(a,b)
  assert.deepEqual(Buffer.from(a),raw)
  assert(compressed.length<raw.length/8)
})

test('a cold boot cannot download the survey or quietly restore unfiltered island meshes',async()=>{
  const {checkStartup}=await import('../../tools/verification/startup.mjs')
  const sample={body:1024,bytes:1324,resources:3,survey:0,duplicates:[]}
  assert.equal(checkStartup('singapore',sample),sample)
  assert.throws(()=>checkStartup('arch',{...sample,duplicates:['/assets/0123456789abcdef-kit.gz']}),/repeated.*kit.gz/)
  for(const [city,limit] of [['singapore',80],['quayside',120]]){
    const bytes=limit*1024*1024
    assert.equal(checkStartup(city,{...sample,bytes}).bytes,bytes)
    assert.throws(()=>checkStartup(city,{...sample,bytes:bytes+1}),new RegExp(limit+' MiB'))
  }
  assert.throws(()=>checkStartup('quayside',{...sample,survey:1}),/opt-in/)
  assert.throws(()=>checkStartup('quayside',{...sample,bytes:0}),/Missing/)
})

test('a stalled archive times out and the next attempt starts a new request',async t=>{
  const deadline=new AbortController()
  let requests=0
  t.mock.method(AbortSignal,'timeout',()=>requests?new AbortController().signal:deadline.signal)
  t.mock.method(globalThis,'fetch',async(url,{signal}={})=>{
    if(!signal)throw Error('No download deadline')
    signal.throwIfAborted()
    if(++requests>1)return new Response(gzipSync(Buffer.from('retry')))
    return new Promise((resolve,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)))
  })
  const stalled=inflate('/stalled.gz')
  deadline.abort(new DOMException('Download timed out','TimeoutError'))
  await assert.rejects(stalled,{name:'TimeoutError'})
  assert.equal(Buffer.from(await inflate('/stalled.gz')).toString(),'retry')
})

test('responsive title art requests only the matching preload on a cold visit',async()=>{
  const {checkStartup}=await import('../../tools/verification/startup.mjs')
  const check=covers=>checkStartup('harbour',{body:512,bytes:752,resources:2,survey:0,duplicates:[],covers})
  const phone={path:'phone.jpg',selected:true,requests:1}
  const wide={path:'wide.jpg',selected:false,requests:0}
  check([])
  check([phone,wide])
  assert.throws(()=>check([phone,{...wide,selected:true}]),/select one/)
  assert.throws(()=>check([wide]),/select one/)
  assert.throws(()=>check([{...phone,requests:0},wide]),/phone\.jpg/)
  assert.throws(()=>check([phone,{...wide,requests:1}]),/wide\.jpg/)
})
