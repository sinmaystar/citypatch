import {Masonry} from '../heritage/mesh.js'
import {tangFinish} from './material.js'
import {hall,shop,wing,stall} from './halls.js'
import {paving,lamp,tree,pavilion,gate,stage,step} from './lanterns.js'
import {fountain,festoon,portal} from './festival.js'
import {monument,rider} from './sculpture.js'
import {walkway} from './walkview.js'
import {gardenLamp,chamber,stair} from './timber.js'
import {mirror} from './mirrors.js'
import {lotus} from './lotus.js'
import {floating,fan} from './afloat.js'

const draw={mirror,lotus,gardenLamp,chamber,stair,walkway,floating,fan,hall,shop,wing,stall,
  paving,lamp,tree,pavilion,gate,stage,step,monument,rider,fountain,festoon,portal}

export function drawTang(root,data,tile,level,u){
  const sites=data.tang.tiles.get(tile.id)
  if(!sites)return
  const batch=new Masonry(level)
  batch.data=data
  batch.district=data.tang
  batch.lights=root.userData.emitters??=[]
  for(const site of sites)draw[site.kind](batch,site)
  if(!batch.used)return
  const mesh=batch.mesh(tangFinish(u))
  mesh.name='Xi’an Tang district'
  root.add(mesh)
}
