import {Masonry} from '../heritage/mesh.js'
import {finish} from './material.js'
import {frontage} from './frontages.js'
import {kaiyuan} from './kaiyuan.js'
import {square} from './square.js'

const draw={kaiyuan,court:square,lightwell:square,terrace:square,diamond:square,lantern:square}
export function drawZhonglou(root,data,tile,level,uniforms){
 const sites=data.zhonglou.tiles.get(tile.id)
 if(!sites)return
 const batch=new Masonry(level),glass=level>0?new Masonry(level):null
 for(const site of sites){
  const render=draw[site.id]
  if(render===square)square(batch,site)
  else (render??frontage)(batch,glass,site)
 }
 for(const mesh of [batch,glass]){
  if(!mesh?.used)continue
  const clear=mesh===glass
  const object=mesh.mesh(finish(uniforms,clear))
  object.name=clear?'Zhonglou · glazing':'Zhonglou · buildings'
  object.castShadow=!clear&&level>=1
  root.add(object)
 }
}
