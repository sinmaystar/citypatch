import {placeAssets} from '../../../src/engine/place-assets.js'

// A landmark owns its layout for the whole visit. Only its visual detail
// goes through the same priority queue and inactive cache as walkable homes.
export function landmarkStream(){
 const sites=[]
 const pool=placeAssets(site=>site.load())
 let pending,x=Infinity,z=Infinity,next=0
 const nearby=(p,approaching=false)=>sites.filter(site=>site.near(p,approaching))
 return {
   add(near,load){sites.push({near,load})},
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
     pool.watch(nearby(p,true))
   }
 }
}
