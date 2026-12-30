import {shijiaWall} from './shijia.js'
import {clad,solid} from './cladding.js'
import {BAY} from './atlas.js'
import {LAMP,PAINT} from './glass.js'
import {point} from './mesh.js'
import {fitHomes} from './fittings.js'
import {seed} from './layout.js'
import {frontage,plainWalkup} from './bays.js'

const {min,max,floor}=Math
const frames=[0xb4aea0,0x746e64,0xa99d8d,0x797973,0xccbdac,0x858884,0x9c948c,0xb4aca2]
const masonry=[0x958879,0x8a7873,0xb7a48f,0x857269,0x999d9c,0xa89e92,0xab8e7e,0x8c8984]
// Stairwell, podium and balcony finishes follow the estate wall colour.
const estates=[
  [0x777672,0x675d57,0xd3cbbf],
  [0x94776a,0x875448,0xf2e7d8],
  [0x786c63,0x736057,0xb0a69b],
  [0x666a6c,0x845046,0xc3c3bb],
  [0x887b6c,0x74594d,0x9b8e7e],
  [0xb49a7b,0x96755f,0xe0ded0],
  [0x60696a,0x595d5e,0x8f9799],
  [0x736656,0x6b564a,0xd4c5b4]
]
const lids=[0x96a8a4,0xa8aaa5,0x924e46,0x55767b,0x96968c,0x637576]
const pick=(a,r)=>a[floor(a.length*r)]

// A projection is closed on all visible sides, including its soffit.
function stack(shell,edge,l,r,y,h,d,kind,col,phase,from,count,side){
  shell.panel(edge,l,r,y,h,d,kind,col,phase+1,count,phase,from)
  if(!d)return
  const a=point(edge,l,y,0),b=point(edge,r,y,0)
  const c=point(edge,l,h,0),e=point(edge,r,h,0)
  const p=point(edge,l,y,d),q=point(edge,r,y,d)
  const u=point(edge,l,h,d),v=point(edge,r,h,d)
  if(phase<512&&(kind===BAY.loggia||kind===BAY.enclosed&&d>.94)){
    // Half-float UVs can address a quarter bay below 512. The indices
    // must match the front so the same room lights up on both faces.
    const left={x:a[0],z:a[2],c:-edge.s,s:edge.c}
    const right={x:b[0],z:b[2],c:edge.s,s:-edge.c}
    shell.panel(left,0,d,y,h,0,kind,col,phase,count,phase+.25,from)
    shell.panel(right,-d,0,y,h,0,kind,col,phase+.75,count,phase+1,from)
  }else{
    shell.face(a,p,u,c,BAY.plaster,side,1,count-from)
    shell.face(q,b,e,v,BAY.plaster,side,1,count-from)
  }
  shell.face(a,b,q,p,PAINT,0x827d75)
  shell.face(u,v,e,c,PAINT,0xadaba4)
}

function entry(shell,edge,detail,levels,u,span,col,tower,unit,gate){
  const {base,first}=levels
  const top=min(first-.27,base+(tower?3.05:2.83))
  const w=min(span-.075,tower?1.6:1.28)
  const l=u-w,r=u+w
  const q=seed(edge.x+u,edge.z)
  const jamb=tower?0x625750:0x777674
  const canopy=tower?.97:.73
  shell.panel(edge,l,r,base,top,.044,gate?BAY.steelDoor:BAY.entry,col,unit+1,1,unit)
  shell.panel(edge,l,r,top,first,.035,BAY.stone,jamb)
  if(!detail.close)return
  const a=u-span+.015,b=u+span-.015
  shell.band(edge,a,b,top-.032,top+.156,0,canopy,tower?jamb:pick(lids,q),true)
  shell.panel(edge,l+.36,r-.36,top+.018,top+.064,canopy+.009,LAMP,0xffdfab)
  const [x,,z]=point(edge,u,0,.81)
  detail.emitters.push({x,z,y:base,r:tower?5.68:4.53,k:2,gain:tower?.48:.28})
}

