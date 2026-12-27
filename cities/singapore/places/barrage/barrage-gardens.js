import {P,courtFloor} from './barrage-plan.js'
import {hash,tau,mix,occupied} from '../../streets/kit.js'
import {parapet} from './barrage-bridge.js'
import {box,segment,blade} from '../botanic/botanic-kit.js'
import {walk,lawn,tape} from './barrage-finish.js'
const {abs,min,max,hypot,cos,sin,floor,ceil}=Math
const seawall=[
 // façade-side landward edge, coping, survey station. The covered path
 // has an opening where the public cross-bay cycleway comes ashore.
 [-5.2,19.6,-211.8],
 [-4.9,23.6,-185.3],
 [-8.4,28.4,-165.4],
 [-8.9,33.8,-151.1],
 [-8.1,38.6,-127.4],
 [-3.8,45.1,-101.4],
 [-5.8,81.7,-98.71],
 [18.6,84.3,-77.1],
 [44.7,85.6,-51.2],
 [44.3,85.9,-23.6],
 [44.7,85.7,18.9],
 [41.3,85.1,35],
 [46.3,84.4,51.497],
 [40.5,83.1,61.1],
 [28.3,80.4,74.4],
 [15.9,70.5,84.8],
 [12.2,63.4,97.7],
 [10.1,61.6,114.3],
 [13.6,56.7,128.1],
]
const y=2.107
export function bankside(u,v){
 if(v< -212||v>128.1||u< -9||u>86)return
 let i=1
 while(i<seawall.length&&seawall[i][2]<v)i++
 if(i===seawall.length)return
 const [x,X,z]=seawall[i-1],[a,A,b]=seawall[i]
 const t=(v-z)/(b-z)
 if(u>=mix(x,a,t)&&u<=mix(X,A,t))return y
 if(abs(u-65)<2.086&&v< -96&&v> -145.7||u>=63&&u<=81.44&&v> -145.7&&v< -141.3)return 2.136
}
const grounds=[
 [-102.1,-111.225],[-118.2,-71.442],[-125.61,-42.182],[-121.19,-12.316],[-93.77,-8.613],
 [-116.09,30.6],[-93.91,46.82],[-77.4,62.3],[-53.319,85.1],[-30.7,97.186],[-6.83,104.7],
 [16.3,104.8],[28.7,101.29],[41.19,99.614],[54.17,97.26],
 [42.09,63.791],[44.37,46.1],[6.14,47.926],[20.981,22.082],
 [-6.09,-84.18],[2.87,-94.916],[7.693,-112.85],[9.146,-131.146],[13.582,-143.082],
 [6.324,-158.42],[3.239,-175.496],[-7.631,-190.236],[-16.233,-207.9]
]
// Freestanding stone planters in the paved lower court. Both the playable
// footprint and the planting come from these same oval sections. The
// cross-bay cycling route at v=56.219 remains open, even at its edges.
function pots(fn){
 for(let i=15;i<=18;i++){
   const [u,v]=grounds[i],y=bankside(u,v)??courtFloor
   const a=i===15?2.851:i===16?2.18:1.784,b=i===15?1.238:i===16?1.651:1.204
   const at=(t,d,h)=>P(u+(a+d)*cos(t),y+h,v+(b+d)*sin(t))
   fn({at,i,u,v,y,a,b})
 }
}
function plantPots(sg,beds){
 pots(({at,i,y,u,v})=>{
   const points=[]
   for(let j=0;j<20;j++){
      const [x,,z]=at(j*tau/20,.02,0)
      points.push(x,z)
   }
   sg.obstacle(points,y-.086,.605)
   const plant=(j,k,s,d,h)=>{
      const [x,Y,z]=at(j,d,.309)
      beds.push([x,Y,z,k,tau*hash(j,i,k),s,h,floor(4*hash(i,j,237)),84])
   }
   for(let j=0;j<13;j++)plant(j*tau/13+.076,23,.782,-.481-.119*hash(i,j),.798+.31*hash(j,i))
   const n=i===15?5:4
   for(let j=0;j<n;j++)plant(j*tau/n+.236,29,.751,-.768,.639+.307*hash(i,j))
   beds.push([...P(u,y+.316,v),29,.427*i,.914,1.04,i%5,84])
 })
}
function stonePots(k,level){
 pots(({at,u,v,y})=>{
   const n=level===2?40:20
   for(let j=0;j<n;j++){
     const a=tau*j/n,b=tau*(j+1)/n
     const band=(c,d,h,D,H,shade=1)=>k.face(c,at(a,d,h),at(b,d,h),at(b,D,H),at(a,D,H),shade)
     band(0x313738,-.089,-.043,-.089,.046)
     band(0x4b5553,-.089,.046,-.083,.121)
     band(0x959e95,-.083,.112,-.029,.129)
     band(0xb3b6ac,-.029,.129,-.024,.426,1-.037*(j%4))
     band(0x616b68,-.024,.426,.019,.441)
     band(0xc0c2b9,.019,.441,.019,.503)
     band(0xd4d2c5,.019,.503,-.157,.503)
     band(0x797b6e,-.157,.503,-.155,.361)
     k.face(0x483932,at(a,-.155,.361),at(b,-.155,.361),P(u,y+.361,v))
     if(level===2){
       if(j%4===0)k.rod(0x868b83,at(a,-.027,.132),at(a,-.023,.416),.007)
       for(let q=0;q<3;q++){
          const t=mix(a,b,(q+.5)/3),d=-.212-.239*hash(q,j)
          const p=at(t,d,.349)
          k.rod(q===1?0x796854:0x726858,p,at(t,d,.392),.047,.005,5)
       }
     }
   }
 })
}
export function anchorage(sg,data){
 const trees=new Map(),beds=[]
 const F=(x,z,t,y)=>P(x+t,y,z)
 const add=(x,z,k,s,h,top)=>{
   const [X,,Z]=P(x,0,z)
   // A large palm can reach over the slab edge even when its trunk
   // clears the facade. Query the real folded roof, not its bounding box.
   for(let j=-1;j<8;j++){
      const a=j*tau/8,r=j<0?0:(k===3?3.5:5.5)*s
      if(data.turf.y(X+r*cos(a),Z+r*sin(a))!=null)return
   }
   if(sg.inside(X,Z)||occupied(sg,X,Z,k===3?.427:.806))return
   const Y=top??sg.land(X,Z)
   if(Y<1.94)return
   const {id}=sg.tile(X,Z),v=[X,Y-.181,Z,k,tau*hash(x,z,311),s,h,floor(hash(z,x,4)*5)]
   if(!trees.has(id))trees.set(id,[])
   trees.get(id).push(v)
 }
 plantPots(sg,beds)
 for(let i=0;i<grounds.length;i++){
   if(i>=15&&i<=18)continue
   const [x,z]=grounds[i],value=hash(x,z,132)
   const palm=i>10&&i<19||i===3||i===4
   const contour=bankside(x,z)??(palm?2.091:undefined)
   add(x,z,palm?3:i%2?1:0,.595+.289*value,.717+.207*value,contour)
   if(palm&&i<16)add(x+2.79,z-1.109,3,.724,.782,contour)
   for(let j=0;j<13;j++){
      const a=tau*j/13,r=2.19+.31*sin(3*a)
      const v=F(x,z+r*sin(a),r*cos(a),0),X=v[0],Z=v[2]
      if(sg.inside(X,Z)||occupied(sg,X,Z,.313))continue
      const Y=contour??sg.land(X,Z)
      if(Y>1.939)beds.push([X,Y-.054,Z,j%4===1?29:23,tau*hash(i,j,15),.982,.784+.259*hash(i,j,112),i%4,64])
   }
 }
 for(const [a,b,h] of [[-76,-133,0],[-64,-121,1],[-46,-91,2],[-28,-79,3]]){
    for(let j=0;j<9;j++){
       const u=a-j*.757,v=b+j*2.281
       if(h<3)add(u,v,j%2?3:1,.613,.818)
    }
 }
 for(let i=1;i<seawall.length;i++){
   const [,u,v]=seawall[i-1],[,x,z]=seawall[i]
   if(i!==13&&i!==6&&i!==15)segment(sg,P,[u,v],[x,z],.082,y+1.208,y-.067)
 }
 const pier=sg.ways[254922]
 pier.civic='Marina';pier.civicY=()=>2.136
 for(const i of [254899,254902,254896]){
   const f=sg.ways[i]
   f.civic='Marina'
   f.civicY=(x,z)=>bankside(...P.at(x,z))??2.065
 }
 data.beds=beds;data.trees=trees
}
function link(k,level){
 const n=8
 for(const [x,z,U,V] of [[65.02,-94,65,-143.45],[64.76,-143.45,81.279,-143.45]]){
   const s=hypot(U-x,V-z),r=(V-z)/s,f=-(U-x)/s
   const at=(i,h,a)=>P(mix(x,U,i/n)+a*r,2.136+h,mix(z,V,i/n)+a*f)
   for(let i=0;i<n;i++){
      blade(k,0x808887,at(i,-.271,0),at(i+1,-.271,0),4.11,.54)
      for(const d of [-1.943,1.943]){
        k.rod(0xa4a9a5,at(i,-3.2,d*.705),at(i,-.31,d*.705),.29,.29,8)
        if(i!==n-1||d>0)parapet(k,at(i,0,d),at(i+1,0,d),level,true)
      }
   }
 }
}
export function harbourside(k,level){
 const pt=(i,h=0,f=1)=>{
    const [u,x,v]=seawall[i]
    return P(mix(u,x,f),y+h,v)
 }
 const ring=(i,h,t)=>P(seawall[i][1]+t,y+h,seawall[i][2])
 for(let i=1;i<seawall.length;i++){
    const a=pt(i-1),b=pt(i),base=i===13?-.113:0
    const A=pt(i-1,base),B=pt(i,base),L=pt(i-1,base,0),R=pt(i,base,0)
    const park=i<6||i>=16
    k.face(park?lawn:walk,A,B,R,L)
    const p=pt(i-1,-3.5),q=pt(i,-3.5)
    k.face(0x8b9591,A,p,q,B)
    for(const [h,w,d,t] of [[-.173,.373,.348,0xc5c5ba],[-1.534,.368,.211,0x687677],[-1.943,.416,.541,0x525d55]])
      blade(k,t,ring(i-1,h,0),ring(i,h,0),w,d)
    if(i!==13&&i!==6&&i!==15)parapet(k,a,b,level,true)
    const n=ceil(hypot(a[0]-b[0],a[2]-b[2])/9.488)
    if(level)for(let j=0;j<n;j++){
       const r=j/n,h=mix(a[0],b[0],r),z=mix(a[2],b[2],r)
       k.rod(0x78827e,[h,-.769,z],[h,y-.199,z],.201,.211,6)
    }
 }
 link(k,level)
 stonePots(k,level)
 // The waterfront park connector is level on both sides of the
 // reception building. Keep an actual curb and paired border lines.
 const route=[[3.3,-225.5],[18.6,-166.4],[22.2,-159.2],[25.7,-149.8],[31.6,-118],[35.2,-96.4]]
 for(let i=1;i<route.length;i++){
    const [u,v]=route[i-1],[U,V]=route[i]
    const A=P(u,2.099,v),B=P(U,2.099,V)
    blade(k,0xb67159,A,B,4.128,.049)
    if(level)for(const t of [-1.89,1.89])
       blade(k,0xcabdb0,P(u+t,2.13,v),P(U+t,2.13,V),.079,.014)
 }
}
