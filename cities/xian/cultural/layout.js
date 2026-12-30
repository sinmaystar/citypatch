import {contains,index,key} from '../../../src/engine/survey/data.js'
import {face,position} from '../heritage/layout.js'
import {oldTown,streetLot} from './streets.js'
import {courtyards,museumLot} from './courts.js'

export function claimsCultural(f){
  if(f.left< -380||f.right>566||f.top<430||f.bottom>812)return false
  return streetLot(f)||museumLot(f)
}

const bin=(x,z)=>key(Math.floor(x/64),Math.floor(z/64))

// x,z are the centre in survey metres. w,d are half-spans. The south-facing
// facade at angle zero looks along +Z. All dimensions share the mesh frame.
export function installCultural(data){
  if(data.cultural)return data.cultural
  const tiles=new Map(),floors=new Map(),rooms=new Map()
  const staff=[],paths=[],trees=[],vendorLimit=8
  // The district survey carves out the Pan pond's bed and banks. Support
  // the court and the footbridge on the surrounding street grade instead.
  const land=(x,z)=>data.grade&&x>438&&x<506&&z>753&&z<806?data.grade(x,z):data.land(x,z)
  function site(kind,x,z,w,d,angle=0,lift=.14){
    const s={kind,x,z,w,d,angle,y:land(x,z)+lift}
    const {id}=data.tile(x,z)
    if(!tiles.has(id))tiles.set(id,[])
    tiles.get(id).push(s)
    return s
  }
  function corners(s,x,z,w,d){
    const f=face(s,0)
    return [...position(f,x-w,z-d),...position(f,x+w,z-d),
      ...position(f,x+w,z+d),...position(f,x-w,z+d)]
  }
  function solid(s,x,z,w,d,h,bottom=0){
    return data.obstacle(corners(s,x,z,w,d),s.y,h,bottom)
  }
  function ceiling(s,w,d,h,bottom){
    const roof=solid(s,0,0,w,d,h,bottom)
    index(rooms,roof,0)
  }
  function level(s,x,z,w,d,h=0,step=false){
    const slab=solid(s,x,z,w,d,h)
    slab.platform=slab.noLens=true
    slab.step=step
    index(floors,slab,0)
  }
  function paving(x,z,w,d,angle=0,pattern='stone',lift=.14){
    const s=site('paving',x,z,w,d,angle,lift)
    Object.assign(s,{pattern,lift})
    const pts=corners(s,0,0,w,d)
    const xs=pts.filter((_,i)=>!(i%2)),zs=pts.filter((_,i)=>i%2)
    const lane=pattern==='lane'?face(s,0):null
    index(floors,{pts,left:Math.min(...xs),right:Math.max(...xs),
      top:Math.min(...zs),bottom:Math.max(...zs),lift,lane},0)
    return s
  }
  function surface(x,z,upTo,y){
    if(x< -388||x>570||z<385||z>826)return y
    const list=floors.get(bin(x,z))
    if(list)for(const f of list){
      if(!contains(f,x,z))continue
      let top=f.lift?land(x,z)+f.lift:f.baseY+f.h
      if(f.lane){
        const {site,c,s}=f.lane
        const u=Math.abs((z-site.z)*c-(x-site.x)*s)
        if(u>=3.827&&u<=6.635)top+=.053
      }
      if(top>y&&top<=upTo)y=top
    }
    return y
  }
  function reserve(x,z,r=0){
    if(x< -390-r||x>570+r||z<385-r||z>826+r)return false
    const inside=(x0,z0,x1,z1)=>x>=x0-r&&x<=x1+r&&z>=z0-r&&z<=z1+r
    return inside(-32,701,300,737)||inside(25,680,56,707)||inside(149,591,195,702)||
      inside(289,718,300,786)||inside(295,771,444,809)||inside(386,393,568,617)||
      inside(430,615,524,808)||inside(-380,454,-322,711)||inside(-381,713,-102,783)||
      inside(-332,701,-243,720)
  }
  function indoors({x,y,z}){
    return !!rooms.get(bin(x,z))?.some(f=>y>=f.baseY-.4&&y<f.baseY+f.bot&&contains(f,x,z))
  }
  function stairs({x,z}){
    return !!floors.get(bin(x,z))?.some(f=>f.step&&contains(f,x,z))
  }
  function tree(x,z,h,kind='scholar',lift=.14,width){
    trees.push({x,z,h,kind,y:land(x,z)+lift,width})
  }
  function path(from,to,kind='temple',spacing=8,open=8,close=18){
    paths.push({from,to,kind,spacing,open,close,height:(x,z)=>surface(x,z,Infinity,land(x,z))})
  }
  function vendors(visible,p,hour){
    const near=[]
    for(const actor of staff){
      if(hour<actor.start||hour>=actor.end)continue
      const d=(actor.x-p.x)**2+(actor.z-p.z)**2+(actor.y-p.y)**2
      if(d<38**2)near.push({actor,d})
    }
    near.sort((a,b)=>a.d-b.d)
    for(let i=0;i<Math.min(near.length,vendorLimit);i++)visible.push(near[i].actor)
  }
  const plan={site,land,solid,ceiling,level,paving,path,tree,staff}
  // The museum footway already has our walkable slab and stone handrails.
  // Keep its path, disarm the generic raised highway deck and steel rails.
  for(const f of data.tile(473,781).ways??[]){
    if(f.type===20&&f.left===472.875&&f.right===f.left&&f.top===773.875&&f.bottom===789.5){
      f.flags&=~1
      f.profile=undefined
    }
  }
  oldTown(plan)
  courtyards(plan)
  return data.cultural={tiles,land,trees,paths,reserve,surface,indoors,stairs,vendorLimit,vendors}
}
