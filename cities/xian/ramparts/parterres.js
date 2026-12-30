import {index} from '../../../src/engine/survey/data.js'
import {paint} from './materials.js'

const {min,max,hypot,sin,cos}=Math
const lawn=paint(0x7b943d,30,.028),leaves=paint(0x375122,31,.031)
const bronze=paint(0x524735,10,.161),gold=paint(0xd0a257,10,.385)
const timber=paint(0x6e3221,8,.176),stone=paint(0x747470,5,.123)
const cover=paint(0x5c892b,30,.063),cap=paint(0xc2bda6,2,.143)

// Widths follow the long straight park edges in OSM way 548956664.
// Stop before the two stairwells and the hard paving around them.
const bounds=[
 [1034,-128.29,-4.99],[1037.51,-128.44,-4.99],[1043.83,-128.38,-5.24],
 [1085.1,-127.93,-6.94],[1130.31,-127.48,-8.884],[1134.88,-126.612,-9.07]
]

function scroll(center,z,dir){
 // The two curls wind in opposite directions around an undulating stem.
 const parts=[]
 for(const s of [-1,1]){
  const knots=[]
  for(let i=0;i<=19;i++){
   const angle=.382*i-1.736,r=.795+.152*i
   knots.push([center+dir*s*(.399+r*cos(angle)),z+s*(3.631+r*sin(angle))])
  }
  if(s<0)knots.reverse()
  parts.push(...knots)
 }
 return parts
}

function trim(points){
 const pairs=[]
 for(const [i,[x,z]] of points.entries()){
  const [u,v]=points[max(0,i-1)],[r,s]=points[min(i+1,points.length-1)]
  const scale=.625/hypot(r-u,s-v)
  pairs.push([[-(s-v)*scale+x,(r-u)*scale+z],[(s-v)*scale+x,-(r-u)*scale+z]])
 }
 return pairs
}

export function gardenBeds(data,floors,place,grade){
 const ground=(x,z)=>grade(x,z)+.066
 function slab(points,height=0){
  const ys=points.map(([x,z])=>ground(x,z)+height)
  const base=min(...ys)-height-.11
  const pts=points.flat().map(Math.fround)
  const f=data.obstacle(pts,base,max(...ys)-base,.03)
  f.roofY=(x,z)=>ground(x,z)+height
  if(height<.2){
   f.platform=true
   index(floors,f,0)
  }
 }
 // The southern half is already dry terrain. Do not install a second
 // underground ceiling between the road tunnel and the station.
 const strips=[]
 for(let j=1;j<bounds.length;j++){
  const [v,a,b]=bounds[j-1],[w,c,d]=bounds[j]
  const n=Math.ceil((w-v)/3.1)
  for(let k=0;k<n;k++){
   const z=v+(w-v)*k/n,end=v+(w-v)*(k+1)/n
   const strip=[[a+(c-a)*k/n,z],[b+(d-b)*k/n,z],[b+(d-b)*(k+1)/n,end],[a+(c-a)*(k+1)/n,end]]
   const sectors=14
   for(let i=1;i<=sectors;i++){
    const u=(i-1)/sectors,v=i/sectors
    const x=(j,t)=>[strip[j][0]+(strip[j===0?1:2][0]-strip[j][0])*t,strip[j][1]]
    strips.push([x(0,u),x(0,v),x(3,v),x(3,u)])
   }
   const [p,q,r,s]=strip
   const floor={left:min(p[0],s[0]),right:max(q[0],r[0]),top:z,bottom:end,
    pts:Float32Array.from(strip.flat()),roofY:ground}
   index(floors,floor,0)
  }
 }
 place([-63,0,1084],{kind:'lawn',strips,ground})
 for(const dir of [-1,1]){
  const west=dir<0
  for(const [x,z,n] of [[west?-121.72:-14.717,1044.17,6],[west?-80.62:-45.38,1065.04,4]]){
   for(let i=0;i<n;i++){
    const v=z+15.088*i
    const pairs=trim(scroll(x,v,dir))
    const outline=[...pairs.map(p=>p[0]),...pairs.map(p=>p[1]).reverse()]
    slab(outline,.53)
    place([x,0,v],{kind:'hedge',pairs,ground})
   }
  }
  const panels=west?[
   [-94.39,-88.36,1009.73,1016.4],[-117.23,-112.03,1015.65,1023.22],
   [-111.06,-105.21,1037,1043.8],[-106.8,-99.61,1084.4,1091.7],[-107.1,-99.91,1102.7,1110.15]
  ]:[
   [-41.84,-35.87,1010.86,1016.39],[-15.42,-10.03,1017.5,1025.08],
   [-26.625,-19.75,1036.375,1043.875],[-32.68,-25.49,1084.4,1091.7],[-32.31,-25.12,1102.7,1110.15]
  ]
  for(const [l,r,z,v] of panels){
   const height=z<1027?.519:.161
   slab([[l,z],[r,z],[r,v],[l,v]],height)
   place([(l+r)*.5,0,(z+v)*.5],{kind:'panel',ground,l,r,z,v,height})
  }
 }
 const x=-111.41,z=1027.89,y=ground(x,z)
 data.obstacle([x-9.76,z-.217,x+9.76,z-.217,x+9.76,z+.217,x-9.76,z+.217],y,2.718)
 place([x,y,z],{kind:'notice',x,y,z})
}

