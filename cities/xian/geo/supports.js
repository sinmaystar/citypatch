import {closest,key,index} from '../../../src/engine/survey/data.js'
import {onApproach} from '../metro/layout.js'
import {freeOfWalls} from '../streets/verge.js'
import {balustrades} from './ribbon.js'

const {abs,ceil,floor,max,min,hypot,atan2}=Math
const radius=.71

function under(data,deck,x,z,bottom,top){
  const bucket=key(floor(x/64),floor(z/64))
  for(const f of data.lines.get(bucket)??[]){
    if(f===deck||f.arc)continue
    if(!closest(f,x,z,(f.h*.5+radius+1.41)**2))continue
    const y=data.roadY(f,x,z)
    if(y>=bottom-.18&&y<top-.63)return true
  }
  return false
}

function support(data,tiles,f,x,z,dx,dz){
  if(data.chanba?.suspended?.(f,x,z))return false
  if(data.stations?.overTracks(x,z))return false
  const foot=f.type===20
  const y=data.land(x,z),h=data.roadY(f,x,z)-y
  if(h<2.64||h>48||abs(x+61)<71&&z>820&&z<1056)return false
  if(onApproach(x,z,radius)||under(data,f,x,z,y,y+h)||!freeOfWalls(data,x,z,1.65))return false
  const id=key(floor(x/256),floor(z/256))
  if(!tiles.has(id))tiles.set(id,[])
  const posts=tiles.get(id)
  const r=foot?.375:.705
  if(posts.some(p=>(p.x-x)**2+(p.z-z)**2<5.36**2))return false
  const pts=[]
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    pts.push(x+r*Math.cos(a),z+r*Math.sin(a))
  }
  data.obstacle(pts,y,h-.48)
  posts.push({x,y,z,h,r,yaw:atan2(dx,-dz),w:f.h,foot})
  return true
}

export function supports(data){
  const tiles=new Map()
  for(const f of data.ways){
    if(!f.profile||f.type>22)continue
    const foot=f.type===20
    if(f.profile.ramp||f.type===22)index(data.bridges,f,f.h*.5+.4)
    if(f.flags&16||f.bore)continue
    const spacing=foot?17.55:f.type===22?25:27.5
    const p=f.pts
    let offset=0
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,len=hypot(dx,dz)
      if(len<.02)continue
      const n=ceil(offset/spacing-.5)
      for(let d=(n+.5)*spacing-offset;d<len;d+=spacing){
        for(const shift of [0,-2.82,2.82,-6.08,6.08,-8.13,8.13]){
          const t=(d+shift)/len
          if(t<0||t>1)continue
          if(support(data,tiles,f,x+dx*t,z+dz*t,dx,dz))break
        }
      }
      offset+=len
    }
  }
  for(const f of data.ways)if(f.type===20&&f.profile)balustrades(data,f)
  return tiles
}

// Clearance uses the same height as the upper walking/driving surface.
// At the edge of a ramp, leave a traveller on top rather than underneath it.
export function underside(data,x,z,y){
  const decks=data.bridges.get(key(floor(x/64),floor(z/64)))
  if(!decks)return
  let limit=Infinity
  for(const f of decks){
    if(!closest(f,x,z,(f.h*.5)**2))continue
    const low=data.roadY(f,x,z)-.622
    if(low>y+1.47)limit=min(limit,low)
  }
  if(limit<Infinity)return max(y,limit)
}
