import {palette,geometry,volumes,signs} from '../../art/sg-resort/museum.js'
import {sections} from './model.js'
import {labels} from './index.js'

const registered=new WeakSet()
function galleryVolumes(sg,X,Z){
 if(registered.has(sg))return
 registered.add(sg)
 // The surveyed outer polygon is the plan of all ten gallery roofs.
 // Its ground projection would seal off the entire pond and the entrance.
 // Retain the OSM features in the atlas. Replace the overlapping boxes in
 // the affected physical bins with a stepped spheroid and a walkable apron.
 const shelters=[[-2498.25,-1289.078],[-2540.672,-1286.531],[-2459.063,-1279.188]]
 for(let i=Math.floor((X-64)/64);i<=Math.floor((X+142)/64);i++)
 for(let j=Math.floor((Z-104)/64);j<=Math.floor((Z+71)/64);j++){
   const key=i+j*4096,bin=sg.walls.get(key)
   if(!bin)continue
   const items=bin.filter(f=>{
      if(f.type===1&&f.h===3&&shelters.some(([x,z])=>Math.abs(x-f.x)<.01&&Math.abs(z-f.z)<.01)){
        f.resortIcon=true
        return false
      }
      return !(f.flags&1)||Math.hypot(f.x-X,f.z-Z)>61
   })
   if(items.length<bin.length)sg.walls.set(key,items)
 }
 for(const [base,top,ring] of volumes){
   const b=sg.obstacle(ring.flatMap(([x,z])=>[x+X,z+Z]),2,top,base)
   if(top<.73)b.platform=true
 }
}
export function museum(site,sg){
 const {x,z}=site.position
 galleryVolumes(sg,x,z)
 const items=sections(site,sg,geometry,palette)
 const entry=typeof document==='undefined'?null:labels(site,signs)
 return d=>{
   for(const {mesh,span} of items)mesh.visible=d<span+(mesh.visible?18:0)
   if(entry)entry.visible=d<411
 }
}
