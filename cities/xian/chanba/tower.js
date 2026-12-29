import {disc} from './parks.js'
import {tower} from './grade.js'

const {PI,abs,max,min,cos,sin}=Math
const c=cos(tower.angle),s=sin(tower.angle)
const local=(x,z)=>[(x-tower.x)*c+(z-tower.z)*s,(z-tower.z)*c-(x-tower.x)*s]

export const plinth=6.22,storey=11.26,run=4.8,verge=29,foot=46.7
export const floors=Array.from({length:7},(_,i)=>{
  const y=plinth+i*storey
  const wall=16.16-i*.992,bays=i<4?7:5
  return {i,y,wall,bays,gate:wall/bays,edge:wall+1.97,rim:22.57-i*1.167}
})
export const last=floors.at(-1)
export const gateway=i=>i===2?13.1:6.6
export const bed=3.7

export function surround(r,a,b,piece){
  for(const side of [-1,1]){
    piece(0,side*(r+b)*.5,2*r,r-b)
    piece(side*(r+a)*.5,0,r-a,2*b)
  }
}

function podium(park,site){
  park.block(site,0,0,verge*2,verge*2,plinth)
  park.plot(site,verge*2,verge*2,()=>tower.y+plinth)
  for(let i=0;i<4;i++){
    const angle=site.angle+i*PI/2,face={...site,angle}
    const [x,z]=park.point(face,0,(foot+verge)*.5),g=gateway(i)
    const v=(a,b)=>(z-b)*cos(angle)-(x-a)*sin(angle)
    const ramp=(a,b)=>tower.y+.17+(plinth-.17)*max(0,min(1,.5+v(a,b)/(foot-verge)))
    park.plot({kind:'step',x,z,angle},g*2,foot-verge,ramp)
    const parapet=(u,width,h)=>{
      const wall=park.block(face,u,(foot+verge)*.5,width,foot-verge,plinth+h)
      wall.roofY=(a,b)=>ramp(a,b)+h
    }
    if(i===2)parapet(0,2*bed,.78)
    for(const sign of [-1,1]){
      park.block(face,sign*(verge+g)*.5,verge-.12,verge-g,.24,plinth+1.1,plinth)
      parapet(g*sign,.43,1.12)
      if(i===2)parapet(bed*sign,.43,1.12)
    }
  }
}

function plate(park,site,u,v,w,d,y,thickness){
  const [x,z]=park.point(site,u,v)
  park.plot({...site,x,z},w,d,()=>site.y+y)
  park.block(site,u,v,w,d,y,y-thickness).platform=true
}

function stair(park,site,y){
  // Every dark floor turns the stair back towards the next balcony.
  plate(park,site,6.1,0,2.6,5.2,y+storey/2,.26)
  for(const side of [-1,1]){
    const [x,z]=park.point(site,0,side*1.3),bottom=y+(side>0?storey/2:0)
    const slope=(a,b)=>{
      const u=(a-x)*c+(b-z)*s
      return site.y+bottom+storey*.5*max(0,min(1,.5-side*u/(run*2)))
    }
    park.plot({kind:'step',x,z,angle:site.angle},2*run,2.6,slope)
    const slab=park.block(site,0,side*1.3,2*run,2.6,bottom+storey/2,bottom-.22)
    slab.roofY=slope;slab.platform=true
  }
}

function chamber(park,site,floor){
  const {i,y,edge,gate,wall,rim}=floor
  if(i){
    surround(edge,run,2.6,(u,v,w,d)=>plate(park,site,u,v,w,d,y,.41))
  }
  for(const sign of [-1,1])park.block(site,sign*4.28,6.26,2.43,1.25,y+2.1,y)
  const soffit=y+(i===0?4.97:6.21)
  for(let j=0;j<4;j++){
    const face={...site,angle:site.angle+j*PI/2}
    const section=wall-gate
    for(const side of [-1,1]){
      park.block(face,side*(gate+wall)*.5,wall,section+.31,.48,soffit,y)
    }
    if(i)park.block(face,0,edge-.085,2*edge,.17,y+1.14,y)
  }
  const roof=(u,v,w,d)=>{
    const cap=park.block(site,u,v,w,d,i===6?90:y+storey-.41,soffit)
    cap.roofY=(a,b)=>{
      const [p,q]=local(a,b),r=max(abs(p),abs(q))
      const peak=i===6?89.8:y+storey-.41
      const ridge=i===6?1.3:wall+.4
      return site.y+peak-(peak-soffit-.52)*max(0,min(1,(r-ridge)/(rim-ridge)))
    }
    park.shelter(cap)
  }
  if(i<6){
    surround(rim,7.5,2.65,roof)
    stair(park,site,y)
  }else{
    roof(0,0,rim*2,rim*2)
    plate(park,site,0,-1.3,run*2,2.6,y,.35)
  }
}

export function pagoda(park){
  const site=park.add('tower',tower.x,tower.z,tower)
  disc(park,site.x,site.z,45,'lawn',.086)
  disc(park,site.x,site.z,54,'stone',.17,45)
  podium(park,site)
  park.block(site,0,-3.99,3.7,2.6,81,plinth)
  park.block(site,0,0,run*2,.136,80,plinth)
  park.block(site,7.42,0,.18,5.36,80,plinth)
  for(const side of [-1,1])park.block(site,1.34,side*2.61,12.32,.18,80,plinth)
  for(const floor of floors)chamber(park,site,floor)
  park.block(site,0,0,1.46,1.46,99,89.4)
  for(const sign of [-1,1]){
    const r=sign*22.1
    park.walk(park.point(site,r,-23),park.point(site,r,23),()=>site.y+plinth,17)
    park.walk(park.point(site,-23,r),park.point(site,23,r),()=>site.y+plinth,17)
  }
}
