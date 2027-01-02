import {atGrade} from '../../../src/engine/destruction/asphalt.js'
import {asphaltMaterial} from '../../../src/models/destruction/asphalt-mask.js'
import * as T from 'three'
import {hotelDrive,utilities} from './utilities.js'
import {treeWells} from './tree-wells.js'
import {drawBays} from '../parking/paving.js'
import {Wires} from '../stations/contact.js'
import {CityKit,hash,rgb} from '../../../src/models/structures/kit.js'
import {hasKerb,kerbInner,kerbOuter,kerbWidth} from '../../../src/engine/survey/kerbs.js'
import {granite,roadway,luminous} from '../render/finishes.js'
import {railway} from '../trains/approaches.js'
import {Ballast} from '../trains/bed.js'
import {profile} from '../geo/ribbon.js'
import {Decks} from '../railway/web.js'
import {transitDeck} from '../railway/metro.js'
import {levelDeck} from '../railway/level.js'
import {walkway,railing,piers} from './viaduct.js'
import {cutTile} from '../passage/openings.js'
import {nearby as airfield} from '../airport/layout.js'
import {guideLines,groundEquipment} from '../airport/apron.js'
import {laneCount,usableLanes} from '../transit/signals.js'
import {marketLane} from '../transit/market.js'
import {guides,section,writeGuide} from './guides.js'
import {lampRow} from './lamp-rows.js'
import {eastKerb} from './ring-lines.js'
import {drawDividers} from './median.js'
import {spans,leftGap,rightGap,unpainted} from './junctions.js'

const {min,max,abs}=Math
const signs=[-1,1]

// One batch can contain both roads at a crossing. Keep bridges and bores
// intact, and cut a ramp only where it meets the original ground.
class Paving extends CityKit{
  ranges=[]
  tag(start,grade){
    if(this.p.length>start)this.ranges.push([start/3,this.p.length/3,grade])
  }
  mount(root,data,name,material){
    const node=this.put(root,name,false,material)
    if(!node)return
    const base=node.material
    node.material=asphaltMaterial(base,data,'tagged')
    if(base.defaultAttributeValues)node.material.defaultAttributeValues=base.defaultAttributeValues
    const grades=new Uint8Array(this.p.length/3).fill(1)
    for(const [start,end,value] of this.ranges)grades.fill(value,start,end)
    node.geometry.setAttribute('asphaltGrade',new T.BufferAttribute(grades,1))
    return node
  }
}