function corners(points,ground,h=0){
 return points.map(([x,z])=>[x,ground(x,z)+h,z])
}

function hedge(k,{pairs,ground}){
 let prev
 for(const pair of pairs){
  const top=corners(pair,ground,.53),bottom=corners(pair,ground,-.014)
  if(prev){
   k.tread(leaves,...prev.top,top[1],top[0])
   for(const s of [0,1]){
    k.face(leaves,top[s],prev.top[s],prev.bottom[s],bottom[s],.78,[1,1,0,0])
    if(k.near){
     const edge=([x,y,z])=>[x,y+.034,z]
     const back=([x,y,z],[u,,v])=>[x+(x-u)*.366,y+.034,z+(z-v)*.366]
     k.shadow(edge(bottom[s]),edge(prev.bottom[s]),back(prev.bottom[s],prev.bottom[1-s]),back(bottom[s],bottom[1-s]))
    }
   }
  }
  if(pair===pairs[0]||pair===pairs.at(-1))k.face(leaves,...top,bottom[1],bottom[0],.85,[1,1,0,0])
  prev={top,bottom}
 }
}

function panel(k,{ground,l,r,z,v,height}){
 const p=(x,z,h=height)=>[x,ground(x,z)+h,z]
 const outside=[[l,z],[r,z],[r,v],[l,v]]
 const inner=[[l+.267,z+.267],[r-.267,z+.267],[r-.267,v-.267],[l+.267,v-.267]]
 k.tread(cover,...corners(inner,ground,height))
 for(const [i,a] of outside.entries()){
  const n=(i+1)%4,b=outside[n]
  k.face(stone,p(...a),p(...b),p(...b,-.032),p(...a,-.032))
  k.tread(bronze,p(...a),p(...b),p(...inner[n]),p(...inner[i]))
  k.rod(cap,p(...a),p(...b),.038,.038,4)
 }
 if(!k.near)return
 for(let x=l+.523;x<r-.27;x+=.711){
  k.rod(bronze,p(x,z+.21),p(x,v-.21),.023,.023,4)
 }
 for(const t of [z+.287,v-.287])k.rod(stone,p(l+.169,t),p(r-.169,t),.064,.064,5)
}

function notice(k,{x,y,z}){
 const p=(u,v,w)=>[x+u,y+v,z+w]
 k.box(stone,...p(0,.146,0),19.66,.291,.679)
 for(const u of [-9.651,-4.828,0,4.828,9.651]){
  k.box(bronze,...p(u,1.475,0),.213,2.667,.363)
  k.box(gold,...p(u,2.796,0),.314,.086,.471)
 }
 for(const u of [-7.247,-2.414,2.414,7.247]){
  k.box(timber,...p(u,1.45,0),4.694,2.238,.24)
  if(!k.near)continue
  for(const side of [-1,1]){
   const q=(t,h)=>p(u+t,h,.137*side)
   for(const h of [.542,2.354])k.rod(gold,q(-2.179,h),q(2.179,h),.022,.022,4)
   for(const s of [-2.179,2.179])k.rod(gold,q(s,.542),q(s,2.354),.022,.022,4)
   k.rod(bronze,p(u,1.453,.138*side),p(u,1.453,.169*side),.769,.68,12)
   k.rod(gold,p(u,1.453,.164*side),p(u,1.453,.169*side),.679,.651,12)
   k.rod(timber,p(u,1.453,.168*side),p(u,1.453,.174*side),.651,.01,12)
  }
 }
}

export function garden(k,piece){
 if(piece.kind==='hedge')hedge(k,piece)
 if(piece.kind==='panel')panel(k,piece)
 if(piece.kind==='notice')notice(k,piece)
 if(piece.kind==='lawn'){
  for(const points of piece.strips)k.tread(lawn,...corners(points,piece.ground))
 }
}
