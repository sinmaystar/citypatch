import {wayfinding} from './mandai-signs.js'
import {guestWings} from './mandai-hotel.js'
import {installLookouts,lookoutTiles} from './mandai-lookouts.js'
import {piers} from './mandai-piers.js'
import {reserveBuildings} from './mandai-buildings.js'
export function openMandai(sg){
 const f=sg.ways[44766]
 if(f?.name==='Mandai Boardwalk')f.flags&=~2
 const nature=sg.ways[39856]
 if(nature?.name==='Nature Walk Trail')nature.flags&=~2
}
export function installMandai(sg,sites,deckY){
 const look=installLookouts(sg,sites)
 const hotel=guestWings(sg)
 const docks=piers(sg,deckY)
 const reserve=reserveBuildings(sg,new Set(docks?[24899,25739,26690]:[]))
 const prev=sg.plazaY
 sg.plazaY=(x,z,up=Infinity)=>{
   if(x< -9270&&x> -10366&&z< -13750&&z> -14793){
     const deck=hotel?.surface(x,z,up)??docks?.surface(x,z,up)??look(x,z,up)
     if(deck!=null)return deck
   }
   return prev?.(x,z,up)
 }
 sg.mandai={sites,reserve,docks,hotel,clear(x,z){
    return z< -14546&&x< -9910&&hotel?.clear(x,z)||docks?.clear(x,z)||sites.some(q=>(x-q.x)**2+(z-q.z)**2<8.02**2)||reserve.clear(x,z)
 }}
}
export function mandaiTile(root,sg,tile,k,d,level){
 if(!sg.mandai||tile.x< -10624||tile.x> -9120||tile.z< -15040||tile.z> -13610)return
 wayfinding(root,k,tile,sg.mandai,level)
 lookoutTiles(tile,k,d,sg,level)
 sg.mandai.reserve.draw(tile,k,level)
 sg.mandai.hotel?.draw(tile,k,d,level)
 sg.mandai.docks?.draw(tile,k,d,level)
}
