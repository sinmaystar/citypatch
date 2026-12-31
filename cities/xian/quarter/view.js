import {BufferAttribute,Object3D,LOD} from 'three'
import {housing} from './dapi/residential.js'
import {northDoor,streetWall,lookout,northEntry} from './xiaopi/gate.js'
import {sanctuary} from './xiaopi/hall.js'
import {contacts} from './guangji/contact.js'
import {parked} from './guangji/bikes.js'
import {drawGuangji} from './guangji/view.js'
import {drawWest} from './west/houses.js'
import {glassScreen,clearPane} from './west/enclosure.js'
import {street} from './west/boulevard.js'
import {paving} from './setts.js'
import {Masonry} from '../heritage/mesh.js'
import {drawBlocks} from '../blocks/view.js'
import {gate,pavilion,tower,wing} from './timber.js'
import {garden,lamp,frame,wall} from './gardens.js'
import {prayer} from './prayer.js'
import {arch} from './portal.js'
import {finish} from '../heritage/finishes.js'
import {material} from './print.js'
import {dining} from './dining.js'
import {fittings} from './sajinqiao.js'
import {goods} from './counter.js'
import {cooking} from './steam.js'
import {pit,cargo,hardware,drain} from './curb.js'
import {pitch,showcase,cable,cloth} from './market.js'

// A pair of quarter-hour bytes per vertex keeps an entire street in
// one draw. The stall and its separate close-up trays share a clock.
function mark(batch,start,s){
  if(!s.hours||start===batch.used)return
  const ranges=batch.shifts??=[]
  ranges.push([start,batch.used,s.hours])
}
function marketMesh(batch,u){
  const node=batch.mesh(material(u))
  const times=new Uint8Array(batch.used*2)
  for(const [a,b,h] of batch.shifts??[]){
    for(let i=a;i<b;i++){
      times[2*i]=h.opening*4
      times[2*i+1]=h.closing*4
    }
  }
  node.geometry.setAttribute('shift',new BufferAttribute(times,2))
  return node
}

// Utensils, food and fine wiring share a short draw distance. Keep the
// steel counter and its collision at street level beyond the trays.
function closeDetail(root,sites,u,street,lights){
  cooking(root,sites,u)
  const cells=new Map()
  function batch(x,z){
    const i=Math.floor(x/49),j=Math.floor(z/49),id=i+j*512
    if(!cells.has(id))cells.set(id,{x:(i+.5)*49,z:(j+.5)*49,batch:new Masonry(2)})
    return cells.get(id).batch
  }
  for(const s of sites.parked??[])parked(street,s,batch)
  if(sites.guangji)drawGuangji(street,sites.guangji[0],lights,batch)
  if(sites.west)drawWest(street,sites.west,lights,batch)
  if(sites.rows)drawWest(street,sites.rows,lights,batch)
  if(sites.estate)housing(street,sites.estate,batch)
  for(const s of sites.shops??[]){
    const near=batch(s.x,s.z),a=street.used,b=near.used
    showcase(street,s,lights,near)
    if(s.counter)goods(near,s)
    mark(street,a,s)
    mark(near,b,s)
  }
  for(const s of sites.tea??[])dining(street,s,lights,batch(s.x,s.z))
  for(const s of sites.pitches??[]){
    const near=batch(s.x,s.z),start=near.used
    if(s.casters)fittings(near.facade(s),s)
    goods(near,s)
    mark(near,start,s)
  }
  const windows=new Map()
  for(const s of sites.carts??[]){
    const detail=batch(s.x,s.z)
    if(s.hood&&!windows.has(detail))windows.set(detail,new Masonry(2))
    cargo(detail,s,windows.get(detail))
  }
  for(const s of sites.drains??[])drain(batch(s.x,s.z),s)
  for(const s of sites.wires??[])cable(batch(s.a.x,s.a.z),s)
  for(const {x,z,batch} of cells.values()){
    if(!batch.used)continue
    const mesh=marketMesh(batch,u)
    if(windows.has(batch))mesh.add(clearPane(windows.get(batch),'Delivery tricycle windscreen'))
    mesh.name='Hui quarter counters'
    mesh.castShadow=false
    distanceGroup(root,mesh,new Object3D(),x,batch.attrs[1],z,94)
  }
}

function distanceGroup(root,near,far,x,y,z,distance){
  const lod=new LOD()
  lod.position.set(x,y,z)
  near.position.copy(lod.position).multiplyScalar(-1)
  far.position.copy(near.position)
  lod.addLevel(near,0)
  lod.addLevel(far,distance,.07)
  root.add(lod)
}