class Roadbed extends Paving{
  lanes=[]
  gaps=[]
  lights=[]
  band(tint,p,q,r,s,a,b,w,lanes,bits,usable,row,marks){
    this.face(tint,p,q,r,s)
    const guide=marks&&section(marks,a,b)
    const l=+!(bits&leftGap),u=+!(bits&rightGap),c=+!(bits&unpainted)
    for(let i=0;i<4;i++){
      const along=i===1||i===2?b:a
      if(this.paint)writeGuide(this.paint,guide,along)
      this.lanes.push(i<2?-w:w,along,w*2,lanes)
      if(row?.tunnel){
        this.lights.push(along/7.4-.5,-1-min(1,along/8,(row.tunnel-along)/8))
      }else this.lights.push(row?(along-row.phase)/row.step:0,row?.strength??0)
      this.gaps.push(l,u,c,usable)
    }
  }
  court(tint,points,kind,entry){
    const arm=entry&&this.guides?.get(entry.f)?.find(q=>q.entry===entry)
    const n=this.p.length/3
    const {r,g,b}=rgb(tint)
    for(const p of points){
      this.p.push(...p)
      this.c.push(r,g,b)
      this.lights.push(0,0)
      if(arm){
        // A negative code keeps the shared turning area free of tyre tracks.
        const {x,z,ux,uz,stop,f}=entry
        const dx=p[0]-x,dz=p[2]-z,along=ux*dx+uz*dz,count=laneCount(f)
        this.lanes.push(ux*dz-uz*dx,along,f.h,count)
        this.paint.push(Math.round(-100*(along+stop)),0,0,-arm.code)
        this.gaps.push(0,0,0,count)
      }else{
        this.lanes.push(p[0],p[2],1,-110-kind)
        this.paint?.push(0,0,0,0)
        this.gaps.push(0,0,0,0)
      }
    }
    for(let i=1;i<points.length-1;i++)this.ix.push(n,n+i,n+i+1)
  }
  draw(root,data,u){
    const node=this.mount(root,data,'Asphalt, tyre wear and lane paint',roadway(u))
    if(!node)return
    const g=node.geometry
    if(this.paint)g.setAttribute('waymarks',new T.Int16BufferAttribute(this.paint,4))
    g.setAttribute('ribbon',new T.Float32BufferAttribute(this.lanes,4))
    g.setAttribute('gaps',new T.Uint8BufferAttribute(this.gaps,4))
    g.setAttribute('lampRow',new T.Float32BufferAttribute(this.lights,2))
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

function elevation(k,at,a,b,w,level,foot){
  const viaduct=k.deck
  for(const sign of signs){
    const side=sign*w
    viaduct.face(0x9d9b92,at(a,side,.04),at(b,side,.04),at(b,side,-.63),at(a,side,-.63))
    if(level>0&&!foot){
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
  // Yongning's paired paths and roads share one arched deck.
  const shoulder=bridge?data.ramparts?.bridgeWays.get(f):undefined
  if(shoulder===0)return
  const detail=level>0,at=profile(data,f,part)
  const trim=f.type===17&&eastKerb(f)
  const edged=detail&&hasKerb(f)
  if(detail&&f.type===19)hotelDrive(k.iron,f,part,at,level)
  const marked=runway?w>=11?12:0:f.type<19&&!marketLane(f)?laneCount(f)*(f.flags&4?1:-1):0
  const usable=marked>1&&!runway?usableLanes(data,f):abs(marked)
  const cuts=detail&&!bridge&&(edged||marked&&w>2.6&&!runway)?data.junctions.cuts(f,i):null
  const tint=runway?0x636367:f.type===16?0x535458:f.type===17?0x595959:f.type===18?0x606060:0x716f69
  const stride=detail||bridge||f.profile?1:4
  const marks=k.bed.guides?.get(f)
  const row=f.bore?{tunnel:f.boxLength}:lampRow(f,part.x,part.z)
  for(let j=first;j<last;j+=stride){
    const a=j*step,b=min(j+stride,last)*step
    let raised=bridge
    if(f.profile?.ramp){
      const [x,y,z]=at(.5*(a+b),0)
      raised=y-data.land(x,z)>.21
    }
    if(f.rapid!=null){
      transitDeck(k,at,part,f,a,b,level,raised)
      continue
    }
    if(f.planks&&levelDeck(k,at,part,f,a,b,level))continue
    if(path)walkway(k,f,at,a,b,w,level)
    else if(rail)railway(k.ballast,at,a,b,offset,w,level,!f.planks)
    else{
      const mask=cuts?cuts[j]:0
      const rightA=at(a,w),rightB=at(b,w)
      if(trim){trim(rightA);trim(rightB)}
      k.bed.band(tint,at(a,-w),at(b,-w),rightB,rightA,a+offset,b+offset,w,marked,w<=2.6?7:mask,usable,row,marks)
      if(edged&&!raised){
        kerb(k.stone,at,a,b,w,mask,f.x+offset)
        if(level===2&&!f.profile&&!f.bore)utilities(k.iron,at,a,b,w,mask,f.x+offset)
      }
    }
    if(shoulder){
      const l=shoulder<0?-w+shoulder:w,r=shoulder<0?-w:w+shoulder
      k.bed.band(tint,at(a,l),at(b,l),at(b,r),at(a,r),a+offset,b+offset,abs(shoulder)*.5,1,7,1,row)
      continue
    }
    if(raised&&path&&level>0)railing(k,at,f,part,a,b,w,level>=2)
    if(raised)elevation(k,at,a,b,w,level,path)
  }
}

export function drawPaving(root,data,tile,level,u){
  const k={bed:new Roadbed(),stone:new Paving(),deck:new Decks(),ballast:new Ballast(),iron:new Paving(),strip:new CityKit()}
  const ways=data.junctions.ways(tile)
  if(level>0){
    k.bed.guides=guides(data,tile,ways)
    if(k.bed.guides.size)k.bed.paint=[]
  }
  k.wires=new Wires({x:0,y:0,z:0,c:1,s:0})
  piers(root,data,tile,level)
  if(data.airfield&&airfield(tile.x,tile.z))groundEquipment(root,data,tile,level,u,k)
  for(const f of ways){
    if(f.type>22||f.flags&2||f.arc)continue
    if(f.type===20&&(data.wei?.paved.has(f)||data.ramparts?.paved.has(f)))continue
    if(data.cien?.paved.has(f))continue
    if(f.type===21&&airfield(f.x,f.z)){
      guideLines(k.deck,data,f,tile,level)
      continue
    }
    if(f.type===20&&f.flags&16&&data.pedestrianHall?.(f.x,f.z)?.stairAt(f.x,f.z))continue
    if(!level&&f.type>18&&f.type!==21&&!(f.flags&1)&&!f.profile){
      if(f.type!==22||!f.planks)continue
    }
    if(f.type===20&&!(f.flags&1)&&abs(f.x+61.5)<76&&abs(f.z)<68)continue
    const bed=k.bed.p.length,stone=k.stone.p.length,iron=k.iron.p.length
    spans(tile,f,part=>road(data,f,part,level,k))
    const grade=!atGrade(f)||f.type>20?0:f.profile?2:1
    if(grade!==1){
      k.bed.tag(bed,grade)
      k.stone.tag(stone,grade)
      k.iron.tag(iron,grade)
    }
  }
  drawBays(data,tile,level,k.bed,k.iron)
  if(level>0&&data.plants)treeWells(k.stone,k.iron,data,data.plants.stand(tile),level)
  drawDividers(root,data,tile,level,u,k)
  k.bed.draw(root,data,u)
  k.stone.mount(root,data,'Granite kerbs and paths',granite(u,cutTile(tile.x,tile.z,256)))
  k.deck.draw(root,u,level>0)
  k.strip.put(root,'Walkway lighting',false,luminous(u,1.53))
  k.wires.put(root,u)
  k.ballast.draw(root,u)
  k.iron.mount(root,data,'Stair nosings and median barriers')
}
