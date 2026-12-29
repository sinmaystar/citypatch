import {Masonry} from '../heritage/mesh.js'
import {finish} from './material.js'
import {frontage} from './frontages.js'
import {kaiyuan} from './kaiyuan.js'
import {square} from './square.js'
import {northShops} from './beidajie.js'
import {paveNorth} from './northPaving.js'
import {southShops} from './nandajie.js'

const plaza=new Set(['court','lightwell','terrace','diamond','lantern'])
export function drawZhonglou(root,data,tile,level,uniforms){
 const sites=data.zhonglou.tiles.get(tile.id)
 if(!sites)return
 const batch=new Masonry(level),glass=level>0?new Masonry(level):null
 if(level>=1)batch.lights=root.userData.emitters??=[]
 for(const site of sites){
  if(plaza.has(site.id))square(batch,site)
  else if(site.id==='promenade')paveNorth(batch,site)
  else if(northShops.has(site.id))northShops.get(site.id)(batch,glass,site,data)
  else if(southShops.has(site.id))southShops.get(site.id)(batch,glass,site)
  else if(site.id==='kaiyuan')kaiyuan(batch,glass,site)
  else frontage(batch,glass,site)
 }
 for(const mesh of [batch,glass]){
  if(!mesh?.used)continue
  const clear=mesh===glass
  const object=mesh.mesh(finish(uniforms,clear,data.zhonglou.retail))
  object.name=clear?'Zhonglou · glazing':'Zhonglou · buildings'
  object.castShadow=!clear&&level>=1
  root.add(object)
 }
}
