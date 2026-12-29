import {Group} from 'three'
import {Masonry} from '../heritage/mesh.js'
import {siteDetail} from '../render/site-detail.js'
import {finish} from '../zhonglou/material.js'
import {block} from './blocks.js'

function row(root,sites,level,uniforms,retail,emitters){
  const shell=new Masonry(level),glass=level>0?new Masonry(level):null
  shell.lights=emitters
  for(const site of sites)block(shell,glass,site)
  for(const batch of [shell,glass]){
    if(!batch?.used)continue
    const clear=batch===glass
    const mesh=batch.mesh(finish(uniforms,clear,retail))
    mesh.name=clear?'South Avenue glazing':'South Avenue stonework'
    mesh.castShadow=!clear&&level>=1
    root.add(mesh)
  }
}

export function drawAvenue(root,data,tile,level,uniforms){
  const sites=data.southShops.tiles.get(tile.id)
  if(!sites)return
  const emitters=level>0?(root.userData.emitters??=[]):null
  const retail=data.zhonglou.retail
  if(level!==2)return row(root,sites,level,uniforms,retail,emitters)
  const near=new Group(),mid=new Group()
  row(near,sites,2,uniforms,retail,emitters)
  row(mid,sites,1,uniforms,retail)
  root.add(siteDetail(near,mid,uniforms.xaRaster,.116))
}
