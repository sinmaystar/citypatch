import {Group} from 'three'
import {siteDetail} from '../render/site-detail.js'
import {Masonry} from '../heritage/mesh.js'
import {annex,gate} from './gate.js'
import {yard} from './courtyard.js'
import {span} from './services.js'
import {rail} from './stall-cloth.js'
import {barrow} from './barrows.js'
import {cart} from './carts.js'
import {arcade} from './arcade.js'
import {block,house,paving,south} from './shells.js'
import {marketDepth,material} from './material.js'

const draw={rail,barrow,south,annex,gate,yard,block,arcade,span,cart,house,walk:paving}
const distant=new Set(['block','house','arcade','annex'])

function model(items,level,u){
  const batch=new Masonry(level)
  for(const item of items){
    if(level<0&&!distant.has(item.kind))continue
    draw[item.kind](batch,item)
  }
  if(!batch.used)return
  const mesh=batch.mesh(material(u))
  if(level>0)mesh.customDepthMaterial=marketDepth(u,mesh.customDepthMaterial)
  mesh.name='Shajingcun'
  return mesh
}

export function drawVillage(root,data,tile,level,uniforms){
  const items=data.village.tiles.get(tile.id)
  if(!items)return
  const groups=new Map()
  for(const s of items){
    const key=level<2||s.kind==='block'||s.kind==='walk'?0:Math.floor(s.x/41)+4096*Math.floor(s.z/41)
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(s)
  }
  for(const [key,sites] of groups){
    const main=model(sites,level,uniforms)
    if(!main)continue
    if(!key)root.add(main)
    else root.add(siteDetail(main,model(sites,0,uniforms)??new Group(),uniforms.xaRaster,.103))
  }
}
