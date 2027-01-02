import {contains,ringContains} from '../../engine/survey/data.js'
import {random,spotSeed} from '../../engine/sampling.js'
import {paneBounds,wallPosition} from '../../engine/destruction/structure-layout.js'
import {hash} from '../structures/kit.js'

const {ceil,floor,max,min}=Math

function windows(plan,edge,y){
  const panes=[]
  const width=edge.width/edge.bays
  for(let i=0;i<edge.bays;i++){
    // A frontage can carry one wide residential window, two stone bays
    // or three individual panes in a shop or curtain wall.
    for(const u of [.19,.52,.81]){
      const pane=paneBounds(plan,edge,(i+u)*width,y)
      if(pane&&panes.at(-1)?.left!==pane.left)panes.push(pane)
    }
  }
  return panes
}

function glazing(face,back,pane){
  const {left:l,right:r,bottom:b,top:t}=pane
  const bar=b+(t-b)*.69
  face(0x394146,l-.06,r+.06,b-.083,t+.066,back-.018)
  face(0x627a84,l,r,b,bar-.025,back-.024)
  face(0x99acb2,l,r,bar+.026,t,back-.024)
  face(0xa9b0aa,l-.05,r+.05,b-.115,b-.054,back-.034)
  const n=ceil((r-l)/1.08)
  for(let i=1;i<n;i++){
    const x=l+(r-l)*i/n
    face(0x465051,x-.024,x+.024,b,t,back-.032)
  }
}

// Clip the back wall, sill and glazing to the very same surviving pieces
// as the exterior. No second cutout or intact glass remains in an opening.
function lining(kit,plan,piece,base,ceiling,panes){
  const {edge,left,right,y,top}=piece
  if(y>=ceiling||top<base)return
  const back=-plan.thickness
  const face=(color,l,r,lo,hi,z)=>{
    lo=max(lo,y);hi=min(hi,top)
    l=max(l,left);r=min(r,right)
    if(hi-lo<.01||r-l<.008)return
    kit.face(color,wallPosition(edge,r,lo,z),wallPosition(edge,l,lo,z),
      wallPosition(edge,l,hi,z),wallPosition(edge,r,hi,z))
  }
  face(0x59605e,left,right,base-.2,base+.93,back-.011)
  face(0x363a38,left,right,base-.12,base+.136,back-.018)
  face(0x9b987f,left,right,base+.93,base+.99,back-.014)
  face(0x5a5853,left,right,ceiling-.16,ceiling,back-.012)
  if(!panes.has(edge))panes.set(edge,windows(plan,edge,(base+ceiling)*.5))
  for(const pane of panes.get(edge)){
    if(pane.right+.06>left&&pane.left-.06<right&&pane.bottom-.12<top&&pane.top+.07>y)glazing(face,back,pane)
  }
  const width=edge.width/edge.bays
  for(let i=ceil((left-.13)/width);i*width<right+.13;i++){
    const a=max(left,i*width-.13),b=min(right,i*width+.13)
    const lo=max(y,base),hi=min(top,ceiling)
    if(b-a<.035||hi-lo<.025)continue
    const [x,,z]=wallPosition(edge,(a+b)*.5,0,back-.032)
    kit.box(0x77736a,x,(lo+hi)*.5,z,b-a,hi-lo,.082,edge.yaw)
    face(0x4b4741,a,b,base,base+.13,back-.079)
  }
}

function ceilingBays(kit,plan,y){
  const {f}=plan
  const cols=min(7,floor((f.right-f.left)/4)),rows=min(7,floor((f.bottom-f.top)/4))
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=f.left+(i+.5)*(f.right-f.left)/cols,z=f.top+(j+.5)*(f.bottom-f.top)/rows
    if(!contains(f,x-1.06,z)||!contains(f,x+1.06,z)||!contains(f,x,z))continue
    kit.box(0x474642,x,y-.022,z,1.76,.057,.343)
    const tone=hash(x,z,12)>.28?0xfff6da:0x747875
    for(const v of [-.07,.07])kit.box(tone,x,y-.059,z+v,1.64,.027,.106)
  }
}

function chips(kit,plan,opening,y){
  const edge=opening.edge,pane=opening.kind==='pane'
  if(pane?opening.bottom>plan.first:!opening.ground)return
  const u=pane?(opening.left+opening.right)*.5:opening.u
  const rand=random(spotSeed(edge.x+u*93,edge.z+u*35))
  const width=pane?opening.right-opening.left:min(4,.86+opening.energy*.009)
  for(let i=0;i<23;i++){
    const along=u+(rand()-.5)*width*1.45,back=-plan.thickness-.10-rand()**2*2.1
    const [x,,z]=wallPosition(edge,along,y,back)
    if(!contains(plan.f,x,z))continue
    const r=.035+rand()*.126
    const a=[x-r,y,z-r*.42],b=[x+r*.24,y,z-r*.91],c=[x+r*.67,y,z+r*.31]
    const point=[x-r*.21,y+(pane?.02:r*.74),z+r*.57]
    const tone=pane?0x80a4af:i%3?0x6d655c:0xb6aa91
    kit.face(tone,a,point,b,undefined,.67)
    kit.face(tone,b,point,c)
    kit.face(tone,c,point,a,undefined,1.28)
  }
}

function spall(kit,plan,hole,floor){
  const rand=random(spotSeed(hole.x*17,hole.z*17+hole.level))
  const reach=min(3.5,1.2+hole.energy*.011)
  for(let i=0;i<56;i++){
    const angle=rand()*Math.PI*2,d=reach*(.17+rand()**.8)
    const x=hole.x+Math.cos(angle)*d,z=hole.z+Math.sin(angle)*d
    const r=.036+rand()**2*.195
    const y=floor[0].top+.003
    const a=[x-r,y,z-r*.42],b=[x+r*.24,y,z-r*.91],c=[x+r*.67,y,z+r*.65]
    if(!floor.some(p=>[a,b,c].every(v=>ringContains(p.pts,v[0],v[2]))))continue
    if(!contains(plan.f,x,z))continue
    const tip=[x+r*(rand()-.55),y+min(.08,r*.57),z-r*.1]
    const tone=hole.scorched&&i%3===1?0x423d36:i%2?0x878177:0xaba491
    kit.face(tone,a,tip,b,undefined,.59)
    kit.face(tone,b,tip,c)
    kit.face(tone,c,tip,a,undefined,1.12)
  }
}

export function exposedRooms(kit,plan,walls,slabs,openings,holes,foundation){
  const floors=new Map()
  for(const slab of slabs){
    if(!floors.has(slab.level))floors.set(slab.level,[])
    floors.get(slab.level).push(slab)
  }
  let base=plan.floor0,floor
  for(const ceiling of floors.values()){
    const {y,level,roof,pts}=ceiling[0]
    const cuts=holes.filter(h=>h.level===level)
    const entry=openings.filter(h=>{
      const height=h.level??h.bottom
      return height<level&&(height>=base||h.ground&&base<plan.first)
    })
    if((cuts.length||entry.length)&&y-base>1.5&&!(plan.f.voidDeck&&level<=plan.first)){
      const panes=new Map()
      for(const wall of walls)lining(kit,plan,wall,base,y,panes)
      if(!roof&&pts===plan.pts)ceilingBays(kit,plan,y)
      if(floor){
        for(const cut of cuts)spall(floor[0].foundation?foundation:kit,plan,cut,floor)
        if(floor[0].foundation&&floor[0].pts===plan.pts){
          for(const opening of entry)chips(foundation,plan,opening,base+.004)
        }
      }
    }
    floor=ceiling
    base=level
  }
}
