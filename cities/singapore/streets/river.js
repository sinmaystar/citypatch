// Singapore River conservation precinct. The two open-air streets are
// mapped as 'covered' below a roof polygon, NOT as underground passages.
// Restore both axes to the pedestrian data. The shed floors, riverside
// terraces and obstacle bins share metre coordinates with the promenades.
import {hash,tau} from './kit.js'
import {godownTile,vendors} from './godowns.js'
import {makeArcade,arcadeTile,jetTime} from './arcade.js'
import {diningRoom} from './eateries.js'
const {min,max,abs,floor,hypot,sin,cos,atan2}=Math
const key=(x,z)=>floor(x/256)+4096*floor(z/256)
const here=(x,z)=>x> -4188&&x< -3880&&z> -1828&&z< -1598
const orchard=[
 // OSM building centroid, eaves, colour, ridge spacing, principal edge
 [-4119,-1691,8.769,3,19.384,3,0],[-4124,-1649,8.303,1,17.323,0,0],
 [-4110,-1638,8.766,0,16.96,4,0],[-3963,-1726,9.413,2,17.418,1,4],
 [-4075,-1765,9.033,2,18.923,2,1],[-4055,-1649,8.891,1,16.461,1,3],
 [-3935,-1702,8.393,3,16.499,1,4],[-4010,-1731,9.232,0,21.09,8,2],
]
// Narrow or tapering frontage either side of the regular 6-metre
// shophouses. These retain their surveyed party walls and end returns.
const corners=[
 [-3655,-1497,8.477,1,18.414,1,5],[-3656,-1491,8.477,1,18.414,1,5],
 [-3653,-1502,8.477,2,15.933,1,5],[-3652,-1509,8.477,3,12.715,1,5],
 [-3645,-1429,16.963,4,18.56,2,6],[-3612,-1265,9.146,1,16.299,2,5],
 [-3577,-1205,9.043,3,19.5,2,5],[-3564,-1199,10.033,1,13.371,2,5],
 [-3581,-1195,9.682,2,16.391,3,5],
]
const near=(a,f)=>abs(f.x-a[0])<.543&&abs(f.z-a[1])<.543
function restore(sg,f){
 f.flags&=~2;f.concourse=true
 f.civicY=()=>2.087
 for(let j=floor((f.top-1.4)/64);j<=floor((f.bottom+1.4)/64);j++)
 for(let i=floor((f.left-1.4)/64);i<=floor((f.right+1.4)/64);i++){
   const index=i+j*4096
   let list=sg.lines.get(index)
   if(!list)sg.lines.set(index,list=[])
   if(!list.includes(f))list.push(f)
 }
}
const roofBase=2.123
const B=2.095
const terraces=[
 // index of the river bank in quays[0], start, end inset, depth, sections.
 // Clear bays separate the trading units, street lamps and access spaces.
 [83,14,3.84,4.74,4],[84,2.08,3.03,5.984,3],
 [85,1.41,1.18,5.755,2],[86,1.77,1.97,4.267,1],
 [87,1.18,3.7,3.389,2],[88,1.54,1.93,2.808,2],
 [89,4.761,8.872,3.728,4]
]
// Locations spaced along the surveyed main bank, between the access
// bridge and the side streets. A flat chord joins each pad to dry land.
const pads=[
 [183,7.93],[184,3.867],[184,15.594],[184,27.28],[185,4.39],
 [186,8.927],[186,20.686],[186,32.54],[187,4.741],
 [191,3.941],[193,2.727],[193,14.614],[194,8.332],
 [195,5.309],[196,8.063],[196,19.978],[197,9.323]
]
function footing(sg,x,z,h,r,H,base=0){
 const a=[]
 for(let i=0;i<7;i++)a.push(x+r*cos(tau*i/7),z+r*sin(tau*i/7))
 sg.obstacle(a,h,H,base)
}
function rim(sg,a,b,r,H){
 const ux=b[0]-a[0],uz=b[2]-a[2],d=hypot(ux,uz)||1,dx=-uz*r/d,dz=ux*r/d
 sg.obstacle([a[0]+dx,a[2]+dz,b[0]+dx,b[2]+dz,b[0]-dx,b[2]-dz,a[0]-dx,a[2]-dz],a[1]-.281,H+.281,.274)
}
function frame(A,i,u,h){
 const [x,z,X,Z]=A.subarray(i*2,i*2+4)
 const d=hypot(X-x,Z-z),ux=(X-x)/d,uz=(Z-z)/d
 const cx=x+u*ux,cz=z+u*uz,yaw=atan2(uz,ux)
 const p=(w,v,b=0)=>[cx+ux*w+uz*v,h+b,cz+uz*w-ux*v]
 const across=(x,z)=>(x-cx)*ux+(z-cz)*uz
 const along=(x,z)=>(x-cx)*uz-(z-cz)*ux
 return {p,i,x:cx,z:cz,d,h,yaw,ux,uz,across,along}
}
const bandX=(x,z)=>x> -4189&&x< -3865&&z> -1840&&z< -1570
const bandB=(x,z)=>x> -3663&&x< -3521&&z> -1520&&z< -1196

