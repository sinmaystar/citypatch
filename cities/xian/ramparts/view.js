import {drawStreetPlate} from './street-plate.js'
import {westFixtures} from './west-standards.js'
import {barrier} from './hall-approach.js'
import {jade} from './jade.js'
import {facilities} from './facilities.js'
import {key} from '../../../src/engine/survey/data.js'
import {Stonework} from './materials.js'
import {platformTop} from './southwest.js'
import {monument} from './drum.js'
import {drawbridge} from './hoist.js'
import {margin,paving,directionSign,streetLantern,courtStandard,crestFixture} from './walls.js'
import {plaza} from './esplanade.js'
import {arrival} from './entry.js'
import {promenade} from './promenade.js'
import {revetment} from './moat.js'
import {archedDeck} from './stone-arches.js'
import {column} from './columns.js'
import {garden} from './parterres.js'
import {podium,sideSteps} from './terrace.js'
import {tower} from './towers.js'
import {forecourt} from './square.js'
import names from './inscriptions.json' with {type:'json'}

export function drawRamparts(root,data,tile,level,uniforms){
 const pieces=data.ramparts.tiles.get(key(tile.x/256,tile.z/256))
 if(!pieces)return
 const k=new Stonework(level)
 for(const piece of pieces){
  switch(piece.kind){
   case 'standards':westFixtures(k,piece);break
   case 'barrier':barrier(k,piece.y);break
   case 'jade':jade(k,data,piece);break
   case 'facilities':facilities(k,piece);break
   case 'esplanade':plaza(k,piece);break
   case 'terrace':podium(k,piece);break
   case 'sideSteps':sideSteps(k,piece);break
   case 'column':column(k,piece);break
   case 'lawn':case 'hedge':case 'panel':case 'notice':garden(k,piece);break
   case 'roadBridge':archedDeck(k,piece);break
   case 'bank':revetment(k,piece);break
   case 'promenade':promenade(k,piece);break
   case 'entry':arrival(k,piece);break
   case 'forecourt':forecourt(k,data,piece);break
   case 'lantern':streetLantern(k,piece);break
   case 'streetPlate':drawStreetPlate(k,data,piece);break
   case 'crestFixture':crestFixture(k,piece);break
   case 'standard':courtStandard(k,piece);break
   case 'guide':directionSign(k,piece,names.climb);break
   case 'screen':monument(k,piece);break
   case 'angle':platformTop(k,piece);break
   case 'edge':margin(k,data,piece);break
   case 'tower':tower(k,piece);break
   case 'drawbridge':drawbridge(k,piece);break
   default:paving(k,data,piece)
  }
 }
 k.mount(root,uniforms)
}
