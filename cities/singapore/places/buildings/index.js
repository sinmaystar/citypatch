// Geometry in metres, one opaque draw per occupied tile. All three LODs
// share footprint, eaves line, floor count, orientation and material seed.
import * as T from 'three'
import {reachesBeyondStreetDetail} from '../../../../src/engine/survey/stream.js'
import {riseAt} from '../../../../src/engine/destruction/solids.js'
import {intactRoof} from '../../../../src/engine/destruction/structure-slabs.js'
import {surveyBounds} from '../../../../src/models/structures/buffer.js'
import earcut from 'three/src/extras/lib/earcut.js'
import {WALL as W,districtFinish,glazing} from './texture.js'
import {contains} from '../../map/data.js'
import {designOffice,officeSide,plantRoom} from './highrise.js'
import {housing,housingLevels} from './housing.js'
import {survey,estate,USE,FINISH,FORM} from './survey.js'
import {lightIcons,landmarkTime} from '../landmarks/model.js'
import {fountain} from '../landmarks/fountain.js'
import {integratedResort} from '../resort/index.js'
import {buildIslands} from '../resort/island.js'
import {flyer} from '../resort/flyer.js'
import {FLYER} from '../resort/orbit.js'
import {museum} from '../resort/museum.js'
import {gardens,groveOrigin} from '../landmarks/garden.js'
import {conservatories} from '../resort/garden.js'
import {durians,theatreOrigin} from '../bay/durians.js'
import {stadium} from '../landmarks/civic.js'
import {jewel,JEWEL} from '../resort/jewel.js'
import {financialDistrict} from './finance.js'
import {beachDistrict,beachOrigin} from './finance-north.js'
import {helix} from '../resort/helix.js'
import {square} from '../resort/square.js'
import {marinaPier,clifford,portFeatures} from '../landmarks/pier.js'
const {min,max,hypot,round,abs,floor}=Math
const mixed=[0xfff5dd,0xe6edf0,0xdecab2,0xe2e2d2,0xb3d6d7,0xf8efdf,0xeac68f,0xe8eff0,0xd8c7b9]
const peranakan=[0xffe296,0xa6d7bc,0xe9e4cc,0xebbaa1,0xaed5e6,0xe3efbe,0xffeddd,0xc4bbb5,0xffcc9f,0xd8e2d4]
const finance=[0x9dc4cf,0xcddfe1,0xb0c3c4,0xabccf5,0xc0c0b7,0xd8e8ef,0xbed3e9,0xc5d0d3]
const roofs=[0xcbcbc5,0xddd9d8,0x9baba8,0xe5e4db,0xcacbcb,0xd9deed]
const mask=(c,k)=>((c>>16)*k<<16)+((c>>8&255)*k<<8)+((c&255)*k|0)
const index=(n,options)=>options[Math.floor(n)%options.length]
const isIcon=f=>f.portIcon||f.resortIcon||(f.flags&1)||f.name==='Summit Hut'&&f.type===5||
 (abs(f.bot-15.6)<.04&&f.x>-2730&&f.x<-2400&&f.z>-1205&&f.z<-688)||
 abs(f.x+3059.75)<.04&&abs(f.z+1272.59)<.04||f.name==='Esplanade Concert Hall'||f.name==='Esplanade Theatre'||
 (abs(f.x+852)<37&&abs(f.z+3255)<54&&(f.name==='National Stadium'||f.flags&2))||f.name==='Jewel Changi Airport'
