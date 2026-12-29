import {clearOfRoads,freeOfWalls} from '../streets/verge.js'
import {plant} from './parks.js'
import {banks} from './earth.js'

const {abs,cos,sin,min,sqrt,ceil,floor}=Math

function occupancy(park){
  const routes=[]
  for(const sites of park.tiles.values())for(const item of sites){
    if(item.x<6200||item.x>7900||item.z< -14000||item.z> -12000)continue
    if(item.kind==='disc'&&item.finish!=='lawn'){
      routes.push({x:item.x,z:item.z,r:item.r})
    }else if(item.kind==='trail'&&item.finish!=='lawn'){
      for(const {x,z} of item.points)routes.push({x,z,r:item.width/2})
    }else if(item.kind==='practice'){
      routes.push({x:item.x,z:item.z,r:34.3})
    }
  }
  const stems=park.trees.filter(v=>v.x>6200&&v.x<7900&&v.z< -12000&&v.z> -14000&&v.h>2)
  return (x,z,soft)=>{
    const gap=soft?.45:2.04
    if(park.data.shore.signed(x,z)<4||!freeOfWalls(park.data,x,z,gap)||!clearOfRoads(park.data,x,z,gap))return false
    for(const p of routes){
      const r=p.r+gap+.67
      if(abs(p.x-x)>r||abs(p.z-z)>r)continue
      if((p.x-x)**2+(p.z-z)**2<r*r)return false
    }
    if(soft)return true
    for(const p of stems)if((p.x-x)**2+(p.z-z)**2<22)return false
    stems.push({x,z})
    return true
  }
}

const canopy=['plane','pine','ginkgo','scholar','poplar']
export function groves(park){
  const available=occupancy(park)
  for(const bank of banks){
    const {x,z,w,d,c,s}=bank,n=ceil(w*d*.062)
    for(let i=0;i<n;i++){
      const a=i*2.399+x+z,r=sqrt((i+1)/n)
      const u=w*cos(a)*r,v=d*sin(a)*r
      const px=x+c*u-s*v,pz=z+s*u+c*v
      const shrub=i%3===0
      if(!available(px,pz,shrub))continue
      const kind=shrub?'shrub':canopy[(i+floor(x))%canopy.length]
      const h=shrub?1.23+.39*sin(v):8.68+1.84*cos(4*a)+.72*sin(2*v)
      plant(park,px,pz,kind,h)
      if(shrub){
        const q=px+.88*cos(a),b=pz+.88*sin(a)
        if(available(q,b,true))plant(park,q,b,'shrub',min(1.29,h*.83))
      }
    }
  }
}
