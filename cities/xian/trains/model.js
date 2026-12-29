import {Fabric} from '../stations/mesh.js'
import {WINDOW,GLASS,VENT,BOARD,ENAMEL,STRIP,print} from './paint.js'
import {lengthOfCab,shell} from './body.js'
import {roof,underframe} from './running.js'

const {floor,atan2,atan,PI}=Math
const ink=0x162027,silver=0xccd0d6,yellow=0xffd859,white=0xfdfcf0

function vestibule(m,car,side,x,sign){
  const z=car.width*.5*side
  const face=(dx,w,lo,hi,off,rgb,kind=0)=>m.facing(x+dx,z+side*off,w,lo,hi,side,rgb,kind)
  face(0,1.091,1.14,3.284,.006,ink)
  face(0,1.05,1.164,3.259,.011,car.express?silver:0x8ab952,ENAMEL)
  face(0,.795,1.899,3.084,.015,ink,WINDOW)
  face(0,1.021,1.859,1.94,.016,car.express?0xb92434:yellow,ENAMEL)
  face(0,1.063,1.196,1.228,.022,yellow)
  face(-.441*sign,.078,1.668,1.969,.025,ink)
  face(-.441*sign,.062,1.753,1.818,.026,0xacd5a8,STRIP)
  m.slab(x,z,1.192,.092,1.101,1.148,silver)
  face(sign*.781,.227,1.783,1.846,.02,0x569350,STRIP)
  print(m,x,z+.032*side,.735,1.405,.133,side,ink,'mind')
  if(car.power)return
  const a=x+sign*1.093
  face(sign*1.093,.945,2.711,3.065,.011,ink)
  print(m,a,z+.018*side,.81,2.772,.226,side,white,car.number)
  print(m,a,z+.017*side,1.069,1.502,.154,side,car.express?0x4e5961:ink,
    car.express&&(car.number===1||car.number===8)?'first':'second')
}

function sidewall(m,car,s){
  const w=car.width*.5,r=car.length*.5,z=w*s
  const from=-r+1.74,to=r-(car.end?lengthOfCab(car):1.74)
  if(car.power){
    const end=to-1.13
    vestibule(m,car,s,end,-1)
    for(let i=0;i<4;i++){
      const x=from+1.28+i*2.59
      m.facing(x,z+.012*s,2.096,2.105,3.046,s,ink)
      m.facing(x,z+.017*s,1.996,2.183,2.967,s,0x667171,VENT)
      m.facing(x,z+.009*s,1.94,1.283,1.456,s,0x547351,VENT)
    }
    return
  }
  vestibule(m,car,s,from,1)
  if(!car.end)vestibule(m,car,s,to,-1)
  const a=from+1.834,b=to-(car.end?1.561:1.834)
  const count=floor((b-a)/1.573)
  const span=(b-a)/count
  for(let i=0;i<count;i++){
    const x=a+(i+.5)*span
    m.facing(x,z+.009*s,span-.218,2.032,2.945,s,0x24292e)
    m.facing(x,z+.012*s,span-.28,2.057,2.915,s,0x334555,WINDOW)
    if(i===0||i===count-1)m.facing(x,z+.019*s,.144,2.062,2.087,s,0xc9432e)
  }
  if(car.end){
    m.facing(to-.757,z+.014*s,1.153,2.209,3.003,s,ink,GLASS)
    m.facing(to-1.488,z+.014*s,.04,.981,3.187,s,ink)
  }
  const x=(a+b)*.5
  m.facing(x,z+.012*s,2.319,1.376,1.767,s,ink)
  print(m,x,z+.019*s,2.208,1.396,.331,s,0xffb84a,car.express?'north':'old',BOARD)
  for(const dx of [-.22,.22])m.facing(x+dx,z+.012*s,.42,.832,.968,s,0xbfc2bc,VENT)
}

export function coach(root,paint,car){
  const m=new Fabric({x:0,y:0,z:0,c:1,s:0},2)
  shell(m,car)
  for(const s of [-1,1])sidewall(m,car,s)
  underframe(m,car)
  roof(m,car)
  m.put(root,paint,1)
  const mesh=root.children.at(-1)
  mesh.name=car.express?'Xi’an North express':'Xi’an intercity train'
  return mesh
}

export function pose(mesh,car){
  const reverse=car.end===-1
  mesh.position.set(car.x,car.y,car.z)
  mesh.rotation.set(0,-atan2(car.s,car.c)+(reverse?PI:0),atan(car.slope)*(reverse?-1:1),'YXZ')
}
