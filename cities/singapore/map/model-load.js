import {inflate} from '../../../src/engine/archive.js'
const models=[]
const packets=new WeakMap()
let startup

// Keep the rest of the scene intact while the player retries a failed
// packet. After startup the atlas and proximity queue own failures.
export async function download(load,waitForRetry){
 for(;;){
   try{return await load()}
   catch(error){
     if(!waitForRetry)throw error
     await waitForRetry(error)
   }
 }
}

function retryable(load){
 let pending
 return ()=>pending??=load().catch(error=>{
   pending=undefined
   throw error
 })
}

export function queueModel(section,source,eager=true){
 const prepare=retryable(async()=>{
   const bytes=new Uint8Array(await inflate(source))
   const length=section.reduce((sum,row)=>sum+row[7],0)
   if(length!==bytes.length)throw Error('Landmark data length does not match the manifest')
   let offset=0
   for(const row of section){
      const end=offset+row[7]
      row[7]=bytes.subarray(offset,end)
      offset=end
   }
   source=null
 })
 // Layers imported after city startup prepare their own packets.
 if(eager&&!startup)models.push(prepare)
 packets.set(section,prepare)
}
export function prepareModel(section){
 return packets.get(section)?.()??Promise.resolve()
}
export function readyLandmarks(){
 startup??=retryable(async()=>{
   const result=await Promise.all(models.map(prepare=>prepare()))
   models.length=0
   return result
 })
 return startup()
}
