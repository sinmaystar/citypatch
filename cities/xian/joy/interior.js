import {tenant} from './stock.js'
import {shopfront} from './displays.js'
import {ShapeUtils,Vector2} from 'three'
import {frame} from '../zhonglou/architecture.js'
import {M} from '../mall/material.js'
import {amphitheatre} from './amphitheatre.js'
import {balustrade,escalator} from '../mall/gallery.js'
import {levels,street,terrace,roof,lift,canopy,rim,basement} from './decks.js'
import {ink,screen,soffit,wood} from './surfaces.js'
import words from './lettering.json' with {type:'json'}

const {ceil,min}=Math

function triangulate(m,ring,holes,y,top,bottom){
  const vector=([x,z])=>new Vector2(x,z)
  const outline=ring.map(vector),wells=holes.map(h=>h.map(vector))
  const points=[outline,...wells].flat()
  const at=(i,h)=>[points[i].x,h,points[i].y]
  for(const [a,b,c] of ShapeUtils.triangulateShape(outline,wells)){
    if(top)m.quad(top,at(a,y),at(b,y),at(c,y),at(c,y))
    if(bottom)m.quad(bottom,at(a,y-.48),at(c,y-.48),at(b,y-.48),at(b,y-.48))
  }
}

export function decks(batch,site,near){
  const m=frame(batch,0,0,0)
  const {top,dome,garden,floors}=site
  for(const f of [top,dome,garden]){
    triangulate(m,f.ring,f.holes,f.y,f===dome?M.skylight:M.roof,near?f===dome?M.skylight:M.ceiling:null)
  }
  for(const f of floors){
    if(!near&&f.y<terrace)continue
    triangulate(m,f.ring,f.holes,f.y,f.y===terrace?M.street:M.floor,f.y>basement?M.ceiling:null)
    if(!near)continue
    for(const hole of f.holes)for(const edge of rim(hole)){
      const b=frame(batch,edge.x,f.y,edge.z,edge.angle)
      const w=edge.span/2
      b.wall(-w,-.48,w,.008,0,M.fascia,undefined,[.57,.57,1,1])
      b.wall(-w,-.368,w,-.337,.016,M.cove)
      b.wall(-w,-.11,w,-.085,.012,M.steel)
    }
  }
  if(!near)return
  for(let i=-3;i<=3;i++){
    const x=1279.5+i*3.479
    m.box(x,roof-.721,4753.875,.117,.612,27.39,M.ivory)
    m.box(x,roof-1.661,4753.875,.129,.129,26.761,M.column)
    for(let j=0;j<12;j++){
      const z=4740.6+j*2.205
      const a=roof-.671,b=roof-1.599
      m.rod([x,j%2?a:b,z],[x,j%2?b:a,z+2.205],.063,M.column,5,.063,false)
    }
  }
  for(const wall of rim(site.lower)){
    const b=frame(batch,wall.x,basement,wall.z,wall.angle)
    const h=street-basement
    b.wall(-wall.span/2,0,wall.span/2,h,0,M.column)
  }
}

function showcase(batch,clear,edge,index,f,seed){
  const m=frame(batch,edge.x,f,edge.z,edge.angle)
  const h=levels[index+1]-f-.48,w=edge.span/2
  const count=ceil(2*w/9.6),width=2*w/count
  const style=[M.dark,M.champagne,wood,M.ivory,M.brass,M.board]
  m.wall(-w,0,w,.15,0,M.board)
  for(let j=0;j<count;j++){
    const i=seed+13*index+j
    const x=width*(j+.5)-w,r=width/2
    const base=style[i%style.length]
    const lintel=h-.94
    const shop=tenant(i,edge.x+x*Math.cos(edge.angle),edge.z+x*Math.sin(edge.angle),index)
    shopfront(m,clear,x,width,lintel,i,shop)
    m.wall(x-r,lintel,x+r,h,.1,base)
    m.wall(x-r,lintel-.053,x+r,lintel,.112,M.cove)
    m.wall(x-r,0,x-r+.15,h,.135,M.steel)
    if(width<2.9)continue
    const text=shop.name
    const pale=base===M.ivory||base===M.champagne
    ink(m,text,x,lintel+.21,.127,min(text.length*.55,width*.74),.476,pale?0x251e18:0xfff2d8,pale?.44:1.85)

  }
}

function liftDoors(m,i,y){
  const {x,z,d,w}=lift
  m.box(x,y,z,w,levels[i+1]-y,d,M.column)
  const v=z+d/2
  m.box(x,y,v,2.24,2.84,.16,M.charcoal)
  for(const s of [-1,1]){
    m.box(x+s*.474,y,v+.073,.934,2.49,.063,M.steel)
    m.wall(x+s*.84,y,x+s*.87,y+2.49,v+.107,M.alloy)
    m.box(x+s*1.092,y,v+.076,.047,2.84,.037,M.cove)
  }
  ink(m,'lift',x,y+2.99,v+.023,1.321,.24,0x19181b,.46)
  ink(m,words.level[i],x,y+2.563,v+.086,.39,.192)
  m.box(x+1.34,y+1.14,v+.04,.16,.414,.09,M.edge)
  for(const offset of [1.24,1.428])m.wall(x+1.314,y+offset,x+1.366,y+offset+.052,v+.097,M.white)
}

export function interiors(batch,clear,site){
  const m=frame(batch,0,0,0),g=frame(clear,0,0,0)
  for(const f of site.runs)escalator(m,g,f,M.fascia)
  amphitheatre(batch,site)
  for(const f of site.rails)if(!f.parapet)balustrade(batch,clear,f)
  for(let i=1;i<=4;i++){
    const y=levels[i]
    liftDoors(m,i,y)
  }
  const [l,t,r,b]=canopy
  m.box((l+r)/2,roof-.974,(t+b)/2,r-l+.21,.482,b-t+.24,soffit)
  m.floor(l,t,r,b,roof-.984,screen)
  for(const z of [t-.195,b+.195])m.box((l+r)/2,roof-1.16,z,r-l+.38,.49,.18,M.mirror)
  for(const x of [l+.24,r-.24]){
    m.box(x,roof-1.12,(t+b)/2,.173,.44,b-t+.41,M.steel)
  }
  for(const {x,z,y} of site.floors.map(f=>({x:1322,z:4769.35,y:f.y}))){
    if(y<street||y>=terrace)continue
    m.box(x,y+3.16,z,7.9,.66,.108,M.board)
    ink(m,'down',x,y+3.35,z+.071,3.66,.283)
  }
  for(const [x,z] of [[1335,4787.4],[1388,4738.7],[1371.7,4693.4]]){
    m.box(x,street+3.51,z,6.871,.79,.108,M.edge)
    ink(m,'terrace',x,street+3.742,z+.072,4.02,.346)
    for(const s of [-2.6,2.6])m.box(x+s,street+4.29,z,.049,.49,.047,M.edge)
  }
}

export function* stalls(batch,clear,site,i){
  if(i===0){
    for(const [k,ring] of site.arcade.entries())for(const [j,wall] of rim(ring).entries()){
      showcase(batch,clear,wall,0,basement,103+19*k+5*j)
      yield
    }
    return
  }
  for(const {walls,index,top} of site.stores){
    if(levels[i]>=top)continue
    for(const [j,wall] of walls.entries())showcase(batch,clear,wall,i,levels[i],19*index+5*j)
    yield
  }
}
