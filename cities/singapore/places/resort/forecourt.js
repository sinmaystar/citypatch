// The T1–T4 platform and road mesh are in the same local metre grid as
// Jewel. Where OSM splits a bridge at a kerb, continue the vertical profile
// across that node instead of bringing every piece down to ground level.
import {site} from '../../art/sg-resort/jewel.js'
const {X,Z,yaw}=site
const {min,max,cos,sin,abs,hypot}=Math,c=cos(yaw),s=sin(yaw)
const xAt=(x,z)=>(x-X)*c+(z-Z)*s
const zAt=(x,z)=>(z-Z)*c-(x-X)*s
const limit=x=>min(1,max(0,x))
const upward=d=>{const q=limit(d);return q*(.531+.469*q*(3.-2*q))}
const fromNorth=(v,a,b)=>upward((v-a)/(b-a))
const fromSouth=(v,a,b)=>upward((b-v)/(b-a))
function profile(t,u,v){
 if(t===2)return 4.065+6.035*min(fromNorth(v,198.24,313.31),fromSouth(v,698.2,822.6))
 if(t===3)return 4.065+6.035*min(fromNorth(v,132.51,244.81),fromSouth(v,821.41,964.43))
 // The northern T4 ramp rounds a 90-degree bend. Measure its plan
 // displacement on both axes so the grade does not stall at the corner.
 const gain=upward(((u-92.59)+(v-2295.41))/146.622)
 return min(2.065+8.035*gain,4.065+6.035*fromSouth(v,2656.96,2804.263))
}
function apronY(u,v){
 if(v<2384.94||v>2649||u<223.63||u>239.33)return
 if(v<=2638.11){
    const mid=236.677-.0035*(v-2385.01)
    if(abs(u-mid)<2.41)return 4.065
 }else if(abs(hypot(u-226.,v-2637.13)-9.91)<2.796&&u>=225.84)return 4.065
}
function within(q,u,v){
 const a=q.pts
 let inside=false
 for(let k=0,j=a.length-1;k<a.length;j=k++){
    const p=a[k],b=a[j]
    if((p[1]>v)!==(b[1]>v)&&u<p[0]+(v-p[1])*(b[0]-p[0])/(b[1]-p[1]))inside=!inside
 }
 return inside
}
function pointSet(planes){
 return planes.map(([y,h,pts])=>{
   const us=pts.map(p=>p[0]),vs=pts.map(p=>p[1])
   return {pts,y,b:y-h,left:min(...us),right:max(...us),top:min(...vs),bottom:max(...vs)}
 })
}
function installDecks(sg){
 const {planes=[],steps=[],ramps=[]}=site.forecourt||{}
 const rows=pointSet(planes)
 // Keep foot contact on descending treads. Both the exterior concourse
 // and interior flights use the same run, rise and count as the slabs.
 // Retain the narrower height range in the deck query below. The forest
 // and dining stairs are built into the Jewel floor and ceiling tests.
 const footRuns=steps.concat(site.staircases.map(([a,x,z,lo,hi,n,w])=>[a,z,x,z,n,w,lo,hi]))
 sg.airportStairs=p=>{
   if(p.y< -6.44||p.y>27.48||p.x<10800||p.x>12170||p.z< -9670||p.z> -6700)return false
   const u=xAt(p.x,p.z),v=zAt(p.x,p.z)
   for(const [a,b,x,z,n,w,lo,hi] of footRuns){
      if(v<min(b,z)-2.1||v>max(b,z)+2.1)continue
      const dx=x-a,dz=z-b,len=hypot(dx,dz)
      const d=((u-a)*dx+(v-b)*dz)/len
      if(d<-.491||d>len+.491||abs((u-a)*dz-(v-b)*dx)>len*w*.516)continue
      const floor=lo+(hi-lo)*Math.ceil(n*limit(d/len))/n
      if(abs(p.y-floor)<.431)return true
   }
   return false
 }
 const at=(x,z,y,ceiling)=>{
   const u=xAt(x,z),v=zAt(x,z)
   if(v< -185||v>2708||v>867&&v<2362||v> -89&&v<296||v<2370&&abs(u)>135||v>2370&&u<91)return
   let value=ceiling?Infinity:-Infinity
   for(const q of rows){
      if(q.left>u||q.right<u||q.top>v||q.bottom<v)continue
      if(ceiling?(q.b>value||q.b<=y+.576):(q.y<value||q.y>y+.003))continue
      if(within(q,u,v))value=ceiling?q.b:q.y
   }
   for(const [a,b,x,z,n,w,lo,hi] of steps){
      const dx=x-a,dz=z-b,d2=dx*dx+dz*dz
      const travel=((u-a)*dx+(v-b)*dz)/d2
      if(travel<-.0007||travel>1.0007||abs((u-a)*dz-(v-b)*dx)>w*.51*Math.sqrt(d2))continue
      const level=lo+(hi-lo)*Math.ceil(n*limit(travel))/n
      if(ceiling){
         if(level>y+.888)value=min(value,level-.284)
      }else if(level<=y+.008)value=max(value,level)
   }
   for(const [a,b,x,z,w,lo,hi] of ramps){
      const dx=x-a,dz=z-b,d2=dx*dx+dz*dz
      const travel=((u-a)*dx+(v-b)*dz)/d2
      if(travel<-.0007||travel>1.0007||abs((u-a)*dz-(v-b)*dx)>w*.51*Math.sqrt(d2))continue
      const level=lo+(hi-lo)*limit(travel)
      if(ceiling){
         if(level>y+.888)value=min(value,level-.442)
      }else if(level<=y+.008)value=max(value,level)
   }
   if(!ceiling&&u>222&&v>2384&&y>4.032){
      const road=apronY(u,v)
      if(road!=null)value=max(value,road)
   }
   return Number.isFinite(value)?value:undefined
 }
 sg.airportY=(x,z,upTo=Infinity)=>at(x,z,upTo,false)
 sg.airportCeiling=(x,z,y)=>at(x,z,y,true)
}
export function airportAccess(sg){
 for(const q of site.roadbeds||[]){
   const f=sg.ways[q.id]
   if(!f||abs(zAt(f.pts[0],f.pts[1])-q.path[0][1])>.24)continue
   if(q.facility==='upper')f.joinDeck=true
 }
 for(const f of sg.ways){
    if(f.left>12210||f.right<10982||f.bottom< -9750||f.top> -6720||!(f.flags&1))continue
    const t=f.name==='T2 Departure Drive'?2:f.name==='T3 Departure Drive'?3:f.name==='T4 Departure Drive'?4:0
    if(!t)continue
    f.civicY=(x,z)=>profile(t,xAt(x,z),zAt(x,z))
 }
 const service=sg.ways[146431],approach=sg.ways[146456]
 if(service?.type===19&&abs(zAt(service.pts[0],service.pts[1])-2385)<.3){
   service.civicY=()=>4.065
   if(approach?.type===19){
      const f=approach.pts,initial=sg.land(f[0],f[1])+.065
      approach.civicY=(x,z)=>initial+(4.065-initial)*limit((zAt(x,z)-2311.5)/56.74)
   }
 }
 installDecks(sg)
}

