import {key} from '../../../src/engine/survey/data.js'
import {spotSeed} from '../../../src/engine/sampling.js'
import {approaches,walkways} from './crossings.js'
import {reserved,freeOfWalls,clearOfRoads,sections} from './verge.js'

const {floor,ceil,sin,cos,hypot,min,max,abs,atan2}=Math
const oldTown=(x,z)=>x> -2060&&x<2170&&z> -1850&&z<856
function occupied(data,x,z,r){
  if(data.plants.protectedSite(x,z)||reserved(data,x,z)||data.shore.signed(x,z)<1.25)return true
  if(!freeOfWalls(data,x,z,r+.55)||!clearOfRoads(data,x,z,r+.1))return true
  for(const tree of data.plants.trunks(x,z,r+1)){
    if((tree.x-x)**2+(tree.z-z)**2<(r+tree.radius+.76)**2)return true
  }
  return false
}

function equipment(data,tile){
  const lights=approaches(data,tile),stripes=walkways(data,tile,lights)
  const props=[],posts=[]
  const inside=(x,z)=>x>=tile.x&&z>=tile.z&&x<tile.x+256&&z<tile.z+256
  function place(p,minGap){
    const {x,z,radius}=p
    if(posts.some(q=>(x-q.x)**2+(z-q.z)**2<minGap**2))return false
    if(occupied(data,x,z,radius+.08))return false
    p.y=data.land(x,z)
    posts.push(p)
    props.push(p)
    return true
  }
  for(const a of lights){
    const {ux,uz,stop,half}=a
    for(const back of [stop+.45,stop+2.92,stop+5.8,stop+8,stop+11]){
      const x=a.x-ux*back-uz*(half+.94),z=a.z-uz*back+ux*(half+.94)
      const head={kind:'signal',x,z,yaw:a.yaw,height:6.86,radius:.182,a,back}
      if(place(head,2.75))break
    }
  }
  // The ends of the four diagonal medians carry tall lanterns.
  for(let i=0;i<4;i++)for(const offset of [-.128,.128]){
    const a=(i+.5)*Math.PI/2+offset
    const x=-61.494+66.45*cos(a),z=-.272+66.45*sin(a)
    if(!inside(x,z)||data.plants.protectedSite(x,z))continue
    if(!freeOfWalls(data,x,z,.86)||!clearOfRoads(data,x,z,.26))continue
    const p={kind:'lantern',x,z,y:data.land(x,z),height:8.1,radius:.135,yaw:a}
    props.push(p);posts.push(p)
  }
  sections(data,tile,18,(f,x,z,u,v,length,offset)=>{
    if(f.type>=19||f.h<4) return
    const civic=f.type===17&&oldTown(x,z)
    const highway=f.type===16
    const small=f.type===18
    const step=highway?43.35:civic?27.5:small?36.5:32.8
    const seed=spotSeed(f.pts[0]*8,f.pts[1]*8)
    const phase=2+(seed%1343)/91
    const start=ceil((offset-phase)/step)
    const w=f.h*.5
    for(let i=start,t=i*step+phase-offset;t<length;i++,t+=step){
      const side=f.flags&4?1:small&&i%2?-1:1
      const a=x+u*t,b=z+v*t
      const yaw=atan2(u*side,-v*side)
      const nearCore=oldTown(a,b)
      const code=data.zone(a,b)
      if((code>=7&&code<=9||data.grade(a,b)>700)&&small&&!nearCore)continue
      const height=highway?13.1:civic?8.9:small?6.87:10.68
      const kind=civic?'lantern':'lamp'
      const margin=small?.69:.94
      const d=(w+margin)*side
      const ax=a-v*d,az=b+u*d
      if(!inside(ax,az))continue
      const gap=small?11.2:15.3
      for(const shift of [0,1.85,-1.85,3.6]){
        const x=ax+u*shift,z=az+v*shift
        if(!inside(x,z)||t+shift<0||t+shift>length)continue
        const p={kind,x,z,height,yaw,radius:small?.092:.118,f,seed:spotSeed(ax,az)}
        if(place(p,gap))break
      }
    }
  })
  return {lights,stripes,props,posts}
}

// Physical posts remain in the same location whether their drawing tile is
// resident or not. Traffic approaches can put them in the neighbouring tile.
export function streetPlan(data){
  const tiles=new Map()
  function get(tile){
    const id=tile.id
    let row=tiles.get(id)
    if(row)tiles.delete(id)
    else{
      row=equipment(data,tile)
      if(tiles.size>=128)tiles.delete(tiles.keys().next().value)
    }
    tiles.set(id,row)
    return row
  }
  function posts(x,z,r,u=x,v=z){
    const hits=data.plants.trunks(x,z,r,u,v)
    const pad=r+42
    const l=floor((min(x,u)-pad)/256),t=floor((min(z,v)-pad)/256)
    const b=floor((max(z,v)+pad)/256),a=floor((max(x,u)+pad)/256)
    const dx=u-x,dz=v-z,len=hypot(dx,dz)
    for(let j=t;j<=b;j++)for(let i=l;i<=a;i++){
      if(len>96&&abs((i*256+128-x)*dz-(j*256+128-z)*dx)>len*(182+pad))continue
      const row=tiles.get(key(i,j))??get(data.tile(i*256,j*256))
      for(const p of row.posts){
        if(p.x<min(x,u)-r-.25||p.x>max(x,u)+r+.25||
          p.z<min(z,v)-r-.25||p.z>max(z,v)+r+.25)continue
        hits.push(p)
      }
    }
    return hits
  }
  return {get,posts}
}
