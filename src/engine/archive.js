import {restorePlanes} from './mesh-planes.js'

// In the downloadable edition the bytes are embedded. Web builds stream
// content-addressed files into the same inflater. Share active requests
// only, so a failed download does not poison subsequent retries.
const inflating=new Map()
export async function inflate(source){
  if(source instanceof Uint8Array)return read(new Blob([source]).stream())
  if(!inflating.has(source)){
    const pending=fetch(source,{signal:AbortSignal.timeout(120000)}).then(r=>{
      if(!r.ok||!r.body)throw new Error('City asset request failed for '+source)
      return read(r.body)
    }).finally(()=>inflating.delete(source))
    inflating.set(source,pending)
  }
  return inflating.get(source)
}
async function read(stream){
  const raw=await new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  return restorePlanes(raw)
}
