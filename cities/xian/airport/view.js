import {Pier} from './mesh.js'
import {wing,hall,fascia} from './hall.js'
import {hub,pickup,walkway,planter} from './frontage.js'
import {stand} from './airliner.js'
import {terminalFinish} from './material.js'

export function drawAirport(root,data,tile,level,u){
  const section=data.airport.tiles.get(tile.id)
  if(!section)return
  const batch=new Pier(level)
  for(const site of section.wings){
    wing(batch,site)
    if(level>0)fascia(batch,site)
  }
  for(const site of section.halls){
    hall(batch,site)
    pickup(batch,site)
  }
  for(const site of section.hubs)hub(batch,site)
  for(const path of section.walks)walkway(batch,path)
  for(const gate of section.docks)stand(batch,gate)
  for(const bed of section.beds)planter(batch,bed)
  if(!batch.indices.length)return
  batch.put(root,terminalFinish(u,data.airport.halls),level)
  root.children.at(-1).name='Xianyang passenger halls and stands'
}
