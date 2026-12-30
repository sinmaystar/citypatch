import {Group} from 'three'
import {Masonry} from '../heritage/mesh.js'
import {siteDetail} from '../render/site-detail.js'
import {shopfront} from '../render/spill.js'
import {exterior} from './elevations.js'
import {stores} from './store.js'
import {pavement} from './pavement.js'
import {finish} from './finish.js'

function group(data,sites,level,uniforms){
  const batch=new Masonry(level),glass=level>0?new Masonry(level):null
  batch.data=data
  for(const site of sites){
    if(site.kind==='block'){
      exterior(batch,site)
      stores(batch,glass,site)
    }else if(level>=0)pavement(batch,site)
  }
  const result=new Group()
  for(const source of [batch,glass]){
    if(!source?.used)continue
    const clear=source===glass
    const mesh=source.mesh(finish(uniforms,clear))
    mesh.name=clear?'Dongdajie glass':'Dongdajie'
    mesh.castShadow=!clear&&level>0
    result.add(mesh)
  }
  return result
}

export function drawDongdajie(root,data,tile,level,uniforms){
  const sites=data.dongdajie.tiles.get(tile.id)
  if(!sites)return
  const groups=new Map()
  for(const site of sites){
    const id=level<2?0:site.kind==='block'?1+Math.floor(site.x/64):0
    if(!groups.has(id))groups.set(id,[])
    groups.get(id).push(site)
    if(level<1||site.kind!=='block')continue
    const lamps=root.userData.emitters??=[]
    for(const edge of site.edges){
      if(!edge.shops.length)continue
      const {angle,y}=edge
      shopfront(lamps,{...edge,c:Math.cos(angle),s:Math.sin(angle)},y,site.id==='opera')
    }
  }
  for(const [id,sites] of groups){
    const near=group(data,sites,level,uniforms)
    if(near.children.length)root.add(id?siteDetail(near,group(data,sites,1,uniforms),uniforms.xaRaster,.118):near)
  }
}
