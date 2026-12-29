import * as T from 'three'
import {CityKit,hash} from '../../../src/models/structures/kit.js'
import {hasKerb,kerbInner,kerbOuter,kerbWidth,kerbSection,streetLift} from '../../../src/engine/survey/kerbs.js'
import {granite,roadway} from '../render/finishes.js'
import {laneCount,usableLanes} from '../transit/signals.js'
import {spans,leftGap,rightGap,unpainted} from './junctions.js'

const {min,max,abs,hypot}=Math
const signs=[-1,1]

class Roadbed extends CityKit{
  lanes=[]
  gaps=[]
  band(tint,p,q,r,s,a,b,w,lanes,bits,usable){
    this.face(tint,p,q,r,s)
    const l=+!(bits&leftGap),u=+!(bits&rightGap),c=+!(bits&unpainted)
    for(let i=0;i<4;i++){
      this.lanes.push(i<2?-w:w,i===1||i===2?b:a,w*2,lanes)
      this.gaps.push(l,u,c,usable)
    }
  }
  draw(root,u){
    const node=this.put(root,'Asphalt, tyre wear and lane paint',false,roadway(u))
    if(!node)return
    const g=node.geometry
    g.setAttribute('ribbon',new T.Float32BufferAttribute(this.lanes,4))
    g.setAttribute('gaps',new T.Uint8BufferAttribute(this.gaps,4))
  }
}

function joint(p,k,dx,dz,step,half){
  if(k<2||k>=p.length)return 0
  const a=p[k]-p[k-2],b=p[k+1]-p[k-1],len=hypot(a,b)
  const denom=len+a*dx+b*dz
  if(denom<.001)return 0
  const limit=.45*min(step,len/Math.ceil(len/kerbSection))/(half+kerbWidth)
  return max(-limit,min(limit,(a*dz-b*dx)/denom))
}

// Both sides of a bend use the same perpendicular bisector. At a hairpin
// limit the projection to stop an inside corner from turning inside out.
function profile(data,f,part){
  const {x,z,ux,uz,i,d,step}=part
  const half=f.h*.5
  const m0=joint(f.pts,i-2,ux,uz,step,half),m1=joint(f.pts,i+2,ux,uz,step,half)
  const bridge=!!(f.flags&1)
  const pavement=f.type===20
  const rise=pavement?.046:streetLift+.003*(19-f.type)
  return (along,side,lift=0)=>{
    const m=along<.001?m0:along>d-.001?m1:0
    const t=along+side*m
    const a=x+ux*t-uz*side,b=z+uz*t+ux*side
    const y=bridge?data.roadY(f,a,b)+.008:
      pavement?data.land(a,b)+rise:data.roadY(f,a,b)+rise-.065
    return [a,y+lift,b]
  }
}

function kerb(stone,at,a,b,w,open,seed){
  for(const sign of signs){
    if(open&(sign<0?leftGap:rightGap))continue
    const edge=sign*w,lip=edge+sign*kerbWidth
    const p=at(a,edge,kerbInner),q=at(b,edge,kerbInner)
    const r=at(b,lip,kerbOuter),s=at(a,lip,kerbOuter)
    const shade=.918+.137*hash(seed,b)
    stone.face(0xb4ada1,p,q,r,s,shade)
    stone.face(0x857f75,p,q,at(b,edge,-.032),at(a,edge,-.032),shade)
    stone.face(0x938e81,r,s,at(a,lip,-.084),at(b,lip,-.084),shade)
  }
}

function railway(ballast,hardware,at,a,b,offset,w,level){
  ballast.face(0x7a7265,at(a,-w),at(b,-w),at(b,w),at(a,w))
  if(level<1)return
  for(const sign of signs){
    const x=sign*.7175
    hardware.face(0x817c72,at(a,x-.046,.153),at(b,x-.046,.153),at(b,x+.046,.153),at(a,x+.046,.153))
    hardware.face(0x50443b,at(a,x,.14),at(b,x,.14),at(b,x),at(a,x))
  }
  if(level===2){
    for(let t=Math.ceil((offset+a)/.67)*.67-offset;t<b;t+=.67){
      hardware.face(0x918778,at(t-.091,-1.15,.075),at(t+.091,-1.15,.075),
        at(t+.091,1.15,.075),at(t-.091,1.15,.075))
    }
  }
}

