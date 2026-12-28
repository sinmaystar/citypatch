import {inflate} from '../../../src/engine/archive.js'
const models=[]
const packets=new WeakMap()
const nearby=new WeakSet()
export function onApproach(...sections){
 for(const section of sections)nearby.add(section)
}
let loading
export function queueModel(section,source){
 let pending
 async function decode(){
   const bytes=new Uint8Array(await inflate(source))
   if(section.reduce((n,row)=>n+row[7],0)!==bytes.length)throw Error('Landmark data length does not match the manifest')
   source=null
   let offset=0
   for(const row of section){
      const end=offset+row[7]
      row[7]=bytes.subarray(offset,end)
      offset=end
   }
 }
 const prepare=()=>pending??=decode().catch(error=>{pending=null;throw error})
 // Layers imported after city startup prepare their own packets.
 if(!loading)models.push(section)
 packets.set(section,prepare)
}
export function prepareModel(section){
 return packets.get(section)?.()??Promise.resolve()
}
export function readyLandmarks(compact=false){
 return loading??=Promise.all(models.splice(0).filter(model=>!compact||!nearby.has(model)).map(prepareModel))
}
