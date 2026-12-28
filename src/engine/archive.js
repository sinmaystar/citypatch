import {restorePlanes} from './mesh-planes.js'

// In the downloadable edition the bytes are embedded. Web builds stream
// content-addressed files into the same inflater. Share active requests
// only, so a failed download does not poison subsequent retries.
const inflating=new Map()
export async function inflate(source,size){
  if(source instanceof Uint8Array)return read(new Blob([source]).stream(),size)
  if(!inflating.has(source)){
    const pending=fetch(source,{signal:AbortSignal.timeout(120000)}).then(r=>{
      if(!r.ok||!r.body)throw new Error('City asset request failed for '+source)
      return read(r.body,size)
    }).finally(()=>inflating.delete(source))
    inflating.set(source,pending)
  }
  return inflating.get(source)
}
async function read(stream,size){
  const bytes=stream.pipeThrough(new DecompressionStream('gzip'))
  if(size===undefined)return restorePlanes(await new Response(bytes).arrayBuffer())
  if(!Number.isSafeInteger(size)||size<=0||size>512*1024*1024)throw Error('Invalid survey byte length')
  const out=new Uint8Array(size),reader=bytes.getReader()
  let offset=0
  try{
    for(;;){
      const {done,value}=await reader.read()
      if(done)break
      if(offset+value.length>out.length){
        await reader.cancel()
        throw Error('Survey exceeds declared length')
      }
      out.set(value,offset)
      offset+=value.length
    }
  }finally{
    reader.releaseLock()
  }
  if(offset!==size)throw Error('Incomplete survey')
  return out.buffer
}
