import {glassPool,courtHut,approach} from './plaza.js'
import {ideogram} from './ideogram.js'
import {watch} from './watch.js'
import {stillWater} from './stillwater.js'
import {eastwalk,eastPier,eastSign} from './eastwalk.js'
import {arcade} from './arcade.js'
import {stoneLantern,herbal} from './planters.js'
import {atrium} from './atrium.js'
import {vanzhong} from './prism.js'
import {foldedGlass,windowGlass} from './glass.js'
import {changguan} from './changguan.js'
import {courtseat} from './courtseat.js'
import {inlet,inletTablet} from './archaeology.js'
import {yuejiang} from './yuejiang.js'
import {nelumbo} from './nelumbo.js'
import {landing,pedalo} from './marina.js'
import {boulder,reeds} from './marsh.js'
import {rotunda} from './rotunda.js'
import {helang} from './helang.js'
import {bamboo,skiff} from './skiff.js'
import {nightWall} from './stars.js'
import {sancai,apricot} from './orchard.js'
import {salon} from './salon.js'
import {pad} from './pads.js'
import {barge} from './dragon.js'
import {StreetLights} from '../streets/lighting.js'
import {Masonry} from '../heritage/mesh.js'
import {tangFinish} from './material.js'
import {hall,shop,wing,stall} from './halls.js'
import {paving} from './floor.js'
import {lamp,tree} from './standards.js'
import {courtLink,courtStall,courtWing,coveredDoor} from './courtfront.js'
import {sidelights} from './sidelights.js'
import {lightGallery,serviceHall,wallTree} from './squarewatch.js'
import {squareLamp,squareTree,sluice,springs} from './channel.js'
import {reflections} from './daylight-pool.js'
import {sprays} from './sprays.js'
import {stage} from './tuanhua.js'
import {pavilion,gate,step} from './lanterns.js'
import {fountain,festoon,portal} from './festival.js'
import {rider} from './zhenguan.js'
import {monument} from './sculpture.js'
import {walkway} from './walkview.js'
import {gardenLamp,chamber,stair} from './timber.js'
import {gatehouse,flowerBed,standard,arches} from './gatehouse.js'
import {cascade} from './cascade.js'
import {mirror} from './mirrors.js'
import {lotus} from './lotus.js'
import {floating,fan} from './afloat.js'

const draw={glassPool,courtHut,approach,ideogram,watch,
  eastwalk,eastPier,eastSign,vanzhong,atrium,arcade,stoneLantern,herbal,changguan,courtseat,inlet,inletTablet,yuejiang,nelumbo,landing,pedalo,boulder,reeds,
  rotunda,helang,bamboo,skiff,nightWall,apricot,sancai,salon,pad,barge,cascade,gatehouse,flowerBed,standard,arches,
  mirror,lotus,gardenLamp,chamber,stair,walkway,floating,fan,hall,shop,wing,stall,
  courtLink,courtStall,courtWing,coveredDoor,lightGallery,wallTree,serviceHall,
  squareLamp,squareTree,sluice,springs,paving,lamp,tree,pavilion,gate,stage,step,monument,rider,fountain,festoon,portal}

export function drawTang(root,data,tile,level,u){
  const sites=data.tang.tiles.get(tile.id)
  if(!sites)return
  const batch=new Masonry(level)
  batch.data=data
  batch.district=data.tang
  batch.crowns=new StreetLights()
  batch.lights=root.userData.emitters??=[]
  if(sites.some(s=>s.kind==='vanzhong'||s.kind==='atrium'||s.kind==='arcade'))batch.towers=new Masonry(level)
  if(sites.some(s=>s.kind==='glassPool'))batch.mirror=new Masonry(level)
  if(level===2&&sites.some(p=>p.kind==='shop'||p.kind==='courtWing'))batch.panes=new Masonry(level)
  if(sites.some(p=>p.kind==='springs')){
    batch.pool=new Masonry(level)
    batch.origins=[]
    batch.streams=[]
  }
  for(const site of sites)draw[site.kind](batch,site)
  if(batch.heads)sidelights(root,batch.heads,u)
  if(batch.pool?.used){
    reflections(root,batch,u)
    sprays(root,batch,u)
  }
  if(batch.panes?.used){
    const mesh=batch.panes.mesh(windowGlass(u))
    mesh.name='Qujiang exhibition windows'
    mesh.castShadow=mesh.receiveShadow=false
    root.add(mesh)
  }
  if(batch.mirror?.used){
    const mesh=batch.mirror.mesh(stillWater(u))
    mesh.name='Xi’an Imperial Garden mirror pool'
    mesh.castShadow=false
    mesh.receiveShadow=false
    root.add(mesh)
  }
  if(batch.towers?.used){
    const mesh=batch.towers.mesh(foldedGlass(u))
    mesh.name='Xi’an Vanzhong International'
    root.add(mesh)
  }
  if(!batch.used)return
  const mesh=batch.mesh(tangFinish(u))
  mesh.name='Xi’an Tang district'
  root.add(mesh)
  if(batch.crowns.size.length)batch.crowns.draw(root,u)
}
