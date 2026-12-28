import {gardenSite} from './flora-sites.js'
// Coarse crowns behind the ordinary 1.48 km street stream. A 768 m batch
// reuses the same impostor atlas and costs one draw. It stores only an
// instance record per clump, with no CPU-side city tile or object per leaf.
import * as T from 'three'
import {canopyChance} from './flora-survey.js'
import {X,Z,W} from '../../map/data.js'
import {hash,tau} from '../../streets/kit.js'

const {abs,max,hypot,floor,round,sin,cos}=Math
const size=768,step=24,reach=3610
function patch(sg,i,j,Group){
 const island=new Group(true)
 for(let z=j*size;z<(j+1)*size;z+=step)for(let x=i*size;x<(i+1)*size;x+=step){
   const a=x+step*(.012+.976*hash(x,z,18)),b=z+step*(.012+.976*hash(x,z,27))
   const cover=sg.cover(a,b)
   if(!cover||cover===2||sg.inJewel?.(a,b)||sg.airsideClear?.(a,b)||gardenSite(sg,a,b)||sg.parking?.inside(a,b))continue
   const stride=sg.surfaceStride||1
   const k=floor(round((a-X)/8)/stride)+floor(round((b-Z)/8)/stride)*(W/stride)
   if(sg.aerial?.[k]>=7||sg.occlusion?.[k])continue
   const rain=cover===4,park=cover===3
   const seed=hash(x,z,16)
   if(seed>=canopyChance(sg,a,b,cover,rain?.989:park?.627:cover===1?.31:cover===6?.208:.093))continue
   const y=sg.land(a,b)
   if(y<sg.water(a,b)+.42)continue
   const h=hash(x,z,744),t=hash(x,z,811)
   const clump=.16*sin(x*.034-z*.053)+.12*cos(z*.07+x*.017)
   island.add({
     x:a,y,z:b,range:0,k:t>.69?2:t>.31?1:0,a:tau*hash(a,b),
     s:(rain?1.82:park?1.28:.884)*(.81+h*.48+clump),
     yScale:(rain?1.178:park?.842:.661)*(.81+.42*t+.25*clump),
     shade:floor(hash(a,b,47)*5)
   })
 }
 return island
}
export function horizon(scene,sg,Group){
 const shown=new Map(),root=new T.Group()
 root.name='Singapore • far canopy'
 root.visible=false
 scene.add(root)
 let x=1e9,z=1e9
 return p=>{
   const up=p.y-sg.land(p.x,p.z)
   root.visible=up>59
   if(!root.visible||abs(x-p.x)<124&&abs(z-p.z)<124)return
   x=p.x;z=p.z
   const cx=floor(x/size),cz=floor(z/size),live=new Set()
   for(let j=cz-6;j<=cz+6;j++)for(let i=cx-6;i<=cx+6;i++){
     const d=hypot((i+.5)*size-x,(j+.5)*size-z)
     if(d>reach+size*.72+181||d<1110-size*.72-181)continue
     const key=i+4096*j
     live.add(key)
     if(shown.has(key))continue
     shown.set(key,patch(sg,i,j,Group).put(root)||null)
   }
   for(const [key,obj] of shown)if(!live.has(key)){
     if(obj){obj.removeFromParent();obj.geometry.dispose()}
     shown.delete(key)
   }
 }
}
