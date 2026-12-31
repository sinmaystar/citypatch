import {Masonry} from '../heritage/mesh.js'
import {finish} from '../heritage/finishes.js'
import {planting} from './planting.js'
import {border} from './groves.js'
import {Patches} from './surface.js'
import {coping} from './coping.js'
import {banks} from './banks.js'
import {balustrade} from './balustrade.js'
import {censer} from './censer.js'
import {enclosure} from './enclosure.js'

export function drawPrecinct(root,data,tile,level,u){
  const shell=new Masonry(level),yards=new Patches(data,level)
  for(const {kind,item} of data.cien.tiles.get(tile.id)){
    if(kind==='plot'){
      yards.plot(item)
      const grove=item.kind==='forest'&&item.top>4705&&item.bottom<4744&&item.left>1481&&item.right<1543
      if(item.kind==='flowerbed'||item.kind==='hedge'||border(item)||grove)planting(root,shell,item,data,u)
      if(item.kind==='pond')banks(shell,item,data.cien)
      if(item.kind==='basin')coping(shell,yards,item)
    }else if(kind==='balustrade')balustrade(shell,item)
    else if(kind==='censer')censer(shell,item)
    else enclosure(shell,item)
  }
  if(shell.used)root.add(shell.mesh(finish(u)))
  yards.put(root,u)
}
