import field from '../geo/airside.json' with {type:'json'}
import {transport} from './transfer.js'
import {frame,nearby} from './layout.js'

const {sin,cos,PI,hypot,abs,max}=Math
export const floor=478.145
const originals=[
  [-17008,-20183.125],[-17096.25,-19437.25],[-17085.25,-19425],[-17107,-19356]
]
export function claimsAirport(f){
  return nearby(f.x,f.z)&&originals.some(([x,z])=>x===f.pts[0]&&z===f.pts[1])
}
export const point=(u,v)=>frame.point(u,v)
export function rectangle(l,t,r,b){return [[l,t],[r,t],[r,b],[l,b]]}

function slab(data,ring,y,h){
  return data.obstacle(ring.flatMap(([u,v])=>point(u,v)),floor,h,y)
}
function block(data,u,v,w,d,y,h){
  return slab(data,rectangle(u-w/2,v-d/2,u+w/2,v+d/2),y,h)
}

export function canopy(hall,u,v){
  const {l,r,t,b,id}=hall
  const x=(u-l)/(r-l),s=(v-t)/(b-t)
  const vault=sin(PI*x)
  if(id===3)return 22.4+8.72*vault+1.58*cos(6*PI*s)
  const centre=sin(PI*s)**2
  return 27.76+12.61*vault+3.11*centre+1.75*cos(8*PI*s)-2.97*sin(2.91*PI*x)*centre
}

// Curbside ground floor. Keep the intervening roads between the
// concourses open, including below the T3 passenger links.
function concourse(data,airport,id,box){
  const [l,t,r,b]=box,big=id===5
  const back=r-(big?112:59)
  const width=r-back
  const doors=big?[1376,1493,1568,1643,1771]:[1513,1543,1667,1730,1771]
  const hall={l,t,r,b,back,id,width,doors,columns:[],islands:[],seats:[],walls:[]}
  const top=slab(data,rectangle(l,t,r,b),19,47)
  top.roofY=(x,z)=>floor+canopy(hall,frame.along(x,z),frame.across(x,z))
  slab(data,rectangle(l,t,back,b),0,19)
  for(const v of [t,b])block(data,(back+r)*.5,v,width,.63,0,23)
  const span=big?7.35:5.65
  let start=t
  for(const v of [...doors,b+span]){
    const end=v-span
    hall.walls.push([start,end])
    block(data,r,(start+end)/2,.52,end-start,0,24.1)
    if(end<b-1)block(data,r,v,.59,2*span,5.57,27)
    start=end+2*span
  }
  function obstacle(parts,x,z,w,d,h){
    block(data,x,z,w,d,0,h)
    parts.push({x,z,w,d,h})
  }
  hall.bollards=[]
  hall.kerb=big?4.22:5.68
  for(const v of doors){
    for(let j=-5;j<=5;j++){
      if(!j)continue
      obstacle(hall.bollards,r+hall.kerb-.59,v+j*1.76,.214,.214,.74)
    }
    block(data,r+2.64,v,8.3,2*span+4.37,4.24,5.69)
    for(const s of [-1,1])block(data,r,v+s*(span+.31),3.88,.133,0,5.56)
  }
  const bands=big?16:12
  for(let j=0;j<=bands;j++){
    const v=t+(b-t)*j/bands
    for(const x of [back+width*.37,r-8.27]){
      if(doors.some(d=>abs(d-v)<7)&&x>r-15)continue
      obstacle(hall.columns,x,v,1.14,1.14,19)
    }
  }
  const desks=big?[1340,1412,1452,1532,1605,1685,1731,1801]:[1484,1576,1616,1696,1795]
  for(const v of desks){
    const d=big?13.12:9.42,w=big?38.4:22.15,x=back+6+w*.5
    obstacle(hall.islands,x,v,w,d,2.75)
    for(const s of [-1,1]){
      const offset=big?28:19
      obstacle(hall.seats,r-offset,v+s*(big?5.7:4.82),big?8.46:6.18,1.76,1.21)
    }
  }
  for(const offset of [13.27,width*.47]){
    airport.paths.push({from:point(r-offset,t+4),to:point(r-offset,b-4),
      open:0,close:24,y:floor,indoor:true,spacing:9.77,kind:'centre',seed:32+id})
  }
  for(const z of doors){
    for(const s of [-1,1])airport.paths.push({from:point(r-1.01,z+s*1.93),to:point(back+1.13,z+s*1.93),
      open:0,close:24,y:floor,indoor:true,spacing:6.89,kind:'centre',seed:47+id})
  }
  return hall
}

