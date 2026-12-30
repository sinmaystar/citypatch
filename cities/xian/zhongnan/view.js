import {paint} from '../heritage/finishes.js'
import {granite} from '../cuihua/facets.js'
import {hall,shelter,screen,drum,gazebo} from './halls.js'
import {gate,arch,lion,bastion,trestle} from './portals.js'
import {rail,stair} from './rails.js'
import {Masonry} from '../heritage/mesh.js'
import {finishTrail} from '../cuihua/finishes.js'
import {boardwalk} from '../cuihua/boardwalk.js'
import {P,finish} from './finishes.js'
import {verge,parking} from './verge.js'
import {enclosure,portal} from './brickgate.js'
import {canes} from './bamboo.js'
import {marker,basin} from './ceramics.js'
import {pagoda,timberGate} from './pagoda.js'
import {mast} from './mast.js'
import {house} from './houses.js'

const quartz=[0xdfc9ad,0xb9afa1,0xcabda6].map((rgb,i)=>paint(rgb,0,6,.038,7+i))

function cliff(f,site){
  const {cols,rows,step,cells,levels,shades,tones}=site
  function at(k){
    return [(k%cols-cols*.5)*step,levels[k],(Math.floor(k/cols)-rows*.5)*step]
  }
  for(const k of cells){
    f.quad(quartz[tones[k]],at(k+cols),at(k+cols+1),at(k+1),at(k),[1,2,1,2],
      [shades[k+cols],shades[k+cols+1],shades[k+1],shades[k]])
  }
}

function terrace(batch,site){
  const {w,d,depth,foundation}=site
  const tier=foundation!=null
  for(let i=0;i<4;i++){
    const f=batch.facade(site,i)
    const a=f.frame.w*.5,b=f.frame.d*.5
    const wall=tier?depth>4&&i===2?P.brick:P.rust:P.wall
    f.wall(-a,-depth,a,-.17,b,wall,[-a,-depth,a,-.17],[.56,.53,.86,.85])
    if(tier&&depth>1){
      const n=Math.round(2*a/2.73)
      f.box(0,-.527,b,2*a+.064,.32,.324,P.oxblood)
      f.wall(-a,-.481,a,-.234,b+.167,P.vine,[0,0,n,1])
      if(f.level>=1)for(let j=0;j<=n;j++){
        f.box(a*(2*j/n-1),-depth,b,.221,depth-.334,.217,P.rust)
      }
    }
  }
  const f=batch.facade(site)
  f.box(0,-.17,0,w+.16,.16,d+.16,P.stone)
  if(tier)f.floor(-w/2,-d/2,w/2,d/2,-depth,P.larch)
  f.floor(-w/2,-d/2,w/2,d/2,0,P.paving,[0,0,w,d])
}

export function drawZhongnan(root,data,tile,level,uniforms){
  const sites=data.zhongnan.tiles.get(tile.id)
  if(!sites||level< -2)return
  const batch=new Masonry(level),paths=new Masonry(level)
  // A cut between grid nodes can stand metres above the two terrain
  // triangles seen from below. Extend each footing into those triangles.
  const bed={land:(x,z)=>data.zhongnan.soil(x,z)}
  for(const site of sites){
    if(site.kind==='escarpment')cliff(paths.facade(site),site)
    if(site.kind==='rock')granite(paths.facade(site),site)
    if(site.kind==='terrace')terrace(batch,site)
    if(site.kind==='house'&&level>=-1)house(batch,site)
    if(site.kind==='mast')mast(batch.facade(site))
    if(site.kind==='portal')portal(batch.facade(site))
    if(site.kind==='enclosure')enclosure(batch.facade(site),site)
    if(site.kind==='pagoda')pagoda(batch,site)
    if(site.kind==='timberGate')timberGate(batch,site)
    if(site.kind==='hall')hall(batch,site)
    if(site.kind==='gazebo')gazebo(batch.facade(site),site)
    if(site.kind==='shelter')shelter(batch,site)
    if(site.kind==='gate')gate(batch,site)
    if(site.kind==='bastion')bastion(batch.facade(site),site)
    if(site.kind==='trestle'&&level>=0)trestle(batch.facade(site))
    if(level< -1)continue
    if(site.kind==='arch')arch(batch.facade(site))
    if(site.kind==='rail')rail(batch.facade(site),site)
    if(level<0)continue
    if(site.kind==='marker')marker(batch.facade(site))
    if(site.kind==='canes'&&level>0)canes(batch.facade(site),site)
    if(site.kind==='basin')basin(batch.facade(site),site)
    if(site.kind==='lion')lion(batch.facade(site),site)
    if(site.kind==='screen')screen(batch.facade(site))
    if(site.kind==='drum')drum(batch.facade(site))
    if(site.kind==='court')parking(batch.facade(site),site)
    if(site.kind==='verge')verge(batch,site,data)
    if(site.style==='steps')stair(batch.facade(site),site)
    else if(site.kind==='deck'||site.kind==='stair')boardwalk(paths.facade(site),site,bed)
  }
  for(const [group,material,name] of [[paths,finishTrail,'trails'],[batch,finish,'terraces']]){
    if(!group.used)continue
    const mesh=group.mesh(material(uniforms))
    mesh.name='Nanwutai '+name
    root.add(mesh)
  }
}
