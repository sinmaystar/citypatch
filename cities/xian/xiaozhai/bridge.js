import {contains,key} from '../../../src/engine/survey/data.js'
import {corner} from './corners.js'
import {turning} from './returns.js'

const {max,min,hypot}=Math
const west=-129.125,east=-45.625,north=4033.875,south=4088.75
const floorPt=([x,z])=>[x,z]

// Use the man_made=bridge outlines for the physical spans. Keep the
// individual OSM ways addressable for the atlas and height lookups.
function claim(data,ways,deck,corners){
  const keep=f=>!ways.has(f)
  const flat=()=>deck
  for(const f of ways){
    f.crossingHeight=flat
    if(f.bottom-f.top>25||f.right-f.left>25||f.left>east)continue
    const c=corners.find(q=>Math.abs(q.x-f.x)<21&&Math.abs(q.z-f.z)<21)
    if(!c)continue
    if(f.flags&16)f.crossingHeight=c.lookup[f.flags&1?0:1]
    else if(f.pts.length===4&&f.right-f.left>0&&f.bottom-f.top>0)f.crossingHeight=()=>c.mid
  }
  for(const map of [data.lines,data.bridges])for(let j=62;j<=64;j++)for(let i=-3;i<=-1;i++){
    const id=key(i,j),list=map.get(id)
    if(list?.some(f=>ways.has(f)))map.set(id,list.filter(keep))
  }
  for(const j of [15,16]){
    const tile=data.blocks.get(key(-1,j))
    if(tile)tile.ways=tile.ways.filter(keep)
  }
}

export function footbridge(data){
  const ways=new Set(data.tile(-88,4060).ways.filter(f=>f.type===20&&(f.flags&17)&&
    f.left>=-131&&f.right<=-25&&f.top>=4030&&f.bottom<=4090))
  const spur=[...ways].find(f=>f.right===-25.5&&f.top===4031)
  if(!spur)throw Error('Missing Xiaozhai elevated connection to SAGA')
  const y=data.roadY(spur,-25.5,4031)
  const corners=[corner(data,west,north,1,1,y),corner(data,east,north,-1,1,y),
    corner(data,west,south,1,-1,y),corner(data,east,south,-1,-1,y)]
  claim(data,ways,y,corners)
  const slabs=[],flights=[],rails=[]
  function platform(pts,top,depth){
    const f=data.obstacle(pts,top-depth-.05,depth+.05,.05)
    f.platform=true
    return f
  }
  function panel(quad){
    const f=platform(quad.flat(),y,.465)
    slabs.push({quad,f})
  }
  function step(quad,lookup){
    const f=platform(quad.flatMap(floorPt),min(quad[0][2],quad[1][2]),.293)
    f.roofY=lookup
    flights.push(quad)
  }
  function rail(p,q){
    const [x,z,a=y]=p,[u,v,b=y]=q
    const width=.058/hypot(x-u,z-v)
    const dx=(v-z)*width,dz=(x-u)*width
    const low=min(a,b)-.048
    const f=data.obstacle([x-dx,z-dz,u-dx,v-dz,u+dx,v+dz,x+dx,z+dz],
      low-.04,max(a,b)+1.194-low,.04)
    f.platform=true
    rails.push([[x,z,a],[u,v,b]])
  }
  function span(x,z,u,v){
    panel([[x,z],[u,z],[u,v],[x,v]])
  }
  for(const c of corners)c.steps({panel,step,rail})
  span(-117.5,4027.75,-57.25,north)
  span(-120.625,south,-54.25,4094.75)
  for(const x of [-135.25,east])span(x,4042.75,x+6.125,4080.125)
  panel([[-39.5,4042.75],[-26.875,4029.5],[-23.875,4032.375],[-39.5,4048.875]])
  rail([-39.5,4042.75],[-26.875,4029.5])
  rail([-39.5,4048.875],[-23.875,4032.375])
  rail([-39.5,4048.875],[-39.5,4080.125])
  rail([-135.25,4042.75],[-135.25,4080.125])
  for(const [x,dir] of [[west,-1],[east,1]]){
    for(const z of [4042.75,4080.125])rail([x,z],[x+dir*6.125,z])
    rail([x,4048.875],[x,4072])
  }
  for(const [l,r,z,edge,cut] of [[-117.5,-57.25,north,4027.75,17.81],[-120.625,-54.25,south,4094.75,16.625]]){
    rail([l,edge],[r,edge])
    for(const x of [l,r])rail([x,edge],[x,z])
    rail([west+cut,z],[east-cut,z])
  }
  function surface(x,z,upTo,ground){
    if(x< -135.25||x> -23.875||z<4027.75||z>4094.75)return ground
    if(y<=upTo)for(const {f} of slabs){
      if(x>=f.left&&x<=f.right&&z>=f.top&&z<=f.bottom&&contains(f,x,z))return max(ground,y)
    }
    if(turning(x,z)){
      const road=data.land(x,z)+.081
      if(road<=upTo)ground=max(ground,road)
    }
    for(const c of corners)ground=c.surface(x,z,upTo,ground)
    return ground
  }
  return {y,corners,slabs,flights,rails,surface}
}
