import {index} from '../../../src/engine/survey/data.js'
import {perimeter,crowdRails} from './folding.js'
import {paint} from './materials.js'
import {landing,checkPoint} from './moat.js'
import {terrace} from './terrace.js'
import survey from '../yongning/survey.json' with {type:'json'}

const wells=survey.stairs.filter(f=>f.id.endsWith('1'))

// Long granite axis between the bridge landing and the two OSM stairs.
// Taper at the south end to clear the inside of the traffic loop.
const stations=[
 [landing,-71.27,-54.73],[1004.55,-75.94,-50.06],[1008.02,-80.81,-45.19],
 [1013.8,-81.88,-44.12],[1024.12,-82.46,-43.54],[1028.27,-84.13,-41.87],
 [1036.14,-84.13,-41.87],[1036.23,-81.85,-44.15],
 [1045.85,-81.85,-44.15],[1051.8,-79.68,-46.32],
 [1055.74,-73.61,-52.39],[1129.55,-73.61,-52.39],[1136.6,-105.31,-30.18],
 ...wells.flatMap(({start,end})=>[start[1],end[1]]).sort((a,b)=>a-b).map(z=>[z,-105.31,-30.18]),
 [1163.44,-105.31,-30.18],[1177.75,-86.34,-42.83],[1180.65,-77.75,-48.25]
]
const depth=.103
export function esplanade(data,floors,place,grade){
 const courses=[]
 const roofY=(x,z)=>grade(x,z)+depth+.042*Math.max(0,Math.min(1,(1046-z)/14))
 for(let j=1;j<stations.length;j++){
  const [z,l,r]=stations[j-1],[v,a,b]=stations[j]
  const left=Math.min(l,a),right=Math.max(r,b)
  const pts=Float32Array.from([l,z,r,z,b,v,a,v])
  index(floors,{left,right,top:z,bottom:v,pts,roofY},0)
  const n=Math.ceil((v-z)/2.51)
  for(let k=0;k<n;k++){
   const fraction=t=>[z+(v-z)*t,l+(a-l)*t,r+(b-r)*t]
   courses.push([fraction(k/n),fraction((k+1)/n)])
  }
 }
 terrace(data,floors,place,grade,roofY)
 const markers=[]
 for(const s of [-1,1]){
  for(const distance of [4.88,10.81,16.44]){
   const x=-63+s*distance,z=checkPoint+4.29
   markers.push({x,z,y:roofY(x,z)})
   data.obstacle([x-.216,z-.216,x+.216,z-.216,x+.216,z+.216,x-.216,z+.216],roofY(x,z),.59)
  }
 }
 const lamps=[]
 for(const sign of [-1,1]){
  for(const z of [1063.7,1077.86,1092.02,1106.18,1120.34]){
   const x=-63+9.67*sign,y=roofY(x,z)
   lamps.push({x,y,z,sign})
   data.obstacle([x-.28,z-.28,x+.28,z-.28,x+.28,z+.28,x-.28,z+.28],y,3.715)
  }
 }
 place([-63,0,1108],{kind:'esplanade',courses,markers,lamps,roofY,rails:perimeter(data,roofY)})
}

export function onAxis(x,z){
 if(z<landing-1.5||z>1181||x< -108||x> -27)return false
 for(let i=1;i<stations.length;i++){
  const [v,l,r]=stations[i-1],[u,a,b]=stations[i]
  if(z>u)continue
  const t=Math.max(0,(z-v)/(u-v))
  return x>=l+(a-l)*t-1.66&&x<=r+(b-r)*t+1.66
 }
 return false
}

const granite=paint(0xaea8a2,16,.174),grey=paint(0x918e8c,16,.16)
const border=paint(0x5a5c5c,2,.138),shell=paint(0xb0aaa0,2,.158)
const axis=paint(0xa89a92,29,.13),flags=paint(0x918e8b,29,.156)
const bronze=paint(0x857160,10,.13),brass=paint(0xdaa35c,10,.72)
const iron=paint(0x3a3735,9,.115),shine=paint(0xf4c188,0,-1.72)
const shade=paint(0xa02e22,12,1.495)

