import {mast,terminal,cars,span} from './lift.js'
import {shelf,watchtower,observatory} from './beacon.js'
import {cleft} from './cleft.js'
import {hillGate,memorial,enclosure} from './shrines.js'
import {approach,landing,lookout} from './mountain-walk.js'
import {Masonry} from '../heritage/mesh.js'
import {palaceFinish} from './pigments.js'
import {pavilion} from './roofs.js'
import {hall} from './halls.js'
import {spring} from './baths.js'
import {statue} from './court-lady.js'
import {lotusPond} from './feihong.js'
import {water} from './reflections.js'
import {hedges,paving,quay,screen,royalSteps,wall,poolWall,planter,rockery} from './courts.js'

const draw={mast,terminal,cableSpan:span,shelf,beacon:watchtower,observatory,hillGate,memorial,cleft,enclosure,landing,lookout,hedges,lotusPond,pavilion,hall,spring,statue,paving,quay,screen,stair:royalSteps,courtWall:wall,poolWall,planter,rocks:rockery}

export function drawGardens(root,data,parts,level,u){
  const batch=new Masonry(level)
  for(const site of parts){
    if(!site.palace)continue
    if(level<1&&(site.kind==='hedges'||site.kind==='spring'||site.kind==='statue'||site.kind==='rocks'))continue
    if(site.kind==='lotusPond')water(root,site,u)
    if(site.kind==='cars')cars(root,data,site,level,u)
    else if(site.mountain)approach(batch,site)
    else if(site.kind==='basin')water(root,site,u)
    else{
      const soft=site.kind==='pavilion'&&!site.double||site.kind==='hall'&&!site.plaqueId&&!site.bath
      if(soft)batch.level=Math.min(level,1)
      draw[site.kind](batch,site)
      batch.level=level
    }
  }
  if(!batch.used)return
  const mesh=batch.mesh(palaceFinish(data.lintong.spring,u))
  mesh.name='Huaqing Palace'
  root.add(mesh)
}
