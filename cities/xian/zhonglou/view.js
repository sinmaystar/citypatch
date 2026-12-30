import {Group} from 'three'
import {siteDetail} from '../render/site-detail.js'
import {Masonry} from '../heritage/mesh.js'
import {finish} from './material.js'
import {rooftops} from './architecture.js'
import {frontage} from './frontages.js'
import {kaiyuan} from './kaiyuan.js'
import {square} from './square.js'
import {northShops} from './beidajie.js'
import {paveNorth} from './northPaving.js'
import {commercialFront} from './commercial.js'
import {coachOffice,coachStore} from './coach-office.js'
import {southShops} from './nandajie.js'

const plaza=new Set(['court','lightwell','terrace','diamond','lantern'])
const separate=new Set(['kaiyuan','hotel','wenbao','post','seasons','haida','promenade'])

function street(root,data,sites,level,uniforms,lights){
 const batch=new Masonry(level),glass=level>0?new Masonry(level):null
 batch.lights=lights
 for(const site of sites){
  if(plaza.has(site.id))square(batch,site)
  else if(site.id==='coachOffice')coachOffice(batch,glass,site)
  else if(site.id==='coachStore')coachStore(batch,site)
  else if(site.id==='promenade')paveNorth(batch,site)
  else if(site.commercial)commercialFront(batch,glass,site,data)
  else if(northShops.has(site.id))northShops.get(site.id)(batch,glass,site,data)
  else if(southShops.has(site.id))southShops.get(site.id)(batch,glass,site)
  else if(site.id==='kaiyuan')kaiyuan(batch,glass,site)
  else frontage(batch,glass,site)
  rooftops(batch,site)
 }
 for(const mesh of [batch,glass]){
  if(!mesh?.used)continue
  const clear=mesh===glass
  const object=mesh.mesh(finish(uniforms,clear,data.zhonglou))
  object.name=clear?'Zhonglou · glazing':'Zhonglou · buildings'
  object.castShadow=!clear&&level>=1
  root.add(object)
 }
}

// A long frontage can share a survey tile with an entire square behind
// the camera. Cull the largest sites independently and register lights once.
export function drawZhonglou(root,data,tile,level,uniforms){
 const sites=data.zhonglou.tiles.get(tile.id)
 if(!sites)return
 const lights=level>0?(root.userData.emitters??=[]):null
 if(level!==2)return street(root,data,sites,level,uniforms,lights)
 const groups=new Map()
 for(const site of sites){
  const key=site.commercial||separate.has(site.id)?site.id:plaza.has(site.id)?'square':'shops'
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(site)
 }
 for(const group of groups.values()){
  const near=new Group(),mid=new Group()
  street(near,data,group,2,uniforms,lights)
  street(mid,data,group,1,uniforms)
  root.add(siteDetail(near,mid,uniforms.xaRaster,.103))
 }
}