export function plaza(k,{courses,markers,lamps,roofY,rails}){
 const p=(x,z,h=0)=>[x,roofY(x,z)+h,z]
 for(const [[z,l,r],[v,a,b]] of courses){
  for(const sign of [-1,1]){
   const u=sign<0?l:r,w=sign<0?a:b
   const width=Math.max(Math.abs(u+63),Math.abs(w+63))
   const n=Math.ceil((width-5.73)/2.93)
   function strip(material,x1,x2,x3=x1,x4=x2){
    if(sign<0)k.face(material,p(x2,z),p(x4,v),p(x3,v),p(x1,z))
    else k.face(material,p(x1,z),p(x3,v),p(x4,v),p(x2,z))
    if(z===stations[0][0])k.face(border,p(x1,z),p(x2,z),p(x2,z,-.13),p(x1,z,-.13))
    if(v===stations.at(-1)[0])k.face(border,p(x3,v),p(x4,v),p(x4,v,-.13),p(x3,v,-.13))
   }
   const x=t=>-63+sign*t
   const broad=z>=1136.6
   if(broad){
    strip(axis,x(0),x(5.46))
    strip(shell,x(5.46),x(5.77))
   }else{
    strip(granite,x(0),x(5.31))
    strip(border,x(5.31),x(5.55))
    strip(shell,x(5.55),x(5.77))
   }
   const at=(x2,i)=>x(5.77)+(x2-x(5.77)-.29*sign)*i/n
   const well=wells.find(f=>sign*(f.end[0]+63)>0&&z>=f.end[1]-.001&&v<=f.start[1]+.001)
   if(well){
    const c=well.end[0],r=well.half
    const cuts=Array.from({length:n+1},(_,i)=>at(u,i)).filter(p=>Math.abs(p-c)>r)
    cuts.push(c-r,c+r)
    cuts.sort((a,b)=>sign*(a-b))
    for(let i=1;i<cuts.length;i++){
     if(Math.abs((cuts[i]+cuts[i-1])*.5-c)>r)strip(flags,cuts[i-1],cuts[i])
    }
   }else for(let j=0;j<n;j++)strip(broad?flags:grey,at(u,j),at(u,j+1),at(w,j),at(w,j+1))
   strip(border,u-.29*sign,u,w-.29*sign,w)
   k.face(border,p(u,z,-.13),p(w,v,-.13),p(w,v),p(u,z))
   if(k.near&&!broad){
    const y=(z+v)/2,d=(v-z)*.5
    const a=x(5.435)
    k.box(iron,a,roofY(a,y)+.011,y,.051,.016,d*2)
    if(k.fine&&z>1053&&z<1132)for(const offset of [-.173,0,.173]){
     k.box(brass,x(5.97+offset),roofY(a,y)+.009,y,.029,.01,d*1.78)
    }
   }
  }
 }
 if(k.level<0)return
 crowdRails(k,rails)
 for(const {x,y,z} of markers){
  k.rod(grey,[x,y,z],[x,y+.113,z],.258,.217,10)
  k.rod(shell,[x,y+.113,z],[x,y+.49,z],.197,.173,12)
  k.rod(bronze,[x,y+.34,z],[x,y+.374,z],.197,.197,12)
  k.rod(shell,[x,y+.49,z],[x,y+.588,z],.173,.106,10)
  k.rod(shell,[x,y+.588,z],[x,y+.612,z],.106,.001,10)
 }
 for(const {x,y,z,sign} of lamps){
  k.box(border,x,y+.238,z,.61,.477,.61)
  k.box(iron,x,y+1.975,z,.211,3.03,.214)
  k.box(bronze,x,y+3.374,z,.488,.145,.455)
  k.box(shade,x,y+2.849,z,.414,.947,.384)
  k.box(shine,x,y+2.323,z,.395,.119,.379)
  k.box(iron,x,y+3.569,z,.619,.151,.548)
  if(k.near)for(const s of [-1,1]){
   k.box(brass,x+s*.209,y+2.88,z,.025,1.141,.402)
   k.box(bronze,x,y+2.931,z+s*.213,.31,.026,.021)
   k.box(bronze,x,y+2.823,z+s*.213,.31,.026,.021)
  }
  k.glow([x-sign*.088,y+2.655,z],1.17,.329,.111,.029)
  k.glow([x-sign*.172,y+.084,z],-2.118,.278,.143,.064)
 }
}
