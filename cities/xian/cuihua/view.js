import {pavilion} from './pavilion.js'
import {quay} from './quay.js'
import {cottage} from './houses.js'
import {granite} from './facets.js'
import {craft} from './boats.js'
import {boatSign} from './moorings.js'
import {batter,dam} from './dam.js'
import {Masonry} from '../heritage/mesh.js'
import {finishTrail} from './finishes.js'
import {boardwalk} from './boardwalk.js'
import {barrier,roadWall} from './revetments.js'
import {summit,trailSign} from './summit.js'

export function drawCuihua(root,data,tile,level,uniforms){
  const sites=data.cuihua.tiles.get(tile.id)
  if(!sites||level< -2)return
  const batch=new Masonry(level)
  for(const site of sites){
    const f=batch.facade(site)
    if(site.kind==='rock')granite(f,site)
    if(level< -1)continue
    if(site.kind==='cottage')cottage(f,site)
    if(site.kind==='pavilion')pavilion(f)
    if(site.kind==='quay')quay(f,site)
    if(site.kind==='boatSign')boatSign(f)
    if(site.kind==='apron')batter(f,site)
    if(site.style==='dam')dam(f,site)
    if(site.kind==='pedal'||site.kind==='launch'||site.kind==='passenger')craft(f,site)
    if(site.kind==='deck'||site.kind==='stair')boardwalk(f,site,data)
    if(site.kind==='wall'&&level>=0)roadWall(f,site)
    if(site.kind==='barrier'&&level>=0)barrier(f,site)
    if(site.kind==='marker'||site.kind==='ribbons')summit(f,site)
    if(site.kind==='plaque'||site.kind==='cave')trailSign(f,site)
  }
  if(batch.used){
    const mesh=batch.mesh(finishTrail(uniforms))
    mesh.name='Cuihua lakes and trails'
    root.add(mesh)
  }
}