function docks(data,add){
  const placed=[]
  for(const [i,[name,u,v,a,b,room]] of field.stands.entries()){
    if(placed.some(s=>hypot(s.u-u,s.v-v)<14&&s.a*a+s.b*b>.56))continue
    const jet=room&&i%4!==2&&i%5>1
    const uv=(x,z)=>[u+a*x-b*z,v+b*x+a*z]
    const at=(x,z)=>point(...uv(x,z))
    const stop=jet?30:17
    const dock={name,u,v,a,b,jet,stop,at,uv,i}
    placed.push(dock)
    add(...uv(24,0),'docks',dock)
    function box(x,z,w,d,low,top){
      const ring=rectangle(x-w/2,z-d/2,x+w/2,z+d/2).map(p=>uv(...p))
      slab(data,ring,low,top)
    }
    box(9,5.59,.54,.54,0,20.64)
    box(stop/2-.17,0,stop+.34,3.048,4.79,7.95)
    box(stop,0,1.95,3.56,4.66,8.17)
    box(stop-2.05,0,1.19,1.19,0,4.86)
    if(!jet){
      box(stop+2.09,0,4.18,2.74,4.83,7.67)
      continue
    }
    slab(data,[[30,-1.71],[39.81,1.176],[39.1,4.591],[30,1.71]].map(p=>uv(...p)),3.92,7.35)
    box(53,0,34.82,3.97,2.06,6.05)
    box(70,0,4.8,1.71,4.85,11.46)
    for(const s of [-1,1]){
      box(54,s*2.51,3.51,1.64,0,2.64)
      box(50,s*5.92,4.63,2.24,.54,2.64)
      box(56,s*8.63,6.08,13.91,2.94,4.85)
    }
    box(39.8,0,.89,.88,0,2.82)
  }
  return placed
}

export function installAirport(data){
  const tiles=new Map(),halls=[],paths=[]
  function add(u,v,kind,item){
    const {id}=data.tile(...point(u,v))
    if(!tiles.has(id))tiles.set(id,{wings:[],halls:[],docks:[],walks:[],hubs:[],beds:[]})
    tiles.get(id)[kind].push(item)
  }
  function facade(ring,y,h,id){
    const u=ring.reduce((s,p)=>s+p[0],0)/ring.length
    const v=ring.reduce((s,p)=>s+p[1],0)/ring.length
    slab(data,ring,y,h)
    add(u,v,'wings',{ring,y,h,id})
  }
  function test(x,z){
    if(!nearby(x,z))return
    const u=frame.along(x,z),v=frame.across(x,z)
    return halls.find(h=>u>=h.back&&u<=h.r&&v>=h.t&&v<=h.b)
  }
  function surface(x,z,upTo,y){
    if(!nearby(x,z))return y
    if(data.zone(x,z)===13){
      const tarmac=data.land(x,z)+.065
      if(tarmac<=upTo)y=max(y,tarmac)
    }
    return floor<=upTo&&y<floor&&test(x,z)?floor:y
  }
  function indoors({x,y,z}){
    return y>floor-.35&&y<floor+21&&!!test(x,z)
  }
  function reserve(x,z,r=0){
    if(!nearby(x,z))return false
    const u=frame.along(x,z),v=frame.across(x,z)
    return u>570-r&&u<4140+r&&v>800-r&&v<2310+r&&
      (u>=3040-r||v<1320+r||v>1840-r||halls.some(h=>u>=h.l-r&&u<=h.r+r+3))
  }
  const airport={tiles,halls,paths,surface,indoors,reserve,trees:[]}
  for(const [name,terminal] of Object.entries(field.terminals)){
    const id=Number(name)
    const {hall,wings,lower}=terminal
    for(const ring of wings)facade(ring,6.5,id===1?11.7:id===2?18.8:id===3?16.61:19.3,id)
    for(const ring of lower)facade(ring,0,6.5,id)
    if(!hall)continue
    const room=concourse(data,airport,id,hall)
    halls.push(room)
    add(room.r-28,(room.t+room.b)*.5,'halls',room)
  }
  transport(data,airport,add,block,floor)
  airport.docks=docks(data,add)
  return data.airport=airport
}