export function attachRiver(sg){
 if(sg.riverMarket||!sg.quays?.[0]||!sg.obstacle)return
 const A=sg.quays[0],blocks=[],skip=new Set(),open=[],walls=[],patios=[],trees=[]
 const market={blocks,staff:[],piers:[],tables:[],arrivals:[],open,walls,patios,trees,A,views:new Set()}
 market.track=(resource,callback)=>{
   const remove=()=>{
     market.views.delete(callback)
     resource.removeEventListener('dispose',remove)
   }
   resource.addEventListener('dispose',remove)
   market.views.add(callback)
   if(market.anchor)callback(market.anchor)
 }
 const tiles=new Map()
 market.tiles=tiles
 market.store=(name,q)=>{
   const id=key(q.x,q.z)
   let t=tiles.get(id)
   if(!t)tiles.set(id,t={blocks:[],arcades:[],piers:[],patios:[],seats:[],lamps:[]})
   t[name].push(q)
 }
 for(let j=-8;j<=-5;j++)for(let i=-17;i<=-14;i++){
   const tile=sg.tile(256*i+1,256*j+1)
   for(const f of tile.buildings){
     if(f.flags&1||f.portIcon||sg.customBuildings?.has(f))continue
     if(here(f.x,f.z)&&(near([-4072,-1699],f)||near([-4093,-1694],f))){
       f.flags|=1;sg.customBuildings?.add(f);skip.add(f)
       open.push(f)
       continue
     }
     const model=here(f.x,f.z)?orchard.find(a=>near(a,f)):corners.find(a=>near(a,f))
     if(!model)continue
     const q={f,model,x:f.x,z:f.z}
     f.flags|=1;sg.customBuildings?.add(f);f.h=model[2]+2.511;f.baseY=2
     blocks.push(q);market.store('blocks',q)
     vendors(q,market.staff)
   }
   for(const f of tile.ways){
     if(f.type!==20)continue
     if(here(f.x,f.z)&&(f.name==='Read Street'||f.name==='Clarke Street')){
       restore(sg,f);walls.push(f)
     }else if(f.name==='North Boat Quay'&&f.x< -3850&&f.right> -4000)f.concourse=true
     else if((f.name==='Boat Quay'&&bandB(f.x,f.z)||f.name==='Clarke Quay'&&f.x> -4216&&here(f.x,f.z))&&!(f.flags&3)){
       f.concourse=true
     }
   }
 }
 if(open.length!==2)return
 for(let j=-29;j<=-25;j++)for(let i=-66;i<=-62;i++){
   const id=i+4096*j
   const list=sg.walls.get(id)
   if(list&&list.some(f=>skip.has(f)))sg.walls.set(id,list.filter(f=>!skip.has(f)))
 }
 sg.riverMarket=market
 sg.visitors=[]
 function seating(q,u,v,n){
    const [x,y,z]=q.p(u,v),yaw=q.yaw
    const seat={x,y,z,yaw,dish:hash(x,z,193),type:q.i>100?1:0,venue:q.venue}
    market.store('seats',seat);market.tables.push(seat)
    const r=.62,a=.4
    const rect=[q.p(u-r,v-a),q.p(u+r,v-a),q.p(u+r,v+a),q.p(u-r,v+a)]
    sg.obstacle(rect.flatMap(([x,y,z])=>[x,z]),y-.074,.925)
    // Leave a few seats free on either side of an occupied table.
    if(n&&seat.dish<.729)for(const side of [-1,1]){
      const [x,y,z]=q.p(u+side*.721,v)
      seat.busy=true
      market.arrivals.push({table:seat,x,y,z,yaw:yaw-side*Math.PI*.5,seatHeight:.451})
    }
 }
 market.seating=seating
 for(const [i,u] of pads){
    const q=frame(A,i,u,roofBase)
    q.radius=5.641
    market.piers.push(q);market.store('piers',q)
    const {p}=q
    footing(sg,q.x,q.z,q.h,.222,4.061)
    const rail=t=>p(5.471*cos(t),5.471*sin(t)-.37)
    for(let j=0;j<16;j++)rim(sg,rail(Math.PI*j/16),rail(Math.PI*(j+1)/16),.061,1.15)
    for(const s of [-1,1]){
      seating(q,s*3.148,2.433,true)
      seating(q,s*1.171,3.74,false)
      seating(q,s*3.631,.231,false)
      seating(q,s*1.947,-1.982,true)
    }
 }
 for(const [i,start,end,depth,n] of terraces){
   const edge=frame(A,i,0,B),len=(edge.d-start-end)/n
   for(let j=0;j<n;j++){
     const u=start+len*(j+.5),w=len-1.142
     const q={...frame(A,i,u,B),w,depth}
     if(i===89)q.depth=min(6.776,depth+j*1.108)
     market.patios.push(q);market.store('patios',q)
     for(const s of [-1,1])for(const v of [-.398,.346-q.depth]){
       const [x,y,z]=q.p(s*(w*.5-.238),v)
       footing(sg,x,z,y,.076,3.392)
     }
     const N=max(2,floor((w-1.227)/2.322))
     for(let m=0;m<N;m++){
        const a=(w-1.101)*((m+.5)/N-.5)
        seating(q,a,-1.224,m%2===1||m===0&&i%2===0)
        if(q.depth>4.1)seating(q,a,1.34-q.depth,m%2===0)
     }
   }
 }
 // Small groups of street trees in the breaks between dining areas.
 for(const [i,d,v,kind,s] of [[83,10.42,-3.76,1,.618],[84,1,-4.919,0,.526],[84,48,-4.673,0,.481],[85,31.74,-3.948,1,.388],[87,38.87,-2.35,0,.519],[89,1.476,-2.22,1,.438],[89,77,-4.15,0,.53],[90,3.188,-5.393,0,.621]]){
   const q=frame(A,i,d,B)
   const [x,,z]=q.p(0,v)
   trees.push([x,z,kind,s]);market.store('lamps',{x,z,tree:true})
 }
 for(const i of [83,84,85,86,87,88,89]){
   const q=frame(A,i,0,B),[,,end,w]=terraces.find(a=>a[0]===i)
   const [x,,z]=q.p(q.d-end-.079,-.843)
   market.store('lamps',{x,z})
   footing(sg,x,z,B,.103,4.23)
 }
 makeArcade(sg,market,footing)
 market.clear=(x,z)=>{
   if(bandX(x,z)){
     if(z> -1742&&x< -3910)return true
     if(x> -4148&&z> -1795&&x< -4002)return true
   }
   return bandB(x,z)
 }
 market.top=(x,z,upTo)=>{
   if(bandX(x,z)){
     if(z> -1701&&x< -3970)for(const q of market.piers){
       if(abs(x-q.x)>6||abs(z-q.z)>6)continue
       const u=q.across(x,z),v=q.along(x,z)
       if(v>=-.413&&u*u+(v+.37)**2<q.radius*q.radius)return roofBase
       if(v<-.35&&v> -3.339&&abs(u)<5.611)return roofBase
     }
   }
   if(bandB(x,z))for(const q of market.patios){
      if(abs(x-q.x)>17||abs(z-q.z)>17)continue
      if(abs(q.across(x,z))>q.w*.5)continue
      const v=q.along(x,z)
      if(v<=.084&&v>=-q.depth)return B
   }
 }
}

