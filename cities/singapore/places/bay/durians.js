// Esplanade – Theatres on the Bay. The local grid is east / south, no extra
// rotation. Each shell has its own rotated axis inside the Blender file.
import * as T from 'three'
import {geometry,palette,trees,volumes,signs,patrons} from '../../art/sg-durians/halls.js'
import {sections} from '../resort/model.js'
import {forecourtWater} from './durians-water.js'
import {placards} from './durians-letter.js'
import {greenery} from '../resort/index.js'
import {placeSurvey} from '../resort/garden.js'
import {envelope,traceMullions} from './durians-glass.js'

const occupied=new Set(['Esplanade Concert Hall','Esplanade Theatre','Esplanade Theatres on the Bay','DBS Foundation Outdoor Theatre','Singtel Waterfront Theatre','Esplanade Annexe'])
const mounted=new WeakSet()
export const theatreOrigin=[-2921,2,-1610]
export function installTheatres(site,sg){
 if(!mounted.has(sg)){
   mounted.add(sg)
   sg.durians={site,cue:new T.Vector4(),clear(x,z){
     if(x<-3058.6||x>-2721.1||z<-1743||z>-1511)return false
     const X=x+2921,Z=z+1610
     return X>-135+.193*(Z-43)&&Z>Math.max(-136,-153-.728*X,Math.min(-21,.804*X-123))
   }}
   const park=sg.landscape??=[]
   for(const [x,z,k,s] of [
      [-121,10,0,.86],[-125,23,1,.73],[-129,46,1,.81],[-106,54,1,.59],
      [-91,65,1,.73],[-77,64.6,3,.81],[-62,65,1,.65],[-49,65,3,.72],
      [-21,66,1,.53],[-13,65,3,.64],[-3,63,1,.61],[10,41,1,.55],
      [62,61,3,.81],[73,64,1,.57],[98,64,1,.722],[108,64,3,.643],[131,69,3,.67],
      [153,71,3,.751],[177,71,1,.51],[-73,-61,1,.53],[-74,-71,3,.725]
   ])park.push([x-2921,z-1610,k,s])
   placeSurvey(site,sg,f=>occupied.has(f.name),230,volumes)
 }
}
export function durians(site,sg){
 installTheatres(site,sg)
 const parts=sections(site,sg,geometry,palette)
 sg.durians.patrons=patrons
 const skin=sg.durians.material=envelope(sg)
 for(const mesh of site.children){
   if(mesh.isMesh&&!mesh.material.transparent){
     mesh.material=skin
     traceMullions(mesh.geometry)
   }
 }
 const stream=forecourtWater(site,sg)
 // The 242 small shrubs occupy separate banks. They should not follow
 // the tree canopy all the way across the bay or around the concert hall.
 const plants=greenery(site,trees.filter(t=>t[3]!==5),true)
 const banks=[-1,0,1].map(i=>{
   const rows=trees.filter(t=>t[3]===5&&(t[0]<-60?-1:t[0]<79?0:1)===i)
   const bounds=new T.Box3()
   for(const [x,y,z] of rows)bounds.expandByPoint(new T.Vector3(x,y,z))
   return {bounds,group:greenery(site,rows)}
 })
 const signsGroup=typeof document==='undefined'?null:placards(site,signs)
 const eye=new T.Vector3()
 return (d,t,viewer)=>{
   eye.copy(viewer).sub(site.position)
   stream(t,eye)
   for(const {mesh,span} of parts){
     mesh.visible=mesh.geometry.boundingBox.distanceToPoint(eye)<span+(mesh.visible?20:0)
   }
   plants.visible=d<965
   for(const {group,bounds} of banks)group.visible=bounds.distanceToPoint(eye)<(group.visible?236:211)
   if(signsGroup)signsGroup.visible=d<369
 }
}
