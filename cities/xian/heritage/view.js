import {pilgrim} from './pilgrim.js'
import {hall} from './halls.js'
import {pagoda} from './pagodas.js'
import {tower} from './towers.js'
import {Masonry} from './mesh.js'
import {finish} from './finishes.js'
import {terrace} from './terraces.js'

export function drawHeritage(root,data,tile,level,uniforms){
 let batch
 for(const site of data.heritage){
  if(Math.floor(site.x/256)*256!==tile.x||Math.floor(site.z/256)*256!==tile.z)continue
  batch??=new Masonry(level)
  if(site.id==='hall')hall(batch,site)
  else if(site.id==='pilgrim')pilgrim(batch,site)
  else{
   terrace(batch,site)
   if(site.arch)tower(batch,site)
   else pagoda(batch,site)
  }
 }
 if(batch?.used)root.add(batch.mesh(finish(uniforms)))
}
