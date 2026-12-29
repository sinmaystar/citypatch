import {drawGardens} from './palace-view.js'
import {drawArmy} from './army.js'
import {dig} from './excavation.js'
import {Masonry} from '../heritage/mesh.js'
import {finish} from './materials.js'
import {promenade,steps,forecourt,wings} from './forecourt.js'
import {vaultHall} from './vault.js'

export function drawLintong(root,data,tile,level,u){
  const parts=data.lintong.tiles.get(tile.id)
  if(!parts)return
  if(parts.some(p=>p.palace))drawGardens(root,data,parts,level,u)
  const batch=new Masonry(level)
  for(const site of parts){
    if(site.palace)continue
    if(site.kind==='vault'){
      vaultHall(batch,site)
      wings(batch,site)
      dig(batch,site)
      if(level===2)drawArmy(root,batch,site,u,data.software)
    }
    if(site.kind==='promenade')promenade(batch,site)
    if(site.kind==='forecourt')forecourt(batch,site)
    if(site.kind==='stair')steps(batch,site)
  }
  if(!batch.used)return
  const mesh=batch.mesh(finish(u))
  mesh.name='Qin excavation halls'
  root.add(mesh)
}
