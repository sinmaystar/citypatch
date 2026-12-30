import {closest,key,index} from '../../../src/engine/survey/data.js'
import {onApproach} from '../metro/layout.js'
import {freeOfWalls} from '../streets/verge.js'
import {balustrades} from './ribbon.js'
import {railColumns} from '../railway/columns.js'
import names from '../overhead/lines.json' with {type:'json'}
import {depth} from '../railway/pairs.js'

const {abs,ceil,floor,max,min,hypot,atan2}=Math
const radius=.71

function under(data,rails,deck,x,z,bottom,top){
  const bucket=key(floor(x/64),floor(z/64))
  for(const f of rails.get(bucket)??[]){
    if(f===deck)continue
    const hit=closest(f,x,z,(max(f.h/2,f.rapid===0?1.45:2.01)+radius+.27)**2)
    if(!hit)continue
    const y=data.roadY(f,hit.x,hit.z)
    if(y>bottom-.18&&y<top-.63)return true
  }
  for(const f of data.lines.get(bucket)??[]){
    if(f===deck||f.arc)continue
    if(!closest(f,x,z,(f.h*.5+radius+1.41)**2))continue
    const y=data.roadY(f,x,z)
    if(y>=bottom-.18&&y<top-.63)return true
  }
  return false
}

function support(data,rails,tiles,f,x,z,dx,dz,twin){
  if(data.chanba?.suspended?.(f,x,z))return false
  if(data.stations?.overTracks(x,z))return false
  const foot=f.type===20
  const surface=data.roadY(f,x,z)
  if(twin){
    const k=twin*.5/hypot(dx,dz)
    x-=dz*k
    z+=dx*k
  }
  const y=data.land(x,z),h=surface-y
  if(h<2.64||h>48||abs(x+61)<71&&z>820&&z<1056)return false
  if(onApproach(x,z,radius)||under(data,rails,f,x,z,y,y+h)||!freeOfWalls(data,x,z,1.65))return false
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
  const beam=depth(f,x,z)
  data.obstacle(pts,y,h-beam+.15)
  posts.push({x,y,z,h,r,yaw:atan2(dx,-dz),w:f.h,foot,beam,twin:abs(twin),rapid:f.rapid})
  return true
}

export function supports(data,rails){
  const tiles=new Map(),walks=[],tracks=[]
  for(const f of data.ways){
    if(f.rapid!=null)tracks.push(f)
    if(!f.profile||f.type>22||f.crossingHeight)continue
    const foot=f.type===20
    if(foot)walks.push(f)
    if(f.profile.ramp||f.type===22)index(data.bridges,f,f.h*.5+.4)
    if(f.flags&16||f.bore||f.rapid!=null&&f.name===names[f.rapid])continue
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
          if(support(data,rails,tiles,f,x+dx*t,z+dz*t,dx,dz,f.twin?.[i/2]??0))break
        }
      }
      offset+=len
    }
  }
  for(const f of walks)balustrades(data,f)
  railColumns(data,tiles,rails,tracks)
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
    const low=data.roadY(f,x,z)+.008-depth(f,x,z)
    if(low>y+1.47)limit=min(limit,low)
  }
  if(limit<Infinity)return max(y,limit)
}