function elevation(viaduct,at,a,b,w,level,foot){
  for(const sign of signs){
    const side=sign*w
    viaduct.face(0x9d9b92,at(a,side,.04),at(b,side,.04),at(b,side,-.63),at(a,side,-.63))
    if(level<1)continue
    if(foot){
      viaduct.rod(0x60686a,at(a,side,1.14),at(b,side,1.14),.047)
      viaduct.rod(0x535a5c,at(a,side,.57),at(b,side,.57),.039)
      viaduct.rod(0x5f6668,at(a,side),at(a,side,1.14),.043)
    }else{
      const inside=side-sign*.231
      viaduct.face(0xa6a49a,at(a,inside),at(b,inside),at(b,inside,.69),at(a,inside,.69))
      viaduct.face(0x999991,at(a,inside,.69),at(b,inside,.69),at(b,side,.69),at(a,side,.69))
      viaduct.face(0x86877d,at(a,side,.69),at(b,side,.69),at(b,side),at(a,side))
      if(level===2)viaduct.rod(0x657073,at(a,side,.91),at(b,side,.91),.061)
    }
  }
  viaduct.face(0x77746d,at(a,-w,-.63),at(b,-w,-.63),at(b,w,-.63),at(a,w,-.63))
}

function road(data,f,part,level,k){
  const {first,last,step,i,offset}=part,w=f.h*.5
  const bridge=!!(f.flags&1),runway=f.type===21,rail=f.type===22,path=f.type===20
  const detail=level>0,at=profile(data,f,part)
  const edged=detail&&hasKerb(f)
  const marked=runway?w>=11?12:0:!path&&f.type<19&&w>2.6?laneCount(f)*(f.flags&4?1:-1):0
  const usable=marked>1&&!runway?usableLanes(data,f):abs(marked)
  const cuts=detail&&!bridge&&(edged||marked&&!runway)?data.junctions.cuts(f,i):null
  const tint=runway?0x636367:f.type===16?0x535458:f.type===17?0x595959:f.type===18?0x606060:0x716f69
  const stride=detail||bridge?1:4
  for(let j=first;j<last;j+=stride){
    const a=j*step,b=min(j+stride,last)*step
    if(path){
      k.stone.face(f.flags&8?0xa5846d:0xb1a99b,at(a,-w),at(b,-w),at(b,w),at(a,w))
    }else if(rail)railway(k.ballast,k.iron,at,a,b,offset,w,level)
    else{
      const mask=cuts?cuts[j]:0
      k.bed.band(tint,at(a,-w),at(b,-w),at(b,w),at(a,w),a+offset,b+offset,w,marked,mask,usable)
      if(edged)kerb(k.stone,at,a,b,w,mask,f.x+offset)
    }
    if(bridge)elevation(k.deck,at,a,b,w,level,path)
  }
}

export function drawPaving(root,data,tile,level,u){
  const k={bed:new Roadbed(),stone:new CityKit(),deck:new CityKit(),ballast:new CityKit(),iron:new CityKit()}
  for(const f of data.junctions.ways(tile)){
    if(f.type>22||f.flags&2||f.arc)continue
    if(!level&&f.type>18&&f.type!==21&&!(f.flags&1))continue
    if(f.type===20&&!(f.flags&1)&&abs(f.x+61.5)<76&&abs(f.z)<68)continue
    spans(tile,f,part=>road(data,f,part,level,k))
  }
  k.bed.draw(root,u)
  k.stone.put(root,'Granite kerbs and paths',false,granite(u))
  k.deck.put(root,'Bridge decks and guard rails',level>0)
  k.ballast.put(root,'Track bed',false,granite(u))
  k.iron.put(root,'Rail heads and ties',false)
}
