import {Group} from 'three'
import {siteDetail} from '../render/site-detail.js'
import {Masonry} from '../heritage/mesh.js'
import {material} from './finish.js'
import {paving,letters,post,railing} from './yard.js'
import {mill,shed} from './mill.js'
import {shangyou} from './shangyou.js'
import {loom,table,bench,pot,art} from './exhibits.js'
import {contacts} from '../cultural/shade.js'
import {cotton,cottonGate,headhouse,compound} from './mill3.js'
import {flats,depot} from './rows.js'
import {pipes,lines,basin} from './utility.js'
import {parking} from './household.js'
import {stores} from './shopfronts.js'
import {printing} from './printing.js'

const draw={paving,letters,post,railing,mill,shed,cotton,cottonGate,headhouse,compound,flats,depot,
  pipes,lines,basin,parking,stores,printing,shangyou,loom,table,bench,pot,art}
const distant=new Set(['mill','shed','flats','depot','cotton','headhouse','stores'])
const small=new Set(['loom','table','bench','pot','art','post','parking'])

function build(sites,level,uniforms){
  const batch=new Masonry(level)
  for(const s of sites){
    if(level<0&&!distant.has(s.kind))continue
    if(level<1&&small.has(s.kind))continue
    draw[s.kind](batch,s)
  }
  if(!batch.used)return
  const mesh=batch.mesh(material(uniforms))
  mesh.name='Fangzhicheng'
  return mesh
}

export function drawFangzhi(root,data,tile,level,uniforms){
  const sites=data.fangzhi.tiles.get(tile.id)
  if(!sites)return
  const groups=new Map()
  if(level===2){
    const shade=sites.filter(s=>small.has(s.kind))
      .map(s=>({...s,kind:'bed',w:s.w*.5,d:s.d*.5}))
    contacts(root,data,shade)
    const lamps=root.userData.emitters??=[]
    for(const s of sites){
      if(s.kind==='letters'||s.kind==='table')lamps.push({x:s.x,z:s.z,y:s.y,k:0,r:6.21,gain:.81})
    }
  }
  for(const site of sites){
    if(site.kind==='mill'&&level>=0){
      const items=[{...site,kind:'printing'}]
      const simple=build(items,0,uniforms)
      root.add(level<2?simple:siteDetail(build(items,2,uniforms),simple,uniforms.xaRaster,.068))
    }
    const key=level<2?0:Math.floor(site.x/64)+4096*Math.floor(site.z/64)
    if(!groups.has(key))groups.set(key,[])
    groups.get(key).push(site)
  }
  for(const items of groups.values()){
    const near=build(items,level,uniforms)
    if(!near)continue
    if(level<2)root.add(near)
    else root.add(siteDetail(near,build(items,0,uniforms)??new Group(),uniforms.xaRaster,.146))
  }
}
