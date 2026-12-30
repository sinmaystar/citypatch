import {Masonry} from '../heritage/mesh.js'
import {finish} from '../heritage/finishes.js'
import {Patches} from './surface.js'
import {balustrade} from './balustrade.js'
import {enclosure} from './enclosure.js'

export function drawPrecinct(root,data,tile,level,u){
  const shell=new Masonry(level),yards=new Patches(data,level)
  for(const {kind,item} of data.cien.tiles.get(tile.id)){
    if(kind==='plot')yards.plot(item)
    else if(kind==='balustrade')balustrade(shell,item)
    else enclosure(shell,item)
  }
  if(shell.used)root.add(shell.mesh(finish(u)))
  yards.put(root,u)
}
