import {flowerbed,fountain} from './parterre.js'
import {catenary,support} from './yard.js'
import {Wires} from './contact.js'
import {Fabric} from './mesh.js'
import {garage,offices} from './parking.js'
import {finish} from './material.js'
import {platform,deck,ground,street} from './plan.js'
import {PAVING,FLOOR,PANEL,SOFFIT,ASPHALT} from './finishes.js'
import {annex} from './gallery.js'
import {terraceRail,upperPortal} from './terrace.js'
import {wayfinder,hanging} from './indexing.js'
import {flank} from './flanks.js'
import {helpBooth,ticketLanes} from './passengers.js'
import {ward,serviceDesk} from './tang.js'
import {historic,terminal,hipped,doors} from './facade.js'
import {shed,island,bearing,stairFrame,mast,gate,wire} from './platform.js'
import {ceiling,foyer,stairs,board,seats,pillar,stall,service,check,arch,baggage} from './trainhall.js'
import {planter,light,kiosk,rank,arcade,ellipse,guidance,bollard,balustrade,bench} from './plaza.js'

function floor(m,{x,z,w,d,lo,y,finish,skew}){
  const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2
  const at=(u,v,h)=>[u,h,v+skew*u]
  const tint=finish===FLOOR?0xb0aaa1:0xa7a097
  m.face(at(a,e,y),at(b,e,y),at(b,c,y),at(a,c,y),finish,tint)
  if(lo==null)return
  for(const v of [c,e])m.face(at(a,v,lo),at(b,v,lo),at(b,v,y),at(a,v,y),PANEL,0x737674)
  for(const u of [a,b])m.face(at(u,c,lo),at(u,e,lo),at(u,e,y),at(u,c,y),PANEL,0x82817a)
  if(lo>0)m.face(at(a,c,lo),at(b,c,lo),at(b,e,lo),at(a,e,lo),SOFFIT,0xabab9b)
}

function plaza(m,{x,z,w,d,lift,bank}){
  const old=m.site.id==='old'
  const granite=old&&z<0?0xbeaf98:0xb9b2a6
  const promenade=!old&&z>395
  if(m.level<0&&!promenade){
    m.flat(x,z,w,d,lift,granite,PAVING)
    return
  }
  const flat=old?x+w/2<304&&z+d/2<180&&z-d/2> -260:z+d/2<=395&&z-d/2> -409
  const step=bank?1.75:m.detail||(promenade&&m.level===0)?4:12
  const n=flat?1:Math.ceil(w/(bank?3.25:24)),k=flat?1:Math.ceil(d/step)
  const point=(i,j)=>{
    const u=x+w*(i/n-.5),v=z+d*(j/k-.5)
    return [u,ground(m.site,u,v)+lift-street,v]
  }
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){
    m.face(point(i,j+1),point(i+1,j+1),point(i+1,j),point(i,j),PAVING,granite)
  }
  if(promenade&&m.level>=0){
    const edge=(a,b)=>m.face([a[0],a[1]-.21,a[2]],[b[0],b[1]-.21,b[2]],b,a,PANEL,0x978e7f)
    for(let i=0;i<n;i++){
      edge(point(i,k),point(i+1,k))
      edge(point(i+1,0),point(i,0))
    }
    for(let j=0;j<k;j++){
      edge(point(0,j),point(0,j+1))
      edge(point(n,j+1),point(n,j))
    }
  }
}

function solid(m,{x,z,w,d,lo,hi,color,finish}){
  if(m.level<0&&hi<10)return
  m.slab(x,z,w,d,lo,hi,color,finish)
}

const exterior={flowerbed,fountain,flank,garage,offices,plaza,mast,historic,annex,hipped,doors,daming:terminal,express:terminal,shed,vault:ceiling,solid,foyer}
const interior={
  bearing,helpBooth,ticketLanes,wayfinder,hanging,terraceRail,upperPortal,ward,serviceDesk,arch,baggage,
  railbed:(m,{x,z,width})=>m.flat(x,z,width,m.site.span*2,.028,0x57544f,ASPHALT),
  floor,island,stairFrame,gate,wire,catenary,support,stair:stairs,board,seats,pillar,stall,service,check,
  planter,light,kiosk,rank,arcade,ellipse,guidance,bollard,balustrade,bench,
  apron:(m,{x,z,length})=>m.slab(x,z,22,length,13.2,13.9,0xbec2bd,SOFFIT),
  pier:(m,{x,z})=>m.post(x,z,platform,deck-.93,.54,0xa5a5a1,PANEL),
  column:(m,{x,z,h})=>m.post(x,z,.1,h,.75,0xbcbcb5,PANEL)
}

export function drawStations(root,data,tile,level,u){
  const batch=data.stations.tiles.get(tile.id)
  if(!batch)return
  const m=new Fabric(batch.site,level)
  m.wires=new Wires(batch.site)
  for(const part of batch.parts){
    const draw=exterior[part.type]??(level>=0&&interior[part.type])
    if(draw)draw(m,part)
  }
  m.wires.put(root,u)
  if(!m.indices.length)return
  m.put(root,finish(u,data.stations),level)
  root.children.at(-1).name='Xi’an railway stations'
}
