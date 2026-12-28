import {placeAssets} from '../../../src/engine/place-assets.js'

// A landmark owns its layout for the whole visit. Only its visual detail
// goes through the same priority queue and inactive cache as walkable homes.
export function landmarkStream(notify){
 const sites=[]
 const pool=placeAssets(site=>site.load())
 let pending,x=Infinity,z=Infinity,next=0
 // Keep large details through a short reversal at the prefetch boundary.
 // Cold approaches and explicit visits still use the original radius.
 const nearby=(p,approaching=false)=>sites.filter(site=>
   site.near(p,approaching,approaching&&pool.has(site)?64:0))
 return {
   add(near,load,warning){sites.push({near,load,warning,warnAt:0})},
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
