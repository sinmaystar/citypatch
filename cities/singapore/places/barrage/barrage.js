import {installBarragePlan} from './barrage-plan.js'
import {rise,installLawn,court} from './barrage-lawn.js'
import {bridge} from './barrage-bridge.js'
import {picnic} from './barrage-picnic.js'
import {anchorage,bankside,harbourside} from './barrage-gardens.js'
import {Terrace} from './barrage-finish.js'
export function installBarrage(sg){
 const info=installBarragePlan(sg)
 if(!info)return
 installLawn(sg,info)
 info.edge=bankside
 anchorage(sg,info)
 info.lawnTile=sg.tile(-1256,-617).id
 info.bridgeTile=sg.tile(-1050,-707).id
}
export function barrageTile(root,sg,tile,level){
 const b=sg.barrage
 if(!b||tile.id!==b.lawnTile&&tile.id!==b.bridgeTile)return
 const k=new Terrace(sg)
 if(tile.id===b.bridgeTile)bridge(k,b,level)
 if(tile.id===b.lawnTile){
   rise(k,b,level)
   court(k,level)
   harbourside(k,level)
   if(level)picnic(k,level)
 }
 k.put(root,'Marina Barrage • public spiral lawn, shade sails and cycleway',level>0)
}
