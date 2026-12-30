import {Masonry} from '../heritage/mesh.js'
import {finishTrail} from '../cuihua/finishes.js'
import {boardwalk} from '../cuihua/boardwalk.js'
import {P,finish} from './finishes.js'
import {verge,parking} from './verge.js'
import {house} from './houses.js'

function terrace(batch,site){
  const {w,d,depth}=site
  for(let i=0;i<4;i++){
    const f=batch.facade(site,i)
    const a=f.frame.w*.5,b=f.frame.d*.5
    f.wall(-a,-depth,a,-.17,b,P.wall,[-a,-depth,a,-.17],[.56,.53,.86,.85])
  }
  const f=batch.facade(site)
  f.box(0,-.17,0,w+.16,.16,d+.16,P.stone)
  f.floor(-w/2,-d/2,w/2,d/2,0,P.paving,[0,0,w,d])
}

export function drawZhongnan(root,data,tile,level,uniforms){
  const sites=data.zhongnan.tiles.get(tile.id)
  if(!sites||level< -2)return
  const batch=new Masonry(level),paths=new Masonry(level)
  for(const site of sites){
    if(site.kind==='terrace')terrace(batch,site)
    if(site.kind==='house'&&level>=-1)house(batch,site)
    if(level<0)continue
    if(site.kind==='court')parking(batch.facade(site),site)
    if(site.kind==='verge')verge(batch,site,data)
    if(site.kind==='deck'||site.kind==='stair')boardwalk(paths.facade(site),site,data)
  }
  for(const [group,material,name] of [[paths,finishTrail,'trails'],[batch,finish,'terraces']]){
    if(!group.used)continue
    const mesh=group.mesh(material(uniforms))
    mesh.name='Nanwutai '+name
    root.add(mesh)
  }
}
