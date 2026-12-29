import {Masonry} from '../heritage/mesh.js'
import {museumFinish,glazing,P} from './finishes.js'
import * as architecture from './architecture.js'
import * as gardens from './gardens.js'
import {lion,winged} from './carving.js'
import * as galleries from './galleries.js'
import {roof} from './roofs.js'
import {gate} from './entrance.js'
import {display} from './exhibits.js'

const draw={...architecture,...gardens,...galleries,lion,winged,display,roof,gate}
const interior=new Set(['display','lion','counter','screen','panorama','bench','capital'])
const fixtures=new Set(['display','lion','counter','screen','panorama','bench','pillar'])

function shade(batch,site){
  const spread=Math.min(.89,site.h*.22)
  for(let i=0;i<4;i++){
    const g=batch.facade(site,i)
    const a=g.frame.w*.5,b=g.frame.d*.5
    const y=.009,c=a+spread,d=b+spread
    g.quad(P.inkShadow,[-c,y,d],[c,y,d],[a-.095,y,b-.095],[-a+.095,y,b-.095])
  }
}

export function drawMuseums(root,data,tile,level,u){
  const parts=data.museums.tiles.get(tile.id)
  if(!parts)return
  const batch=new Masonry(level)
  batch.data=data
  batch.lights=root.userData.emitters??=[]
  if(level===2)batch.glass=new Masonry(level)
  for(const part of parts){
    if(level<2&&interior.has(part.kind))continue
    draw[part.kind](batch,part)
    if(level===2&&fixtures.has(part.kind))shade(batch.glass,part)
  }
  if(!batch.used)return
  const mesh=batch.mesh(museumFinish(u))
  mesh.name='Xi’an museums'
  root.add(mesh)
  if(batch.glass?.used){
    const panel=batch.glass.mesh(glazing(u))
    panel.name='Xi’an museum glass'
    panel.castShadow=panel.receiveShadow=false
    root.add(panel)
  }
}