export function residential(shell,edge,m,levels,detail,front,col,phase){
  const {w}=edge
  const {bottom,base,first,top,count}=levels
  const {n,pitch,tower,lane,end,sunny,doors}=frontage(m,edge)
  const brick=m.style==='brick',q=m.group
  const estate=tower&&pick(estates,q)
  const trim=tower?estate[0]:pick(frames,q),baseColor=tower?estate[1]:pick(masonry,q)
  const roomColor=tower?estate[2]:brick?0xe8e4d9:q>.74?0xded9ce:col
  const plain=brick?solid(m):BAY.plaster
  const service=!sunny&&!brick&&!tower&&m.r<.36
  const blank=w<2.14||end&&(w<4.6||!tower&&w<8.7||!tower&&m.r<.35)
  const wall=blank?plain:end||service?BAY.utility:brick?BAY.barred:tower?BAY.apartment:BAY.lane
  const h=first-base
  const podium=tower&&count>2?(q>.76&&count>21?3:2):1
  const flat=detail.level<=0
  const continuous=flat||podium>1&&!doors.length&&!front
  const step=(top-first)/max(1,count-1)
  // Distant walk-ups omit the entry panels. Extend the upper strips
  // down to the footing, keeping their first window at the same height.
  const fullHeight=flat&&podium===1
  const start=fullHeight?bottom:first+(podium-1)*step
  const from=fullHeight?1-(first-bottom)/step:podium
  if(front){
    shell.panel(edge,0,w,bottom,first,0,BAY.stone,0x534e49,n,1,0,-1)
  }else if(!continuous){
    const lower=tower?BAY.utility:wall
    const ground=(l,r,door)=>{
      if(l===r)return
      const kind=door||blank?plain:lower
      shell.panel(edge,pitch*l,pitch*r,bottom,first,0,clad(m,kind),tower?baseColor:col,
        phase+r,1,phase+l,(bottom-base)/h)
    }
    let prev=0
    for(let j=0;j<doors.length;j++){
      const i=doors[j]
      ground(prev,i,false)
      ground(i,i+1,true)
      entry(shell,edge,detail,levels,(i+.5)*pitch,pitch*.5,tower?0xd4c9b8:0xe8e5d9,tower,j,lane&&m.r<.64)
      prev=i+1
    }
    ground(prev,n,false)
  }
  if(podium>1){
    const kind=blank?plain:front?BAY.ribbon:doors.length?BAY.apartment:BAY.utility
    shell.panel(edge,0,w,continuous?bottom:first,start,0,clad(m,kind),baseColor,
      phase+n,podium,phase,continuous?(bottom-base)*podium/(start-base):1)
  }
  const parapet=m.plant||!m.shijia&&!levels.measured&&!m.rise&&count>2
  const rim=parapet?top+(tower?.238:.176):top
  const upper=end?(tower&&n>=5&&m.r>.38?BAY.utility:plain):wall
  const shijia=m.shijia&&edge.end===m.shijia.front.end
  let stacks
  if(detail.close&&w>3.16){
    stacks=[]
    detail.local(edge.x+edge.c*w*.5,base,edge.z+edge.s*w*.5,fitHomes,
      {data:detail.data,edge,levels,tower,n,pitch,doors,podium,trim,front:!!front,phase,wall,shijia,stacks,
        compact:detail.compact,sunny,blank,lane,upper,rim})
  }
  if(count<=1)return
  if(shijia)return shijiaWall(shell,m.shijia,levels,detail,start,podium,phase,stack)
  const broad=n>2&&w>8.3
  const spine=end&&w>6.7&&(tower||m.r>.52)
  const cadence=tower?q>.42?3:4:lane?4:m.r>.29?3:4
  const face=tower?BAY.loggia:BAY.enclosed
  const project=sunny&&!end&&!plainWalkup(m)&&(broad||tower&&w>3.22&&m.r<.66)
  const depth=tower?.73+q*.35:lane?.56+m.r*.19:.75+m.r*.33
  let prev=0
  function fill(r){
    if(prev===r)return
    shell.panel(edge,pitch*prev,pitch*r,start,top,0,clad(m,upper),col,phase+r,count,phase+prev,from)
  }
  for(let i=0;i<n;i++){
    const stair=doors.includes(i)||spine&&i===floor((n-1)*.5)
    const bay=project&&(n<=2?i===0:i%cadence===1)
    const serviceBay=!stair&&tower&&!sunny&&!end&&n>=4&&(i===1||n>6&&i===n-2)
    if(!stair&&!bay&&!serviceBay)continue
    fill(i)
    const d=stair?tower?.425:.231:serviceBay?.46:depth
    const kind=stair?BAY.stairs:serviceBay?BAY.utility:face
    if(stacks)stacks[i]={d,kind}
    stack(shell,edge,i*pitch,(i+1)*pitch,start,top,flat?0:d,kind,
      stair||serviceBay?trim:roomColor,phase+i,from,count,serviceBay?baseColor:trim)
    prev=i+1
  }
  fill(n)
  if(detail.close&&w>6){
    shell.panel(edge,0,w,top-(tower?.48:.21),rim,.044,PAINT,trim)
    if(parapet){
      const a=point(edge,0,rim,.044),b=point(edge,w,rim,.044)
      const c=point(edge,w,rim,-.24),d=point(edge,0,rim,-.24)
      shell.face(a,b,c,d,PAINT,0xbfbab0)
      shell.face(point(edge,w,top,-.24),point(edge,0,top,-.24),d,c,PAINT,0x787972)
    }
    if(!front)shell.panel(edge,0,w,base-.51,base+.31,.024,BAY.stone,baseColor,n,.47)
  }
}
