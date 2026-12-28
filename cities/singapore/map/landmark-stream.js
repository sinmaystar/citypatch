import {placeAssets} from '../../../src/engine/place-assets.js'

// A landmark owns its layout for the whole visit. Only its visual detail
// goes through the same priority queue and inactive cache as walkable homes.
export function landmarkStream(notify,compact=false){
 const sites=[],monuments=[]
 const pool=placeAssets(site=>site.load(),compact?{parallel:1,cacheBytes:0}:undefined)
 let pending,x=Infinity,z=Infinity,next=0
 // Keep large details through a short reversal at the prefetch boundary.
 // Cold approaches and explicit visits still use the original radius.
 function nearby(p,approaching=false){
   const wanted=sites.filter(site=>site.near(p,approaching,approaching&&pool.has(site)?64:0))
   // Phones keep the nearest detailed facade. Prefer the current one
   // between two buildings so a short turn does not swap both buffers.
   let best=335,closest
   for(const site of monuments){
     const {x,y,z}=site.position
     const distance=Math.hypot(x-p.x,y-(p.y??y),z-p.z)-(approaching&&pool.has(site)?42:0)
     if(distance<best){best=distance;closest=site}
   }
   if(closest)wanted.push(closest)
   return wanted
 }
 function add(near,load,warning){sites.push({near,load,warning,warnAt:0})}
 return {
   add,
   addMonument(position,near,load){
     if(compact)monuments.push({position,load})
     else add(near,load)
   },
   prepare(p){
     const task=pending=pool.prepare(nearby(p))
     const release=()=>{if(pending===task)pool.cancel()}
     if(task)return task.finally(release)
     release()
     return null
   },
   update(p){
     const now=performance.now()
     if(now<next&&Math.abs(p.x-x)+Math.abs(p.z-z)<12)return
     x=p.x;z=p.z;next=now+1000
     const wanted=nearby(p,true)
     pool.watch(wanted)
     for(const site of wanted){
       if(!site.warning||now<site.warnAt||!pool.failed(site)||!site.near(p,false,0))continue
       notify?.(site.warning())
       site.warnAt=now+15000
     }
   }
 }
}