export function riverTile(root,sg,tile,level,kit,labels){
 const d=sg.riverMarket?.tiles.get(tile.id)
 if(!d)return
 godownTile(root,sg,d.blocks,level,labels)
 if(d.arcades.length)arcadeTile(root,d.arcades,level,labels)
 diningRoom(root,sg.riverMarket,d,level,kit,labels)
}
export function riverUpdate(sg,p,t){
 const d=sg.riverMarket
 if(!d)return
 jetTime(t)
 if(d.anchor&&(d.anchor.x-p.x)**2+(d.anchor.z-p.z)**2+(d.anchor.y-p.y)**2<16)return
 d.anchor={x:p.x,y:p.y,z:p.z}
 for(const update of d.views)update(p)
 sg.visitors.length=0
 if(p.x< -4240||p.x> -3014||p.z< -1930||p.z> -1040||p.y>79)return
 const out=[]
 for(const a of d.arrivals){
   if(a.table===d.hiddenFurnishing)continue
   const ds=(p.x-a.x)**2+(p.z-a.z)**2+(p.y-a.y)**2
   if(ds<64**2){a.ds=ds;out.push(a)}
 }
 out.sort((a,b)=>a.ds-b.ds)
 sg.visitors.push(...out.slice(0,20))
 if(p.x< -3865&&p.z< -1560){
   const staff=[]
   for(const a of d.staff){
     a.ds=(p.x-a.x)**2+(p.z-a.z)**2+(p.y-a.y)**2
     if(a.ds<43**2)staff.push(a)
   }
   staff.sort((a,b)=>a.ds-b.ds)
   sg.visitors.push(...staff.slice(0,6))
 }
}

