// Supertree Grove. One template each for the observatory, the two lift
// trees and the lower satellite crowns. Rigid members and living panels
// share surveyed transforms across the grove, Silver and Golden Gardens.
import * as T from 'three'
import {geometry,palette,volumes,assemblies,trees,signs,elevators} from '../../art/sg-resort/grove.js'
import {sections} from '../resort/model.js'
import {greenery,labels} from '../resort/index.js'
import {placeSurvey} from '../resort/garden.js'

export const groveOrigin=[-2011,2,-768]
const used=new WeakSet()
export function gardens(site,sg){
 const clusters=new Map(),x0=site.position.x,z0=site.position.z
 for(const [kind,x,z,turn,width,height] of assemblies){
   const key='G'+kind
   if(!clusters.has(key))clusters.set(key,[])
   const matrix=new T.Matrix4().makeRotationY(-turn).scale(new T.Vector3(width,height,width))
   matrix.setPosition(x,0,z)
   clusters.get(key).push(matrix)
 }
 installGrove(site,sg)
 const frames=sections(site,sg,geometry,palette,undefined,clusters)
 const wall=greenery(site,trees)
 const tags=typeof document==='undefined'?null:labels(site,signs)
 const lifts=elevators.map(([[x,y,z],[ux,uz]],id)=>({
   x:x+x0,y:y+site.position.y,z:z+z0,ux,uz,amount:0,
   left:site.getObjectByName('Grove lift '+id+' / left'),
   right:site.getObjectByName('Grove lift '+id+' / right')
 }))
 let last=0
 return (r,t,p)=>{
   for(const {mesh,span} of frames)mesh.visible=r<span+(mesh.visible?24:0)
   wall.visible=r<(wall.visible?477:439)
   if(tags)tags.visible=r<301
   const dt=Math.min(.053,Math.max(0,t-last));last=t
   for(const lift of lifts){
     const d=Math.hypot(p.x-lift.x,p.z-lift.z,p.y-lift.y)
     lift.left.visible=lift.right.visible=d<97
     if(d>7&&lift.amount===0)continue
     const rate=d<(lift.amount>.2?4.27:3.81)?1.68:-1.22
     const a=lift.amount=Math.min(1,Math.max(0,lift.amount+rate*dt))
     const k=a*a*(3-2*a)*1.069
     lift.left.position.set(-lift.ux*k,0,-lift.uz*k)
     lift.right.position.set(lift.ux*k,0,lift.uz*k)
   }
 }
}

export function installGrove(site,sg){
 const {x:x0,z:z0}=site.position
 if(!used.has(sg)){
   used.add(sg)
   placeSurvey(site,sg,f=>f.flags&1&&assemblies.some(([,x,z])=>Math.hypot(f.x-x0-x,f.z-z0-z)<7.73),326,volumes)
 }
}
