import {Masonry} from '../heritage/mesh.js'
import {material,M} from './finishes.js'
import {bowl} from './bowl.js'
import {flower} from './flower.js'
import {steps,ramp,concourse} from './concourse.js'

export function drawChanba(root,data,tile,level,uniforms){
  const batch=new Masonry(level)
  for(const site of data.chanba.tiles.get(tile.id)){
    const f=batch.facade(site)
    switch(site.kind){
    case 'stadium':bowl(f);flower(f);concourse(batch,site,root);break
    case 'landing':f.box(0,-1.18,0,site.w,1.22,site.d,M.alu);break
    case 'ramp':ramp(f,site);break
    case 'stair':steps(f,site);break
    }
  }
  if(batch.used){
    const mesh=batch.mesh(material(uniforms))
    mesh.name='Chanba'
    root.add(mesh)
  }
}
