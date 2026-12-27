import {inflate} from '../../../src/engine/archive.js'
const models=[]
const packets=new WeakMap()
let loading
export function queueModel(section,source){
 let pending
 async function decode(){
   const incoming=inflate(source)
   source=null
   const bytes=new Uint8Array(await incoming)
   let offset=0
   for(const row of section){
      const end=offset+row[7]
      row[7]=bytes.subarray(offset,end)
      offset=end
   }
   if(offset!==bytes.length)throw Error('Landmark data length does not match the manifest')
 }
 const prepare=()=>pending??=decode()
 // Layers imported after city startup prepare their own packets.
 if(!loading)models.push(prepare)
 packets.set(section,prepare)
}
export function prepareModel(section){
 return packets.get(section)?.()??Promise.resolve()
}
export function readyLandmarks(){
 return loading??=Promise.all(models.splice(0).map(prepare=>prepare()))
}
