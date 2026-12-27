// N-S Adventure Bridge, the lower park connector, and the raised fork on
// the north bank. Distances in metres from the first OSM suspension span node.
import {frame,segment} from '../botanic/botanic-kit.js'
const {min,max,hypot,abs,atan2,floor}=Math
export const P=frame(2467.625,0,-15141.875,atan2(7.875,49.25))
export const D=hypot(7.875,49.25),A=1.331,B=39.746,H=4.241,S=1.086
export const landing=(v)=>H-.697*max(0,1-((v-(A+B)*.5)/((B-A)*.5))**2)
const clamp=x=>min(1,max(0,x))
function smooth(a,b,r){
 const w=clamp((r-a)/(b-a))
 return w*w*(3-2*w)
}
// OSM natural=water, water=canal. Do not widen it to the whole greenway.
// Retain the lower towpath underneath the bridge near chainage 34.
const north=[[-119.49,18.36],[-103.72,15.64],[-50.76,9.52],[-9.42,7.71],[19.19,8.69],[64.15,11.76],[100.5,17.84]]
const south=[[-99.82,75.21],[-99.17,60.81],[-93.88,48.15],[-88.3,41.3],[-81.69,35.04],[-72.29,29.44],[-61,26.29],[-19.05,21.41],[13.98,20.85],[34.88,22.05],[63.98,25.22],[100.5,17.84]]
export function edge(u,n){
 const path=n?north:south
 for(let i=1;i<path.length;i++)if(path[i][0]>=u){
    const a=path[i-1],b=path[i]
    return a[1]+(b[1]-a[1])*clamp((u-a[0])/(b[0]-a[0]))
 }
 return path.at(-1)[1]
}
export function lower(u){return u<7.05?33.81+max(0,7.05-u)*.00986:33.81-(u-7.05)*.0661}
function siteGrid(sg){
 // Blend to the coarse canopy-derived DEM off-site. The shared 2 m grid is
 // used by both terrain rendering and foot/tyre contact, including corners.
 for(let Z=-15232;Z< -14976;Z+=32)for(let X=2336;X<2592;X+=32){
   if(sg.bankPatch(X,Z))continue
   const page=sg.bankCells[((X+37888)>>8)+((Z+24576)>>8)*240]??=new Array(64)
   const grid=new Float32Array(289)
   let i=0,changed=false
   for(let z=Z;z<=Z+32;z+=2)for(let x=X;x<=X+32;x+=2){
     const [u,v]=P.at(x,z)
     // Keep both carriageways of North Avenue and Sentul Crescent on the
     // original DEM. Only the park side of the footpath inherits this grade.
     const raw=sg.bare(x,z),w=(1-smooth(42,83,abs(u)))*
        (1-smooth(9,43-u*.223,-v))*(1-smooth(86,116-max(0,u+5)*.189,v))
     if(!w){grid[i++]=raw;continue}
     const n=edge(u,true)-v,s=v-edge(u,false),d=max(n,s)
     let y
     if(d<=0)y=max(-1.916,d*.655)
     else if(n>0){
        const ledge=H-.109+max(0,-v-10)*.166
        y=min(ledge,n*.620)
     }else{
        const lip=lower(u)
        const approach=1.01+(H-.109-1.01)*smooth(lip+3.18,lip+13.71,v)
        const climb=max(0,v-55)
        y=min(approach,d*.165)+climb*(.137+.097*smooth(72,91,v))*smooth(-77,-32,u)
     }
     grid[i++]=w*y+(1-w)*raw
     changed=true
   }
   if(changed)page[(((X+37888)>>5)&7)+((((Z+24576)>>5)&7)<<3)]={grid}
 }
}
export const terrace=[
 // Curved landing by the steps and successive offsets of the waterfront walk.
 [-10.121,-1.543,-3.495,2.128],
 [-1.543,12.891,-5.353,-2.405],
 [-1.543,1.849,-2.405,-.002],
 [10.642,12.891,-2.405,.042],
 [12.891,24.102,-2.82,.042],
 [21.714,24.102,.042,2.769],
 [24.102,35.657,.577,3.313],
 [33.118,35.657,-3.737,.577]
]
export function landingZone(u,v,r=0){
 for(const [a,b,c,d] of terrace)if(u>=a-r&&u<=b+r&&v>=c-r&&v<=d+r)return true
}
export const topSteps=44.13,startSteps=36.36,steps=21,tread=(topSteps-startSteps)/steps
export const stairU=v=>7.051-(v-33.811)*.0361
export const riser=(i)=>S+min(steps,max(0,i))*(H-S)/steps
export const stairY=v=>v<startSteps?S:riser(floor((v-startSteps)/tread)+1)
function floorY(x,z,up){
 const [u,v]=P.at(x,z)
 if(v>=0&&v<=D&&abs(u)<=1.614){
   const y=landing(v)
   if(y<=up)return y
 }
 if(v>=33.83&&v<=48.67&&abs(u-stairU(v))<=1.297){
    const y=stairY(v)
    if(y<=up)return y
 }
 if(H<=up&&v>=-6&&v<3.5&&landingZone(u,v))return H
}
export const railings=[
 [[-10.05,-3.34],[-10.05,2.08]],
 [[-10.05,2.08],[-1.647,2.08]],
 [[1.644,.018],[1.829,.018]],
 [[1.83,.018],[1.83,-2.367]],
 [[1.83,-2.367],[10.67,-2.367]],
 [[10.67,-2.367],[10.67,.009]],
 [[10.67,.009],[21.738,.009]],
 [[21.738,.009],[21.738,2.709]],
 [[21.738,2.709],[24.11,2.709]],
 [[24.11,2.709],[24.11,3.269]],
 [[24.11,3.269],[35.605,3.269]],
 [[35.605,3.269],[35.605,-1.973]],
]
export const luminaires=[[-9.616,1.698],[10.266,-2.815],[21.377,-2.444],[32.371,2.786],[2.636,48.274],[-4.368,37.1],[-14.127,37.35],[17.633,35.426]]
export function linkBanks(sg){
 siteGrid(sg)
 for(const i of [39152,41792,40440])sg.ways[i].h=3.27
 const f=sg.ways[37871]
 f.civic='Adventure';f.civicY=(x,z)=>landing(P.at(x,z)[1]);f.h=3.036
 for(const i of [37872,37873,39151]){
    const g=sg.ways[i]
    g.civic='Adventure'
    g.civicY=i===39151?(x,z)=>stairY(P.at(x,z)[1]):()=>H
 }
 // Restrict the underside to the span. The wall has a separate top function
 // so walking underneath never makes the player jump to the upper railing.
 for(const s of [-1,1]){
   for(let i=0;i<12;i++){
     const a=(D-1.069)*i/12,b=(D-1.069)*(i+1)/12
     segment(sg,P,[s*1.536,a],[s*1.536,b],.065,max(landing(a),landing(b))+1.185,min(landing(a),landing(b))-.116)
   }
   segment(sg,P,[stairU(35.688)+s*1.206,35.688],[stairU(46.534)+s*1.206,46.534],.065,H+.971)
   for(const v of [A,B]){
      const p=[s*1.947,v]
      segment(sg,P,[p[0]-.313,p[1]],[p[0]+.313,p[1]],.38,H+8.12)
   }
 }
 for(let i=0;i<16;i++){
   const a=D*i/16,b=D*(i+1)/16
   const roof=segment(sg,P,[0,a],[0,b],1.56,H,min(landing(a),landing(b))-.277)
   roof.platform=true;roof.roofY=f.civicY
 }
 for(const [a,b] of railings)segment(sg,P,a,b,.06,H+1.138,H-.16)
 const lamps=sg.bankLamps??=new Map()
 for(const v of [A,B])for(const s of [-1,1]){
   const x=P(s*2.98,H+4.08,v)
   lamps.set('punggol-mast'+s+'-'+v,[...x,1.63])
 }
 for(const s of [-1,1])for(let i=2;i<20;i+=4){
    const v=A+(B-A)*i/20,x=P(s*1.398,landing(v)+.462,v)
    lamps.set('punggol-edge'+i+'-'+s,[...x,.193])
 }
 for(const [u,v] of luminaires){
   const y=lampBase(sg,u,v)
   const p=P(u,y+3.997,v)
   lamps.set('punggol'+u,[...p,.916])
   segment(sg,P,[u-.101,v],[u+.101,v],.097,y+4.12)
 }
 const prior=sg.plazaY
 sg.plazaY=(x,z,up=Infinity)=>{
   if(x>2455&&x<2506&&z< -15087&&z> -15153){
      const h=floorY(x,z,up)
      if(h!=null)return h
   }
   return prior?.(x,z,up)
 }
}
export function lampBase(sg,u,v){
 if(landingZone(u,v))return H
 const [x,,z]=P(u,0,v)
 return sg.land(x,z)
}