function structure(batch,letters,s){
  if(s.kind==='sanctuary')sanctuary(batch,letters,s)
  else if(s.kind==='northDoor')northDoor(batch,letters,s)
  else if(s.kind==='lookout')lookout(batch,s)
  else if(s.kind==='prayer')prayer(batch,letters,s)
  else if(s.kind==='tower')tower(batch,letters,s)
  else if(s.kind==='pavilion')pavilion(batch,letters,s)
  else if(s.kind==='wall'||s.kind==='screen')wall(batch,s)
  else if(s.kind==='wing'){
    wing(batch,s)
    if(s.streetWall)streetWall(batch,letters,s)
    if(s.northEntry)northEntry(batch,letters,s)
  }
  else if(s.kind==='gate'||s.kind==='grant'||s.kind==='link')gate(batch,letters,s)
  else if(s.kind==='wood'||s.kind==='stone')frame(batch,letters,s)
  else if(batch.level>=0){
    if(s.kind==='lamp')lamp(batch.facade(s))
    else garden(batch,s)
  }
}

// The precinct abuts the market tile. The roofscape should remain visible
// from the alley without drawing every column and beam from the teahouse.
function precinct(root,sites,letters,lights,u){
  const {level}=letters
  const groups=new Map()
  for(const s of sites){
    const i=level===2?Math.floor(s.x/73):0
    if(!groups.has(i))groups.set(i,[])
    groups.get(i).push(s)
    if(level===2&&['sanctuary','northDoor','lookout'].includes(s.kind)){
      lights.push({x:s.x,y:s.y,z:s.z,r:s.kind==='sanctuary'?7.64:4.127,k:0,gain:.47})
    }
    if(level===2&&['gate','tower','pavilion','grant'].includes(s.kind)){
      lights.push({x:s.x+4,z:s.z,y:s.y,r:6.4,k:0,gain:.66})
    }
  }
  for(const [i,group] of groups){
    const masonry=new Masonry(level)
    for(const s of group)structure(masonry,letters,s)
    if(!masonry.used)continue
    const node=masonry.mesh(finish(u))
    node.name='Great Mosque courts'
    if(level!==2){
      root.add(node)
      continue
    }
    const simple=new Masonry(0),inlay=new Masonry(0)
    for(const s of group)structure(simple,inlay,s)
    const far=simple.mesh(finish(u))
    far.name='Great Mosque courts'
    const first=group[0]
    if(first.piyuan){
      // The two smaller compounds have off-centre halls. Keep the
      // brackets and grilles within 38 m of every footprint, without
      // drawing a whole precinct from the next street.
      const xs=group.map(s=>s.x),zs=group.map(s=>s.z)
      const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2
      const extent=Math.max(...group.map(s=>Math.hypot(s.x-x,s.z-z)+Math.hypot(s.w,s.d)))
      distanceGroup(root,node,far,x,first.y,z,extent+38)
    }else distanceGroup(root,node,far,(i+.5)*73,first.y,first.z,117)
  }
}

export function drawQuarter(root,data,tile,level,u){
  const sites=data.quarter?.tiles.get(tile.id)
  if(!sites)return
  if(level>=0&&sites.houses)drawBlocks(root,data,{buildings:sites.houses},level,u)
  if(level<0&&!sites.gate&&!sites.courts&&!sites.west&&!sites.rows&&!sites.estate&&!sites.guangji)return
  if(level>=0&&sites.lanes)paving(root,data,sites.lanes,u)
  const batch=new Masonry(level)
  const lights=root.userData.emitters??=[]
  if(sites.enclosure)glassScreen(root,batch,sites.enclosure[0])
  if(sites.carriageway)street(root,batch,sites.carriageway,u)
  if(sites.gate){
    const masonry=new Masonry(level)
    arch(masonry,batch,sites.gate[0],lights)
    const node=masonry.mesh(finish(u))
    node.name='Xiyangshi gateway'
    root.add(node)
  }
  if(sites.courts)precinct(root,sites.courts,batch,lights,u)
  if(level!==2&&sites.guangji)drawGuangji(batch,sites.guangji[0],lights)
  if(level!==2&&sites.west)drawWest(batch,sites.west,lights)
  if(level!==2&&sites.estate)housing(batch,sites.estate)
  if(level!==2&&sites.rows)drawWest(batch,sites.rows,lights)
  if(level===2){
    closeDetail(root,sites,u,batch,lights)
    if(sites.guangji||sites.parked||sites.rows)contacts(root,data,sites)
  }else if(level>=0){
    if(sites.tea)dining(batch,sites.tea[0],lights)
    for(const shop of sites.shops??[]){
      const start=batch.used
      showcase(batch,shop,lights)
      mark(batch,start,shop)
    }
  }
  if(level>0){
    if(level===1){
      for(const s of sites.parked??[])parked(batch,s)
      for(const s of sites.carts??[])if(s.street)cargo(batch,s,batch)
    }
    for(const s of sites.pitches??[]){
      const start=batch.used
      pitch(batch,s,lights)
      mark(batch,start,s)
    }
    for(const s of sites.pits??[])pit(batch,s)
    for(const s of sites.lamps??[])hardware(batch,s,lights)
    for(const s of sites.cloths??[])cloth(batch,s)
  }
  if(batch.used){
    const node=marketMesh(batch,u)
    node.name='Hui quarter shopfronts'
    root.add(node)
  }
}
