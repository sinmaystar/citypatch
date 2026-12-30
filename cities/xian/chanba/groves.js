import {key} from '../../../src/engine/survey/data.js'
import {clearOfRoads,freeOfWalls} from '../streets/verge.js'
import {plant} from './parks.js'
import {banks} from './earth.js'

const {cos,sin,min,sqrt,ceil,floor}=Math

function occupancy(park){
  // The park has two thousand samples along the paths. Index their
  // greatest clearance once, then apply the exact radius to each tree.
  const grid=new Map()
  function add(x,z,r,tree=false){
    const pad=tree?4.7:r+2.71
    const item={x,z,r,tree}
    for(let j=floor((z-pad)/16);j<=floor((z+pad)/16);j++){
      for(let i=floor((x-pad)/16);i<=floor((x+pad)/16);i++){
        const k=key(i,j)
        if(!grid.has(k))grid.set(k,[])
        grid.get(k).push(item)
      }
    }
  }
  for(const sites of park.tiles.values())for(const item of sites){
    if(item.x<6200||item.x>7900||item.z< -14000||item.z> -12000)continue
    if(item.kind==='disc'&&item.finish!=='lawn'){
      add(item.x,item.z,item.r)
    }else if(item.kind==='trail'&&item.finish!=='lawn'){
      for(const {x,z} of item.points)add(x,z,item.width/2)
    }else if(item.kind==='practice'){
      add(item.x,item.z,34.3)
    }
  }
  for(const t of park.trees){
    if(t.x>6200&&t.x<7900&&t.z< -12000&&t.z> -14000&&t.h>2)add(t.x,t.z,0,true)
  }
  return (x,z,soft)=>{
    const gap=soft?.45:2.04
    for(const p of grid.get(key(floor(x/16),floor(z/16)))??[]){
      if(soft&&p.tree)continue
      const limit=p.tree?22:(p.r+gap+.67)**2
      if((p.x-x)**2+(p.z-z)**2<limit)return false
    }
    if(park.data.shore.signed(x,z)<4||!freeOfWalls(park.data,x,z,gap)||!clearOfRoads(park.data,x,z,gap))return false
    if(!soft)add(x,z,0,true)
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