function seedFor(x,z){
  let k=Math.imul(round(x*8),73856093)^Math.imul(round(z*8),19349663)
  k=Math.imul(k^(k>>>16),0x45d9f3b)
  return (k^(k>>>16))>>>0
}
function inDistrict(x,z){
  return (x>-4600&&x<-3710&&z>-1350&&z<190) || // Telok Ayer, Keong Saik, Chinatown
    (x>-3960&&x<-3410&&z>-1380&&z<-1010) ||    // Boat Quay
    (x>-3410&&x<-2350&&z>-3850&&z<-2650) ||    // Kampong Gelam
    (x>-4850&&x<-3090&&z>-4530&&z<-2600) ||    // Little India
    (x>1200&&x<2510&&z>-4800&&z<-2930) ||      // Katong
    (x>-5900&&x<-4600&&z>-1930&&z<-1120)
}
class Shell{
  pos=[];norm=[];uv=[];codes=[];idx=[]
  vertex(x,y,z,u,v,nx,ny,nz,k,c){
    this.pos.push(x,y,z);this.uv.push(u,v)
    this.norm.push(round(nx*127),round(ny*127),round(nz*127))
    this.codes.push(c>>16,c>>8&255,c&255,k)
  }
  quad(flip=false){
    const n=this.pos.length/3
    if(flip)this.idx.push(n,n+2,n+1,n,n+3,n+2)
    else this.idx.push(n,n+1,n+2,n,n+2,n+3)
  }
  // Rectangle parallel to a façade, measured along the outward normal.
  wall(a,b,c,d,y1,y2,nx,nz,k,tint,u,v,shift=0,u0=0,v0=0){
    this.quad((b-d)*nx+(c-a)*nz<0)
    a+=nx*shift;c+=nx*shift;b+=nz*shift;d+=nz*shift
    this.vertex(a,y1,b,u0,v0,nx,0,nz,k,tint)
    this.vertex(c,y1,d,u,v0,nx,0,nz,k,tint)
    this.vertex(c,y2,d,u,v,nx,0,nz,k,tint)
    this.vertex(a,y2,b,u0,v,nx,0,nz,k,tint)
  }
  // Cornice, projecting balcony, eaves or covered way.
  roof(a,b,c,d,y1,y2,nx,nz,width,tint,k=W.render,offset=.005){
    const len=hypot(c-a,d-b)
    const dx=nx*width,dz=nz*width
    const l=hypot(width,y2-y1),x=nx*(y1-y2)/l,z=nz*(y1-y2)/l
    this.quad()
    this.vertex(a+nx*offset,y1,b+nz*offset,0,0,x,width/l,z,k,tint)
    this.vertex(a+dx,y2,b+dz,0,l/3,x,width/l,z,k,tint)
    this.vertex(c+dx,y2,d+dz,len/4,l/3,x,width/l,z,k,tint)
    this.vertex(c+nx*offset,y1,d+nz*offset,len/4,0,x,width/l,z,k,tint)
  }
  prism(a,b,c,d,y1,y2,nx,nz,width,tint,kind=W.render){
    const dx=nx*width,dz=nz*width
    this.wall(a,b,c,d,y1,y2,nx,nz,kind,tint,1,1,width)
    this.wall(a,b,a+dx,b+dz,y1,y2,-nz,nx,kind,tint,.25,1)
    this.wall(c+dx,d+dz,c,d,y1,y2,nz,-nx,kind,tint,.25,1)
    this.roof(a,b,c,d,y2,y2,nx,nz,width,tint,kind)
    this.roof(a,b,c,d,y1,y1,nx,nz,width,mask(tint,.76),kind)
  }
  finish(root,level,sg){
    if(!this.idx.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    g.setAttribute('normal',new T.Int8BufferAttribute(this.norm,3,true))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setAttribute('trade',new T.Uint8BufferAttribute(this.codes,4))
    g.setIndex(this.idx);surveyBounds(g)
    const mesh=new T.Mesh(g,districtFinish(sg))
    mesh.name='Singapore • built fabric '+level
    mesh.castShadow=level>0;mesh.receiveShadow=true
    root.add(mesh)
    return mesh
  }
}
function ridge(b,p,i,y,h,tint,roof,gables=true,patches){
  // The ridge runs across the narrow frontage of a terraced house. Trim
  // the common party wall to the same line on both sides of each lot.
  const at=n=>(i+2*n)%8
  const a=at(0),c=at(1),d=at(2),e=at(3)
  const x1=(p[a]+p[e])*.5,z1=(p[a+1]+p[e+1])*.5
  const x2=(p[c]+p[d])*.5,z2=(p[c+1]+p[d+1])*.5
  const width=hypot(x2-x1,z2-z1),dx=(x2-x1)/width,dz=(z2-z1)/width
  if(!(width>0))return false
  for(const [u,v,s] of [[a,c,1],[d,e,-1]]){
    const slope=hypot((s===1?x1:x2)-p[u],(s===1?z1:z2)-p[u+1])
    const l=hypot(h,slope),nx=-dz*s*h/l,nz=dx*s*h/l
    if(patches){
      for(const patch of patches){
        const {pts,span}=patch
        if(span.eave!==u)continue
        lidIndices(b,pts,span.reverse)
        for(let j=0;j<pts.length;j+=2){
          const x=pts[j],z=pts[j+1],top=patch.top+riseAt(patch,x,z)
          const across=(x-p[u])*span.dx+(z-p[u+1])*span.dz
          b.vertex(x,top,z,across*width/2.5,(top-y)*l/(3*h),nx,slope/l,nz,roof,tint)
        }
      }
      continue
    }
    b.quad()
    b.vertex(p[u],y,p[u+1],0,0,nx,slope/l,nz,roof,tint)
    b.vertex(p[v],y,p[v+1],width/2.5,0,nx,slope/l,nz,roof,tint)
    b.vertex(s===1?x2:x1,y+h,s===1?z2:z1,width/2.5,l/3,nx,slope/l,nz,roof,tint)
    b.vertex(s===1?x1:x2,y+h,s===1?z1:z2,0,l/3,nx,slope/l,nz,roof,tint)
  }
  if(gables)for(const [u,v,s,x,z] of [[c,d,1,x2,z2],[e,a,-1,x1,z1]]){
    const n=b.pos.length/3;b.idx.push(n,n+1,n+2)
    b.vertex(p[u],y,p[u+1],0,0,dx*s,0,dz*s,W.render,tint)
    b.vertex(p[v],y,p[v+1],2,0,dx*s,0,dz*s,W.render,tint)
    b.vertex(x,y+h,z,1,1,dx*s,0,dz*s,W.render,tint)
  }
  return true
}
function lidIndices(b,p,reverse){
  const n=b.pos.length/3,indices=earcut(p,null,2)
  for(let j=0;j<indices.length;j+=3)b.idx.push(n+indices[j],n+indices[j+(reverse?1:2)],n+indices[j+(reverse?2:1)])
}
function lid(b,p,y,tint,k,reverse=false,origin=p){
  const u=origin[0],v=origin[1]
  lidIndices(b,p,reverse)
  for(let i=0;i<p.length;i+=2)b.vertex(p[i],y,p[i+1],(p[i]-u)/6,(p[i+1]-v)/6,0,reverse?-1:1,0,k,tint)
}
function post(b,x,z,foot,top,w,tint){
  b.wall(x-w,z+w,x+w,z+w,foot,top,0,1,W.render,tint,.12,1)
  b.wall(x+w,z-w,x-w,z-w,foot,top,0,-1,W.render,tint,.12,1)
  b.wall(x-w,z-w,x-w,z+w,foot,top,-1,0,W.render,tint,.12,1)
  b.wall(x+w,z+w,x+w,z-w,foot,top,1,0,W.render,tint,.12,1)
}
function shelter(f,b,sg,level,top,tint){
  const p=f.pts,thickness=f.h>8?.43:.21
  lid(b,p,top,tint,W.tin)
  if(level)lid(b,p,top-thickness,0xb9b7b1,W.render,true)
  for(let i=0;i<p.length;i+=2){
    const j=(i+2)%p.length,x=p[i],z=p[i+1]
    const dx=p[j]-x,dz=p[j+1]-z,w=hypot(dx,dz)
    if(w<.05)continue
    b.wall(x,z,p[j],p[j+1],top-thickness,top,-dz/w,dx/w,W.render,0xc2c7be,w/3,.08)
    if(!level||f.bot>3||w<1.35)continue
    const n=1+floor(w/5.82)
    for(let k=0;k<n;k++){
      const a=x+k*dx/n+(f.x-x)*.044,c=z+k*dz/n+(f.z-z)*.044
      post(b,a,c,sg.land(a,c)-.21,top-thickness,.094,0x717c7a)
    }
  }
}
// Preserve hues from tagged objects but compress pure scanner/OSM colours
// into a plausible range for matte, sun-bleached pigment on masonry.
function pigment(c,power){
  const R=c>>16,G=c>>8&255,B=c&255
  const spread=max(1,R,G,B),intensity=.52+.48*spread/255
  const shade=n=>round(255*intensity*(1-power+power*(n/spread)))
  return (shade(R)<<16)+(shade(G)<<8)+shade(B)
}
// Some earlier footprint edits retain the complete outer extrusion and
// one or more older nested parts. Exclude strictly hidden parts only.
function enclosed(f,sg){
 if(f.nested!==undefined)return f.nested
 const list=sg.walls.get(floor(f.x/64)+4096*floor(f.z/64))
 if(list)for(const g of list){
   if(g===f||g.flags&3||g.h+.12<f.h||g.bot>f.bot||g.h<30||g.left>f.left+.28||g.right<f.right-.28||g.top>f.top+.28||g.bottom<f.bottom-.28)continue
   let inside=true
   for(let i=0;i<f.pts.length;i+=2){
     const u=f.pts[i],v=f.pts[i+1]
     if(!contains(g,u+.017*(f.x-u),v+.017*(f.z-v))){inside=false;break}
   }
   if(inside)return f.nested=true
 }
 return f.nested=false
}
function buildingProfile(f,sg){
  if(sg.customBuildings?.has(f)||isIcon(f))return
  const {x,z,h,bot,flags,pts:p}=f
  const housingParent=f.hdbParent
  const type=housingParent?2:f.type
  const N=p.length
  if(N<6||h<=bot||flags&2&&h>31&&enclosed(f,sg))return
  let area=0,len=0,longest=0
  for(let i=0;i<N;i+=2){
    const j=(i+2)%N
    const l=(p[i]-p[j])**2+(p[i+1]-p[j+1])**2
    if(l>len){len=l;longest=i}
    area+=p[i]*p[j+1]-p[j]*p[i+1]
  }
  const reverse=area>0
  area=abs(area)*.5
  if(area<.5)return
  const seed=seedFor(x,z),short=seed>>>8,pick=seed>>>14
  const [use,material,shape,paint,coverPaint]=survey(f)
  if(use===USE.COVER)return {type,area,use,roofTint:coverPaint?pigment(coverPaint,.77):index(seed,roofs)}
  const old=inDistrict(x,z)&&h>3.8&&h<16&&area<470&&type!==5&&!(flags&2)
  const hdb=type===2&&h>11&&!old
  const business=!housingParent&&(type===3||material===FINISH.GLASS||type===2&&h>93&&x>-4010&&x<-2610&&z>-1260&&z<140)
  const tall=business&&h>27
  const warehouse=(type===4||use===USE.GARAGE||use===USE.FACTORY)&&!old
  const hall=type===6&&!old
  const cabin=type===5&&use!==USE.GARAGE&&use!==USE.KIOSK
  const wall=old?W.straits+(seed&1):use===USE.KIOSK?W.shop:use===USE.GARAGE?W.service:
    use===USE.PARKING?W.void:housingParent?W.flat+pick%3:material===FINISH.GLASS?W.curtain:material===FINISH.METAL?W.shed:business?f.name==='Oasia Hotel (Downtown)'?W.garden:seed%4===3?W.office:W.curtain+seed%3:
   hdb?W.flat+pick%3:warehouse?W.shed:hall?W.school:cabin?W.render:W.residence
  const tint=paint?pigment(paint,business?.51:.93):index(short,old?peranakan:business?finance:mixed)
  const cover=shape===FORM.FLAT||shape===FORM.ROUND||shape===FORM.DOME?false:
    shape>=FORM.GABLE&&shape<=FORM.SLOPE||old||type===1&&!business&&h<15&&area<460&&seed%3!==1
  const clay=cover&&(!coverPaint||((coverPaint>>16)>(coverPaint&255)*1.22&&coverPaint>>16>(coverPaint>>8&255)*1.11))
  const roof=clay?W.terra:warehouse||cabin||cover?W.tin:W.concrete
  const roofTint=coverPaint?pigment(coverPaint,clay?.37:.91):index(short,cover?[0xffefef,0xe4c4ab,0xe3bcb1,0xfedbc4,0xb6ada1]:roofs)
  const housingBlock=hdb&&!business&&!warehouse&&(!bot&&!(flags&2)||housingParent&&h-bot>11)&&area>117&&h<193
  const apron=bot===0&&!cabin&&h>2.8&&!(flags&2)
  return {type,area,len,longest,reverse,seed,use,material,paint,old,hdb,business,tall,warehouse,cabin,wall,tint,cover,
    roof,roofTint,housingBlock,apron}
}
const hasAlcove=({old,len},width)=>width>=2.65&&(!old||width<Math.sqrt(len)*.69)
const entrance=({old,business,hdb,warehouse},panel)=>old?W.shop:business?W.lobby:hdb?W.void:warehouse?W.service:panel
const maxRise=2.2,partLift=.031
const storeys=({h,bot},{business,warehouse})=>max(1,round((h-bot)/(business?3.7:warehouse?5.6:3.13)))

function terrace(f,profile,floors){
  const {h,bot,pts:p}=f
  if(!profile.cover||profile.housingBlock||p.length!==8||profile.area<=30||h<=3.4||bot)return
  const a=(profile.longest+2)%8,c=(a+2)%8,d=(a+4)%8,e=(a+6)%8
  const ax=(p[a]+p[e])*.5,az=(p[a+1]+p[e+1])*.5,bx=(p[c]+p[d])*.5,bz=(p[c+1]+p[d+1])*.5
  const run=hypot(p[a]-ax,p[a+1]-az)
  const lift=f.flags&2?partLift:0
  if(run>.06&&hypot(bx-ax,bz-az)>.06)return {ax,az,bx,bz,run,ends:[a,d],lift,
    rise:min(maxRise,Math.sqrt(profile.len)*.134,(h+lift)/floors*.53)}
}

// Cache just the plans reached by recent ground probes and shots. A low
// street-level ray can never reach the roof, even under the lowest eave.
function roofLookup(sg){
  const recent=new Map()
  return (f,below=0,above=0)=>{
    if(below>maxRise||above>partLift||f.pts.length!==8||f.bot||f.h<=3.4||f.roofY||f.noLens||f.platform||
      !Number.isInteger(f.type)||f.type<1||f.type>=16)return
    if(recent.has(f))return recent.get(f)
    const profile=buildingProfile(f,sg)
    const pitch=profile&&terrace(f,profile,storeys(f,profile))
    const cap=pitch&&intactRoof(f,sg.base(f)+f.h+pitch.lift,pitch)
    if(recent.size>=1024)recent.delete(recent.keys().next().value)
    recent.set(f,cap)
    return cap
  }
}

function tower(f,b,sg,level,homes,complete){
  const spec=buildingProfile(f,sg)
  if(!spec)return
  const {h,bot,flags,pts:p}=f,N=p.length
  const {type,area,longest,reverse,seed,use,paint,old,hdb,business,tall,warehouse,cabin,wall,tint,
    roof,roofTint,housingBlock}=spec
  if(!complete&&level===0&&(type===5&&h<=5||area<14&&h<10))return
  if(use===USE.COVER){
    shelter(f,b,sg,level,sg.base(f)+h,roofTint)
    return
  }
  const hq=level===2
  if(housingBlock){
    const record=estate(f)||(f.hdbParent?.pts&&estate(f.hdbParent))
    const info={reverse,longest,seed,record,roofTint,paint:paint?tint:0,lid}
    if(homes)homes.push({f,info,tier:0})
    else housing(f,b,sg,level,info)
    return
  }
  const base=sg.base(f),part=flags&2
  const end=base+h+(part?partLift:0)
  const floor0=base+bot
  const floors=storeys(f,spec)
  const floorHeight=(end-floor0)/floors
  const pitched=terrace(f,spec,floors)
  const rise=pitched?.rise??0
  const top=end-rise
  if(!pitched||!ridge(b,p,(longest+2)%8,top,rise,roofTint,roof))lid(b,p,end,roofTint,roof)
  if(bot>0&&level)lid(b,p,floor0,mask(tint,.62),W.render,true)
  const highrise=business&&!pitched&&h-bot>=12.5&&h>=25&&area>105&&use!==USE.PARKING
  const profile=highrise?designOffice(f,area,seed,tint,!!paint,wall):null
  if(highrise)plantRoom(f,b,sg,level,{longest,reverse,top,seed,area})
  // Keep doors and glazing consistent with the damaged facade. A single
  // storey needs no extra faces. Split taller walls only within reach.
  const apron=spec.apron&&(level>0||floors===1||reachesBeyondStreetDetail(sg,f))
  const first=apron?(floors===1?top:floor0+min(4.4,(top-floor0)/floors*(old?1.22:1.12))):floor0
  for(let i=0;i<N;i+=2){
    const j=(i+2)%N,m=reverse?j:i,n=reverse?i:j
    const a=p[m],z1=p[m+1],c=p[n],z2=p[n+1],w=hypot(c-a,z2-z1)
    if(w<.035)continue
    const nx=(z1-z2)/w,nz=(c-a)/w
    // Extend the foundation through the triangulated terrain, but respect
    // explicit minimum levels on bridges, overhangs and habitat corridors.
    const foot=bot?floor0:min(floor0-.44,sg.land(a,z1)-.25,sg.land(c,z2)-.25)
    if(profile){
      officeSide(f,b,level,{a,z1,c,z2,w,nx,nz,foot,floor0,top,profile,index:i,seed,main:i===longest})
      continue
    }
    const bays=max(1,round(w/(old?5.36:warehouse?7:business?4.23:3.74)))
    const typeAt=w<1.24||cabin?W.render:wall
    const alcove=hasAlcove(spec,w)
    const material=alcove?entrance(spec,typeAt):typeAt
    const offset=part?.024:0
    if(apron){
      const extra=first-floor0
      b.wall(a,z1,c,z2,foot,first,nx,nz,material,tint,bays,1,offset,0,max(-.85,(foot-floor0)/extra))
    }
    if(top>first+.035){
      const k=apron?first:foot
      const rows=max(1,floors-(apron?1:0))
      b.wall(a,z1,c,z2,k,top,nx,nz,typeAt,tint,bays,rows,offset,0,(k-first)/floorHeight)
    }
    if(!level||w<2.7||part||cabin)continue
    if((tall||hdb)&&w>9&&bot<5){
      // Distinct breaks in the skyline and thin metal coping on top.
      b.wall(a,z1,c,z2,top-.45,top+.37,nx,nz,W.render,mask(tint,.86),w/4,.18,.115)
      if(!hq)continue
    }
    if(!hq)continue
    const x0=(u)=>a+nz*u,z0=(u)=>z1-nx*u
    if(old&&alcove){
      const middleX=(a+c)*.5,middleZ=(z1+z2)*.5
      if(sg.inside(middleX+nx*1.85,middleZ+nz*1.85))continue
      const count=min(5,max(1,round(w/5)))
      const height=first-.14,shade=seed%3?0xebe6cf:0xd2dfdc
      b.prism(a,z1,c,z2,height-.31,height,nx,nz,1.49,shade)
      for(let u=0;u<count;u++){
        const f=u*w/count+.075,l=(u+1)*w/count-.075
        const t=(seed+u*13)%16,U=(t>>2)%2,V=floor(t/8)+(3-t%4)/4
        b.wall(x0(f),z0(f),x0(l),z0(l),height-1.02,height-.31,nx,nz,W.boards,0xfff9e4,U+.987,V+.246,1.493,U+.006,V+.002)
        const sx=x0(f)+nx*1.17,sz=z0(f)+nz*1.17
        b.prism(sx,sz,sx+nz*.24,sz-nx*.24,foot,height-.3,nx,nz,.28,shade)
      }
      b.roof(a,z1,c,z2,top+.22,top-.16,nx,nz,.59,roofTint,W.terra,-.05)
      b.wall(a,z1,c,z2,top-.31,top-.13,nx,nz,W.render,shade,bays,.1,.59)
    }else if((business||hdb)&&w>5&&apron){
      const apron=business?1.15:.76
      b.prism(a,z1,c,z2,first-.23,first,nx,nz,apron,0xd4d1c5)
      const loops=min(12,max(1,round(w/(business?6.4:4.5))))
      for(let g=0;g<loops;g++){
        const s=g*w/loops+.08
        b.prism(x0(s),z0(s),x0(s+.27),z0(s+.27),foot,first-.22,nx,nz,apron*.81,0xc5c7c1)
      }
      if(tall&&w>12&&N<=32){
        const piers=min(9,max(2,round(w/5)))
        for(let j=0;j<=piers;j++){
          const u=j*(w-.284)/piers
          b.prism(x0(u),z0(u),x0(u+.256),z0(u+.256),first,top,nx,nz,.31,wall===W.bronze?0x596367:0xabbbc0)
        }
      }else if(hdb&&w>8&&N<48){
        const count=min(24,floors)
        for(let j=1;j<count;j++){
          const y=first+(top-first)*j/count
          b.roof(a,z1,c,z2,y,y,nx,nz,.57,0xe6dfd1)
          b.wall(a,z1,c,z2,y-.17,y,nx,nz,W.render,0xc7c2b8,bays,.18,.57)
        }
      }
    }
  }
}

function destructionStyle(f,sg){
  const profile=buildingProfile(f,sg)
  if(!profile||profile.use===USE.COVER)return null
  const {h,bot,flags,pts:p}=f
  const {old,business,warehouse,cabin,hdb,wall,tint,roof,roofTint,use,material,area,apron,longest,reverse,seed,paint,housingBlock}=profile
  const record=housingBlock&&(estate(f)||(f.hdbParent?.pts&&estate(f.hdbParent)))
  const housingGrid=housingBlock&&housingLevels(f,record)
  // A bomb can reach a block before the detailed street tile creates its
  // open ground floor. Build the same pier map that pedestrians use.
  if(record&&!f.voidDeck&&!bot&&!(flags&2)&&!record.shops&&record.year>=1968){
    housing(f,new Shell(),sg,1,{reverse,longest,seed,record,roofTint,paint:paint?tint:0,lid})
  }
  const floors=housingGrid?.floors??storeys(f,profile)
  const bayWidth=housingBlock?3.61:old?5.36:warehouse?7:business?4.23:3.74
  const isGlass=material===FINISH.GLASS||wall>=W.curtain&&wall<=W.bronze||business
  const windows=business?2:cabin?0:1
  const ridgePlan=terrace(f,profile,floors)
  const highrise=business&&!ridgePlan&&h-bot>=12.5&&h>=25&&area>105&&use!==USE.PARKING
  const office=highrise?designOffice(f,area,seed,tint,!!paint,wall):null
  const surfaceOffset=flags&2?(office ? .112 : .024):0
  const span=h-bot-(ridgePlan?.rise??0)
  const firstHeight=housingGrid?.firstHeight??(apron&&floors>1?min(4.4,span/floors*(old?1.22:1.12)):span/floors)
  function finish(w,ground){
    if(w<1.24||cabin)return W.render
    if(housingBlock)return ground&&!bot?record?.shops?W.shop:f.voidDeck?W.render:W.entry:W.flat
    const panel=office?.panel??wall
    return ground&&apron&&hasAlcove(profile,w)?entrance(profile,panel):panel
  }
  return {color:tint,roofColor:roofTint,material:isGlass?'glass':material===FINISH.METAL||warehouse?'metal':
    material===FINISH.WOOD?'wood':material===FINISH.BRICK||old?'brick':'stone',floors,bayWidth,windows,
    ridge:ridgePlan,metalRoof:roof===W.tin,surfaceOffset,firstHeight,
    glazing:(edge,u,ground)=>glazing(finish(edge.width,ground),u,reverse),
    paint(root,plan,panels,roofPatches,detail){
      const b=new Shell()
      for(const {edge,left,right,y,top,gable} of panels){
        const {x,z,dx,dz,nx,nz,width,bays}=edge
        if(gable){
          b.wall(x+dx*left,z+dz*left,x+dx*right,z+dz*right,y,top,nx,nz,W.render,roofTint,1,1)
          continue
        }
        if(office&&left===0&&right===width&&y===edge.foot&&top===plan.top){
          const [a,z1,c,z2]=reverse?[x+dx*width,z+dz*width,x,z]:[x,z,x+dx*width,z+dz*width]
          const i=(edge.i+p.length-2)%p.length
          officeSide(f,b,detail?2:0,{a,z1,c,z2,w:width,nx,nz,foot:y,floor0:plan.floor0,top,
            profile:office,index:i,seed,main:i===longest})
          continue
        }
        const k=finish(width,false),lower=finish(width,true)
        const first=apron?plan.first:plan.floor0
        const a=x+dx*left,z1=z+dz*left,c=x+dx*right,z2=z+dz*right
        const uv=u=>(reverse?width-u:u)*bays/width
        const draw=(lo,hi,s,v0,v1)=>b.wall(a,z1,c,z2,lo,hi,nx,nz,s,office?.shade??tint,
          uv(right),v1,surfaceOffset,uv(left),v0)
        if(apron&&y<first){
          const end=min(first,top),height=first-plan.floor0
          draw(y,end,lower,max(-.85,(y-plan.floor0)/height),(end-plan.floor0)/height)
        }
        const start=apron?max(y,first):y
        if(top>start){
          const height=(plan.top-first)/max(1,floors-(apron?1:0))
          draw(start,top,k,(start-first)/height,(top-first)/height)
        }
        if(!detail||right-left<1.5||flags&2)continue
        if(old&&top===plan.top)b.roof(a,z1,c,z2,top+.22,top-.16,nx,nz,.59,roofTint,W.terra,-.05)
        if(old&&hasAlcove(profile,width)&&y<first-.45&&top>=first){
          b.prism(a,z1,c,z2,first-.45,first-.14,nx,nz,1.49,0xebe6cf)
        }else if((business||hdb)&&width>5&&apron&&y<first-.24&&top>=first){
          b.prism(a,z1,c,z2,first-.23,first,nx,nz,business?1.15:.76,0xd4d1c5)
        }
      }
      if(plan.slopes&&roofPatches.length)ridge(b,p,(longest+2)%8,plan.top,ridgePlan.rise,roofTint,roof,false,roofPatches)
      else for(const patch of roofPatches)lid(b,patch.pts,patch.top,roofTint,roof,false,p)
      if(office&&roofPatches.some(patch=>patch.pts===p))plantRoom(f,b,sg,detail?2:0,{longest,reverse,top:plan.top,seed,area})
      b.finish(root,detail?2:0,sg)
    }}
}
// The immediate neighbourhood gets a second batch. Rebuild it only on
// crossing a distance band, with hysteresis to avoid alternating frames at
// corners. Neighbourhoods do not recreate the rest of the city's geometry.
const active=new WeakMap()
function residence(root,sg,homes,context){
  let mesh
  function draw(){
    const b=new Shell()
    for(const item of homes)housing(item.f,b,sg,item.tier||1.5,item.info)
    if(!b.idx.length)return
    const previous=mesh
    mesh=b.finish(root,2,sg)
    mesh.name='Singapore • residential floors'
    mesh.geometry.addEventListener('dispose',e=>{
      if(e.target===mesh.geometry)context.groups.delete(update)
    })
    if(previous){previous.removeFromParent();previous.geometry.dispose()}
  }
  function update(p,allow){
    let changed=false
    for(const item of homes){
      const {f,tier}=item
      const d=hypot(max(0,f.left-p.x,p.x-f.right),max(0,f.top-p.z,p.z-f.bottom),max(0,p.y-sg.base(f)-f.h))
      const next=d<(tier===2?94:75)?2:d<(tier===1.5?185:164)?1.5:1
      if(next!==tier){
        if(!allow)return false
        item.tier=next;changed=true
      }
    }
    if(changed)draw()
    return changed
  }
  context.groups.add(update)
  if(context.player||context.eye)update(context.player||context.eye,true)
  else{for(const item of homes)item.tier=1;draw()}
  return mesh
}
export function buildBlock(root,sg,features,level,complete=false){
  const b=new Shell(),context=level===2?active.get(sg):null
  const homes=context?[]:null
  for(const f of features)tower(f,b,sg,level,homes,complete)
  const res=homes?.length?residence(root,sg,homes,context):null
  return b.finish(root,level,sg)||res
}
export function buildIcons(root,sg,player=null,stream){
  lightIcons(sg)
  portFeatures(sg)
  sg.destructionBuildingStyle=f=>destructionStyle(f,sg)
  sg.roofProfile=roofLookup(sg)
  const context={groups:new Set(),eye:null,player}
  active.set(sg,context)
  const list=[]
  function add(name,x,z,y,angle,factory,radius=3300){
    const site=new T.Group()
    site.position.set(x,y,z);site.rotation.y=angle
    site.name=name
    root.add(site)
    list.push({site,x,z,update:factory(site,sg),radius})
  }
  add('Marina Bay Sands',-2376,-954,2,1.148,integratedResort,5200)
  add('Raffles Place and Marina Bay',-3400,-860,2,0,financialDistrict,8120)
  add('South Beach and Bras Basah',beachOrigin.x,beachOrigin.z,beachOrigin.y,0,beachDistrict,8050)
  add('Singapore Flyer',FLYER.x,FLYER.z,FLYER.y,FLYER.angle,flyer,4350)
  add('ArtScience Museum',-2540.76,-1226.89,2,0,museum)
  buildIslands(add)
  add('Supertree Grove',groveOrigin[0],groveOrigin[2],groveOrigin[1],0,gardens,2620)
  add('Flower Dome and Cloud Forest',-1900,-1000,2,0,conservatories)
  add('Esplanade – Theatres on the Bay',theatreOrigin[0],theatreOrigin[2],theatreOrigin[1],0,durians,3500)
  const airportRange=5840
  add('Jewel Changi Airport',JEWEL.X,JEWEL.Z,0,-JEWEL.yaw,(site,sg)=>jewel(site,sg,stream,airportRange),airportRange)
  add('National Stadium',-852,-3255,sg.land(-852,-3255),.39,stadium,4450)
  add('Merlion Park',-3060,-1303,2.08,-.16,fountain,1375)
  add('The Helix',-2391,-1393,0,0,helix,2130)
  add('NS Square • November 2026',-2594,-1461,2,-Math.PI/8,square,2700)
  add('Marina South Pier',-2137.25,456.125,2,.6231,marinaPier,1470)
  add('Clifford Square',-3176.174,-1099.536,2,-.42635,clifford,576)
  return (p,t=0)=>{
    landmarkTime.value=t
    const jump=!context.eye||hypot(context.eye.x-p.x,context.eye.z-p.z)>410
    if(!context.eye)context.eye=new T.Vector3()
    context.eye.copy(p)
    for(const update of context.groups)if(update(p,true)&&!jump)break
    for(const {site,x,z,update,radius} of list){
      const r=hypot(p.x-x,p.z-z,p.y*.77)
      site.visible=r<radius
      if(site.visible&&update)update(r,t,p)
    }
  }
}
