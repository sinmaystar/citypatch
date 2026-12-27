import {geometry,palette,trees,volumes,signs} from '../../art/sg-resort/garden.js'
import {sections} from './model.js'
import {greenery,labels} from './index.js'

// Replace only the selected survey records. Unrelated houses, roads,
// piers, height samples and park paths stay in their original bins.
export function placeSurvey(site,sg,predicate,radius,volumes){
 const {x:x0,y,z:z0}=site.position
 const c=Math.cos(site.rotation.y),s=Math.sin(site.rotation.y)
 const convert=(x,z)=>[x0+c*x+s*z,z0-s*x+c*z]
 const omit=new Set()
 const min=size=>[Math.floor((x0-radius)/size),Math.floor((z0-radius)/size)]
 const max=size=>[Math.floor((x0+radius)/size),Math.floor((z0+radius)/size)]
 const [x1,z1]=min(256),[x2,z2]=max(256)
 for(let i=x1;i<=x2;i++)for(let j=z1;j<=z2;j++){
   for(const f of sg.tile(i*256,j*256).buildings)if(predicate(f)){
     f.resortIcon=true
     omit.add(f)
   }
 }
 const [l,t]=min(64),[r,b]=max(64)
 for(let i=l;i<=r;i++)for(let j=t;j<=b;j++){
   const key=i+j*4096,bin=sg.walls.get(key)
   if(!bin)continue
   const keep=bin.filter(f=>!omit.has(f))
   if(keep.length!==bin.length)sg.walls.set(key,keep)
 }
 for(const [base,top,ring] of volumes){
   const piece=sg.obstacle(ring.flatMap(([x,z])=>convert(x,z)),y,top,base)
   if(top<.58)piece.platform=true
 }
}

const used=new WeakSet()
export function conservatories(site,sg){
 if(!used.has(sg)){
   used.add(sg)
   placeSurvey(site,sg,f=>f.name==='Cloud Forest'||f.name==='Flower Dome'||f.name==='The Canopy'||
     (f.h===7&&f.x>-1898&&f.x<-1840&&f.z>-981&&f.z<-947),221,volumes)
 }
 const items=sections(site,sg,geometry,palette)
 const beds=greenery(site,trees,true)
 const signage=typeof document==='undefined'?null:labels(site,signs)
 return r=>{
   for(const {mesh,span} of items)mesh.visible=r<span+(mesh.visible?24:0)
   if(signage)signage.visible=r<366
   beds.visible=r<502
 }
}
