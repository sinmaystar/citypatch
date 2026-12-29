import {Object3D,LOD} from 'three'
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
import {goods} from './counter.js'
import {pit,cargo,hardware,drain} from './curb.js'
import {pitch,showcase,cable} from './market.js'

// Utensils, food and fine wiring share a short draw distance. Keep the
// steel counter and its collision at street level beyond the trays.
function closeDetail(root,sites,u,street,lights){
  const cells=new Map()
  function batch(x,z){
    const i=Math.floor(x/49),j=Math.floor(z/49),id=i+j*512
    if(!cells.has(id))cells.set(id,{x:(i+.5)*49,z:(j+.5)*49,batch:new Masonry(2)})
    return cells.get(id).batch
  }
  for(const s of sites.shops??[]){
    const near=batch(s.x,s.z)
    showcase(street,s,lights,near)
    if(s.counter)goods(near,s)
  }
  for(const s of sites.tea??[])dining(street,s,lights,batch(s.x,s.z))
  for(const s of sites.pitches??[])goods(batch(s.x,s.z),s)
  for(const s of sites.carts??[])cargo(batch(s.x,s.z),s)
  for(const s of sites.drains??[])drain(batch(s.x,s.z),s)
  for(const s of sites.wires??[])cable(batch(s.a.x,s.a.z),s)
  for(const {x,z,batch} of cells.values()){
    if(!batch.used)continue
    const mesh=batch.mesh(material(u)),lod=new LOD()
    mesh.name='Hui quarter counters'
    mesh.castShadow=false
    lod.position.set(x,batch.attrs[1],z)
    mesh.position.copy(lod.position).multiplyScalar(-1)
    lod.addLevel(mesh,0)
    lod.addLevel(new Object3D(),94,.07)
    root.add(lod)
  }
}

export function drawQuarter(root,data,tile,level,u){
  const sites=data.quarter?.tiles.get(tile.id)
  if(!sites)return
  if(level>=0&&sites.houses)drawBlocks(root,data,{buildings:sites.houses},level,u)
  if(level<0&&!sites.gate&&!sites.courts)return
  if(level>=0&&sites.lanes)paving(root,data,sites.lanes,u)
  const batch=new Masonry(level)
  const lights=root.userData.emitters??=[]
  if(sites.gate||sites.courts){
    const masonry=new Masonry(level)
    if(sites.gate)arch(masonry,batch,sites.gate[0],lights)
    for(const s of sites.courts??[]){
      if(s.kind==='prayer')prayer(masonry,batch,s)
      else if(s.kind==='tower')tower(masonry,batch,s)
      else if(s.kind==='pavilion')pavilion(masonry,batch,s)
      else if(s.kind==='wall'||s.kind==='screen')wall(masonry,s)
      else if(s.kind==='wing')wing(masonry,s)
      else if(s.kind==='gate'||s.kind==='grant'||s.kind==='link')gate(masonry,batch,s)
      else if(s.kind==='wood'||s.kind==='stone')frame(masonry,batch,s)
      else if(level<0)continue
      else if(s.kind==='lamp')lamp(masonry.facade(s))
      else garden(masonry,s)
      if(level===2&&['gate','tower','pavilion','grant'].includes(s.kind)){
        lights.push({x:s.x+4,z:s.z,y:s.y,r:6.4,k:0,gain:.66})
      }
    }
    if(masonry.used){
      const node=masonry.mesh(finish(u))
      node.name='Xiyangshi gateway and Great Mosque'
      root.add(node)
    }
  }
  if(level===2)closeDetail(root,sites,u,batch,lights)
  else if(level>=0){
    if(sites.tea)dining(batch,sites.tea[0],lights)
    for(const shop of sites.shops??[])showcase(batch,shop,lights)
  }
  if(level>0){
    for(const s of sites.pitches??[])pitch(batch,s,lights)
    for(const s of sites.pits??[])pit(batch,s)
    for(const s of sites.lamps??[])hardware(batch,s,lights)
  }
  if(batch.used){
    const node=batch.mesh(material(u))
    node.name='Hui quarter shopfronts'
    root.add(node)
  }
}
