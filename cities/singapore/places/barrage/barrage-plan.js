// Local chart of the public lawns, reception court and cross-bay cycleway.
// OSM 254940 is the longitudinal axis. All offsets and heights in metres.
import {frame,segment} from '../botanic/botanic-kit.js'
import {mix} from '../../streets/kit.js'
const {hypot,max,min,abs,ceil,floor}=Math
export const P=frame(-1274,0,-612,-.6343525971255375)
export const centre=56.219
export const width=4.466
export const bridgeLevel=u=>2.065+3.65*max(0,min(1,(u-63)/75,(408-u)/71))
export const pods=[114.2,148.5,182.5,215.7,249.3,283.8,318.4,350.8]
const roofPlan=[
 // Outer edge / inner edge / top. The western entrance folds up over
 // the forecourt. The inner ramp winds back down to the reflecting pond.
 [-75.6,33.1,-44.8,24.9,2.115],
 [-74.5,44.5,-40.1,29.2,2.925],
 [-64.7,62.6,-32.1,37.4,3.957],
 [-46.5,80.9,-20.8,43.5,5.261],
 [-28.6,90.1,-6.9,46.1,6.423],
 [-8.7,95.3,5.1,46.2,7.606],
 [9.5,94.7,14.2,43.7,8.514],
 [27.5,91.7,21.1,39.7,9.351],
 [48.6,83.7,29.5,32.5,10.283],
 [62.7,73,34.9,24.1,11.025],
 [71.5,60.8,38.3,13.6,11.265],
 [77.4,31.7,40.9,-1.3,11.265],
 [79.1,13.6,41.1,-16.4,11.265],
 [80.4,-28.7,39.5,-32.5,11.265],
 [80,-68.7,35.2,-47.4,11.265],
 [77.5,-99.1,29.6,-59.2,11.265],
 [35.2,-96.4,22.1,-69.7,11.265],
 [24.7,-93.6,14.9,-72.8,11.265],
 [14.9,-89.6,7.5,-73.9,10.957],
 [7.6,-85.4,.5,-71.1,10.5],
 [-3.6,-76.5,-5.6,-65,9.741],
 [-10,-69.1,-9.4,-56,9.002],
 [-17.1,-52.9,-11.9,-50,8.255],
 [-21.1,-37.1,-14.4,-36.3,7.26],
 [-23.4,-21.4,-16.7,-23.3,6.266],
 [-22.7,-7.4,-16.9,-6.2,5.219],
 [-20.6,5.4,-14.1,3,4.341],
 [-16.2,17.6,-10.8,15.3,3.524],
 [-9.6,28.5,-7,22.6,2.832],
 [-.6,35.2,-3.2,25.9,2.337],
 [6.1,36.4,5.7,30.6,2.091]
]
export const row=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
export function site(a,t,h=0){return P(mix(a[0],a[2],t),a[4]+h,mix(a[1],a[3],t))}
export function offset(a,w){return w/(a.transverse??hypot(a[2]-a[0],a[3]-a[1]))}
function railBarrier(sg,a,b,r=.066,h=1.176){
 // Match the low side of each ramp. The base starts above the covered
 // arcade so that actors downstairs can cross right beneath the lawn.
 const bot=min(a[1],b[1])-.096,cap=max(a[1],b[1])+h
 const f=segment(sg,P,P.at(a[0],a[2]),P.at(b[0],b[2]),r,cap,bot)
 return f
}
export function causeway(sg){
 const distances=[63,68,73,78,83,88,93,98,103,108,113,118,123,128,133,138]
 for(let i=143;i<=337;i+=5)distances.push(i)
 distances.push(337,342,347,352,357,362,367,372,377,382,387,392,397,402,407,408,410)
 // A true breakwater under the footway. The player cannot pilot or
 // swim through the wall into the reservoir. Mark the below-deck
 // masonry separately so it never disqualifies a surface map arrival.
 const structure=(a,b,r,h)=>{
    const f=segment(sg,P,a,b,r,h,-2.42)
    f.platform=true
 }
 structure([78.54,centre-2.61],[390.793,centre-2.61],.613,1.18)
 for(const u of pods){
    structure([u-2.49,centre-8.015],[u+2.49,centre-8.015],4.121,bridgeLevel(u)+.09)
    structure([u-.414,centre+1.14],[u+.414,centre+1.14],1.259,bridgeLevel(u)-.74)
 }
 const side=(u,t)=>P(u,bridgeLevel(u),centre+t)
 for(let i=1;i<distances.length;i++){
    const u=distances[i-1],U=distances[i]
    for(const t of [-width,width])railBarrier(sg,side(u,t),side(U,t),.059,1.199)
 }
 return distances
}
function roofSurvey(sg){
 // Derive walkable triangles from the render strips. Tests use exactly
 // the same diagonal as the renderer even on the twisted entrance ramp.
 const bins=new Map(),rows=[roofPlan[0]],indices=[0]
 const tri=(A,B,C)=>{
   const u=B[0]-A[0],v=B[2]-A[2],x=C[0]-A[0],z=C[2]-A[2]
   const det=u*z-v*x
   if(abs(det)<1e-8)return
   const ax=(z*(B[1]-A[1])-v*(C[1]-A[1]))/det
   const az=(u*(C[1]-A[1])-x*(B[1]-A[1]))/det
   const plane=(X,Z)=>A[1]+ax*(X-A[0])+az*(Z-A[2])
   const low=min(A[1],B[1],C[1]),high=max(A[1],B[1],C[1])
   const slab=sg.obstacle([A[0],A[2],B[0],B[2],C[0],C[2]],-1,1+high,low+.413)
   slab.roofY=plane
   const test=(X,Z)=>{
      const s=X-A[0],t=Z-A[2],a=(s*z-t*x)/det,b=(u*t-v*s)/det
      return a>-.00001&&b>-.00001&&a+b<1.00001?plane(X,Z):-Infinity
   }
   for(let i=floor(slab.left/16);i<=floor(slab.right/16);i++)
   for(let j=floor(slab.top/16);j<=floor(slab.bottom/16);j++){
      const id=i+4096*j
      if(!bins.has(id))bins.set(id,[])
      bins.get(id).push(test)
   }
 }
 for(let j=1;j<roofPlan.length;j++){
   const a=roofPlan[j-1],b=roofPlan[j]
   const n=ceil(max(hypot(b[0]-a[0],b[1]-a[1]),hypot(b[2]-a[2],b[3]-a[3]))/5.8)
   for(let i=1;i<=n;i++){
     const r=rows.at(-1),q=row(a,b,i/n)
     rows.push(q);indices.push(j-1+i/n)
     const A=site(r,0),B=site(r,1),C=site(q,1),D=site(q,0)
     tri(A,B,C);tri(A,C,D)
     if(r[4]>2.247||q[4]>2.247){
       railBarrier(sg,A,D)
       railBarrier(sg,B,C)
     }
   }
 }
 // Width is measured perpendicular to the outer rail, even where
 // survey sections turn sharply at the north-east corner.
 for(let i=0;i<rows.length;i++){
    const q=rows[i],a=rows[max(0,i-1)],b=rows[min(i+1,rows.length-1)]
    const dx=b[0]-a[0],dz=b[1]-a[1]
    q.transverse=abs(dx*(q[3]-q[1])-dz*(q[2]-q[0]))/hypot(dx,dz)
 }
 const y=(x,z,up=Infinity)=>{
    const cells=bins.get(floor(x/16)+floor(z/16)*4096)
    if(!cells)return
    for(const test of cells){
       const h=test(x,z)
       if(h>0&&h<=up)return h
    }
 }
 return {rows,indices,y}
}
export const courtFloor=2.091
export function lowerFloor(u,v){
 if(u> -87&&u<67&&v>23&&v<36.7&&u> -87+max(0,v-26)*.94)return courtFloor
 if(u>-38&&u<67&&v>34.2&&v<63&&u> -38+max(0,v-34.2)*1.97)return courtFloor
 if(u>=64&&u<68&&v>50.42&&v<62)return courtFloor
 if(u>-36&&u<46&&v> -73.6&&v<36.7)return courtFloor
 if(u> -136&&u< -35&&v> -7&&v<24.2)return courtFloor
}
export function installBarragePlan(sg){
 if(sg.barrage||sg.buildings[144570]?.name!=='Marina Barrage Pump House')return
 const f=sg.ways[254940]
 if(f?.left!==-1176.625||f.top!==-800.125)return
 for(const i of [144566,144567,144570,144571,144572,144573,144574,144575,144576,144577,144578,143181]){
    const b=sg.buildings[i]
    b.flags|=1;b.baseY=-1;b.h=0;b.bot=0;b.platform=true;b.noLens=true;b.roofY=()=>-Infinity
 }
 const lane=causeway(sg),turf=roofSurvey(sg)
 const lamps=sg.bankLamps??=new Map()
 for(const u of pods)for(const s of [-1,1]){
    const a=P(u+s*4.77,bridgeLevel(u)+2.586,centre+3.961)
    lamps.set(a[0]+','+a[2],[...a,.843])
 }
 const level=(x,z,up=Infinity)=>{
    const [u,v]=P.at(x,z)
    if(u<=82&&u> -78){
      const h=turf.y(x,z,up)
      if(h!=null)return h
    }
    if(u>62.998&&u<410.01&&abs(v-centre)<width+.264){
       const h=bridgeLevel(u)
       if(h<=up)return h
    }
    if(v> -213&&v<129&&u> -10&&u<87){
       const landing=sg.barrage?.edge?.(u,v)
       if(landing<=up)return landing
    }
    if(u>82||u< -137||v>97.21||v< -100.02)return
    const q=lowerFloor(u,v)
    if(q<=up)return q
 }
 const prev=sg.plazaY
 sg.plazaY=(x,z,up)=>{
    if(x> -1421&&x< -889&&z> -822&&z< -460){
      const v=level(x,z,up)
      if(v!=null)return v
    }
    return prev?.(x,z,up)
 }
 const use=(i,elevation)=>{
   const q=sg.ways[i];q.civic='Marina';q.civicY=elevation
   return q
 }
 for(const i of [254940,252175])use(i,(x,z)=>bridgeLevel(P.at(x,z)[0]))
 for(const i of [254895,254912,254947])use(i,(x,z)=>turf.y(x,z)??courtFloor)
 for(const i of [254892,254933,254934,254939,254941,254946])use(i,()=>courtFloor)
 // Follow the public side of the lawn kerb on the way up and switch
 // to the central path on its spiralling return into the entrance court.
 const path=(a,b)=>{
   const p=[]
   for(let i=a;i<=b;i++){
     const r=turf.rows[i],pnt=site(r,offset(r,1.995))
     p.push(pnt[0],pnt[2])
   }
   return Float32Array.from(p)
 }
 const split=turf.indices.indexOf(16),turn=turf.indices.indexOf(18)
 sg.ways[254947].civicWalk=path(0,split)
 sg.ways[254912].civicWalk=path(split,turn)
 sg.ways[254895].civicWalk=path(turn,turf.rows.length-1)
 const clear=(x,z)=>{
   const [u,v]=P.at(x,z)
   return u>=-128&&u<84&&v>=-155&&v<92||u>=55&&u<=414&&abs(v-centre)<10.9
 }
 const info={lane,turf,level,clear}
 sg.barrage=info
 return info
}
