import {lakeside,pathEdges} from './botanic-bank.js'
import {flotilla} from './botanic-birds.js'
import {bandstand} from './botanic-bandstand.js'
import {shelter,swans} from './botanic-swan.js'
import {concert} from './botanic-stage.js'
import {horticulture} from './botanic-glass.js'
import {cultivated,horticulturalBeds} from './botanic-garden.js'
import {Lodge} from '../mandai/mandai-finish.js'
const {abs}=Math
export function installBotanic(sg,root){
 if(sg.botanic||sg.buildings[116853]?.name!=='Shaw Foundation Symphony Stage')return
 const band=bandstand(sg),lake=shelter(sg),stage=concert(sg)
 const sites=[band,lake,stage,swans(),
   horticulture(sg,116854,-7511,-4274,true),
   horticulture(sg,116863,-7516,-4235),
   horticulture(sg,116864,-7546,-4230)]
 const planting=horticulturalBeds(sg)
 stage.plant(planting.beds)
 lakeside(sg,'Swan Lake',planting.beds,sites)
 lakeside(sg,'Symphony Lake',planting.beds,sites)
 pathEdges(sg,sites,[217786,217787,217789,217790,217793,217794,202332,202333,202344,208102])
 for(const q of sites)q.id=sg.tile(q.p.x,q.p.z).id
 const prev=sg.plazaY
 sg.plazaY=(x,z,up=Infinity)=>{
   if(x> -7471&&x< -7277&&z> -4304&&z< -3562){
      const v=z< -4254?stage.floorY(x,z,up):
         abs(z+3912.614)<5.86?band.floorY(x,z,up):
         z> -3579?lake.floorY(x,z,up):undefined
      if(v!=null)return v
   }
   return prev?.(x,z,up)
 }
 sg.botanic={sites,move:flotilla(sg,root),clear:cultivated,...planting}
}
export function botanicTile(root,sg,tile,level){
 if(!sg.botanic||tile.x< -7800||tile.x> -7194||tile.z< -4570||tile.z> -3440)return
 let k
 for(const q of sg.botanic.sites)if(q.id===tile.id)q.model(k??=new Lodge(sg),level)
 k?.put(root,'Singapore Botanic Gardens • Bandstand, Swan Lake and Symphony Stage',level>0)
}
