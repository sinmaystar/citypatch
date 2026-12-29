import {BAY} from './atlas.js'
import {LAMP,PAINT} from './glass.js'
import {point} from './mesh.js'
import {fitHomes} from './fittings.js'
import {seed} from './layout.js'

const {abs,min,max,round,floor}=Math
const frames=[0xb4aea0,0x746e64,0xa99d8d,0x797973,0xccbdac,0x858884,0x9c948c,0xb4aca2]
const masonry=[0x958879,0x8a7873,0xb7a48f,0x857269,0x999d9c,0xa89e92,0xab8e7e,0x8c8984]
const lids=[0x96a8a4,0xa8aaa5,0x924e46,0x55767b,0x96968c,0x637576]
const pick=(a,r)=>a[floor(a.length*r)]

// A staircase faces the access lane. On the sunward long wall, living
// rooms and enclosed balconies take its place. The long eave may face
// either way in the source ring, so choose the sunny side in world space.
export function frontage(m,edge){
  const {c,s,w}=edge
  const tower=m.style==='tower',lane=m.style==='lane'
  const main=abs(c*m.c+s*m.s)>.71
  const end=!main&&m.length>m.width*1.53
  const sunny=abs(c)>.36?c>0:s>0
  const n=max(1,round(w/(tower?3.53:lane?3.22:3.38)))
  const pitch=w/n
  const access=!end&&w>=(lane?4.8:tower?11.6:8.6)&&(!sunny||lane&&m.height<10||m.r>.77&&w>18)
  const wings=access?min(5,max(1,round(w/(tower?31:20)))):0
  const doors=[]
  for(let j=0;j<wings;j++)doors.push(floor(n*(j+.5)/wings))
  return {n,pitch,tower,lane,end,sunny,doors}
}

// A projection is closed on all visible sides, including its soffit.
function stack(shell,edge,l,r,y,h,d,kind,col,phase,count,side){
  shell.panel(edge,l,r,y,h,d,kind,col,phase+1,count,phase,1)
  const a=point(edge,l,y,0),b=point(edge,r,y,0)
  const c=point(edge,l,h,0),e=point(edge,r,h,0)
  const p=point(edge,l,y,d),q=point(edge,r,y,d)
  const u=point(edge,l,h,d),v=point(edge,r,h,d)
  shell.face(a,p,u,c,BAY.plaster,side,1,count-1)
  shell.face(q,b,e,v,BAY.plaster,side,1,count-1)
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
  const trim=pick(frames,q),baseColor=pick(masonry,q)
  const plain=brick?BAY.brick:BAY.plaster
  const service=!sunny&&!brick&&m.r<.36
  const blank=w<2.14||end&&(w<4.6||!tower&&w<8.7||!tower&&m.r<.35)
  const wall=blank?plain:end||service?BAY.utility:brick?BAY.barred:tower?BAY.apartment:BAY.lane
  const h=first-base
  if(front){
    shell.panel(edge,0,w,bottom,first,0,BAY.stone,0x534e49,n,1,0,-1)
  }else{
    const lower=tower?BAY.utility:wall
    const ground=(l,r,door)=>{
      if(l===r)return
      const kind=door||blank?plain:lower
      shell.panel(edge,pitch*l,pitch*r,bottom,first,0,kind,tower?baseColor:col,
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
  let stacks
  if(detail.close&&w>3.16){
    stacks=[]
    detail.local(edge.x+edge.c*w*.5,base,edge.z+edge.s*w*.5,fitHomes,
      {edge,levels,tower,n,pitch,doors,front:!!front,wall,stacks,compact:detail.compact,sunny,blank,lane})
  }
  if(count<=1)return
  const broad=n>2&&w>8.3
  const spine=end&&w>6.7&&(tower||m.r>.52)
  const cadence=tower?q>.42?3:4:lane?4:m.r>.29?3:4
  const face=tower?BAY.loggia:BAY.enclosed
  const project=sunny&&!end&&(broad||tower&&w>3.22&&m.r<.66)
  const normal=end?plain:wall
  const roomColor=brick?0xe8e4d9:q>.74?0xded9ce:col
  const depth=tower?.73+q*.35:lane?.56+m.r*.19:.75+m.r*.33
  let prev=0
  function fill(r){
    if(prev===r)return
    shell.panel(edge,pitch*prev,pitch*r,first,top,0,normal,col,phase+r,count,phase+prev,1)
  }
  for(let i=0;i<n;i++){
    const stair=doors.includes(i)||spine&&i===floor((n-1)*.5)
    const bay=project&&(n<=2?i===0:i%cadence===1)
    const serviceBay=!stair&&tower&&!sunny&&!end&&n>=4&&(i===1||n>6&&i===n-2)
    if(!stair&&!bay&&!serviceBay)continue
    fill(i)
    const d=stair?tower?.425:.231:serviceBay?.46:depth
    const kind=stair?BAY.stairs:serviceBay?BAY.apartment:face
    if(stacks)stacks[i]={d,kind}
    stack(shell,edge,i*pitch,(i+1)*pitch,first,top,d,kind,
      stair||serviceBay?trim:roomColor,phase+i,count,serviceBay?baseColor:trim)
    prev=i+1
  }
  fill(n)
  if(detail.close&&w>6){
    shell.panel(edge,0,w,top-(tower?.48:.21),top,.044,PAINT,trim)
    if(!front)shell.panel(edge,0,w,base-.51,base+.31,.024,BAY.stone,baseColor,n,.47)
  }
}
