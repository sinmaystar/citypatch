import {Masonry} from '../heritage/mesh.js'
import {material,M} from './finishes.js'
import {gymnasium} from './gym.js'
import {aquatics} from './aquatics.js'
import {booth,annex} from './gatehouse.js'
import {trail,disc,seat,lamp,practice,waypost} from './paths.js'
import {conservatory,pavilion} from './pavilions.js'
import {reedBed,lotus,egret} from './marsh.js'
import {curvedBench} from './terraces.js'
import {birdHide} from './hide.js'
import {walkway,marker} from './timbers.js'
import {archBridge} from './ribs.js'
import {yuanshuo} from './suspension.js'
import {academy} from './academy.js'
import {cloudHouse,operaHouse} from './shells.js'
import {pagoda} from './pagoda.js'
import {bowl} from './bowl.js'
import {flower} from './flower.js'
import {steps,ramp,concourse} from './concourse.js'

export function drawChanba(root,data,tile,level,uniforms){
  const batch=new Masonry(level),paving=[]
  for(const site of data.chanba.tiles.get(tile.id)){
    const f=batch.facade(site),start=batch.used
    switch(site.kind){
    case 'trail':trail(f,site);break
    case 'crescent':curvedBench(f,site);break
    case 'disc':disc(f,site);break
    case 'seat':seat(f,site);break
    case 'lamp':lamp(f,site);break
    case 'waypost':waypost(f,site);break
    case 'practice':practice(f,site,data);break
    case 'greenhouse':conservatory(batch,site,root,uniforms);break
    case 'pavilion':pavilion(f);break
    case 'egret':egret(f);break
    case 'reed':reedBed(f,site);break
    case 'lotus':lotus(f,site);break
    case 'marker':marker(f,site);break
    case 'hide':birdHide(f);break
    case 'walkway':walkway(f,site);break
    case 'median':
      f.box(0,-.077,0,2.48,.276,.843,M.concrete)
      f.box(0,.199,0,2.23,.036,.676,M.dark)
      break
    case 'baliuLight':
      f.rod([0,-.17,0],[0,10.6,0],.123,M.white,7,.078)
      for(const sign of [-1,1]){
        f.rod([0,10.31,0],[0,11.454,sign*.739],.069,M.white,6)
        f.rod([0,11.454,sign*.739],[0,11.691,sign*1.92],.061,M.white,6)
        f.box(0,11.572,sign*1.984,.386,.19,.869,M.alu)
        f.box(0,11.524,sign*1.984,.36,.055,.737,M.light)
      }
      break
    case 'guangyun':archBridge(f,site);break
    case 'suspension':yuanshuo(f,site);break
    case 'academy':academy(f);break
    case 'cloud':cloudHouse(f);break
    case 'opera':operaHouse(f);break
    case 'tower':pagoda(batch,site,root,uniforms);break
    case 'gym':gymnasium(f);break
    case 'pool':aquatics(batch,site);break
    case 'booth':booth(f,site);break
    case 'annex':annex(f,site);break
    case 'stadium':bowl(f);flower(f);concourse(batch,site,root);break
    case 'landing':f.box(0,-1.18,0,site.w,1.22,site.d,M.alu);break
    case 'ramp':ramp(f,site);break
    case 'stair':steps(f,site);break
    }
    if(site.kind==='trail'||site.kind==='disc')paving.push([start,batch.used])
  }
  if(batch.used){
    const mesh=batch.mesh(material(uniforms))
    data.chanba.lighting.apply(mesh.geometry,paving)
    mesh.name='Chanba'
    root.add(mesh)
  }
}
