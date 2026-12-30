import {hash} from '../../../src/models/structures/kit.js'
import {leftGap,rightGap,unpainted} from './junctions.js'

const {PI,cos,sin,sqrt}=Math
const seal=0x3d3a33,metal=0x55534e,shadow=0x26241f

function grate(batch,at,x,z){
  const patch=(tint,a,b,c,d,y)=>batch.face(tint,at(x+a,z+b,y),at(x+a,z+d,y),at(x+c,z+d,y),at(x+c,z+b,y))
  patch(seal,-.412,-.218,.412,-.172,.017)
  patch(seal,-.412,.172,.412,.218,.017)
  patch(seal,-.412,-.172,-.361,.172,.017)
  patch(seal,.361,-.172,.412,.172,.017)
  for(let i=-4;i<=4;i++){
    const u=i*.076
    patch(metal,u-.019,-.172,u+.019,.172,.017)
  }
  for(let i=-5;i<5;i++){
    const u=(i+.5)*.076
    patch(shadow,u-.019,-.172,u+.019,.172,.017)
  }
}

export function inspectionCover(batch,at,x,z){
  const point=(i,r,y)=>at(x+r*cos(i*PI/10),z+r*sin(i*PI/10),y)
  const centre=at(x,z,.015)
  for(let i=0;i<20;i++){
    const a=point(i,.336,.016),b=point(i+1,.336,.016)
    batch.face(metal,centre,b,a)
    batch.face(seal,a,b,point(i+1,.388,.009),point(i,.388,.009))
  }
  for(let i=-3;i<=3;i++){
    const u=i*.074,r=sqrt(.079-u*u)
    batch.face(0x393730,at(x-r,z+u-.013,.026),at(x-r,z+u+.012,.026),
      at(x+r,z+u+.012,.026),at(x+r,z+u-.013,.026))
  }
}

// Position on the actual strip used for kerbs and markings, including
// the original section offsets at a tile seam. Each piece stays in one
// section, away from the mitre and the dropped kerb at a crossing.
export function utilities(batch,at,a,b,w,open,seed){
  if(open&unpainted||b-a<1.35)return
  const x=(a+b)*.5
  if(!(open&leftGap)&&hash(a,seed)<.087)grate(batch,at,x,-w+.289)
  if(!(open&rightGap)&&hash(seed,a,239)<.087)grate(batch,at,x,w-.289)
  if(!open&&hash(a,seed,2771)<.031)inspectionCover(batch,at,x,w-1.387)
}

function arrow(batch,at,x,z,dir){
  const p=(u,v)=>at(x+u*dir,z+v,.016)
  const paint=0xc4bfb2
  const tail=p(-1.367,-.132)
  batch.face(paint,tail,p(-1.367,.132),p(.46,.132),p(.46,-.132))
  for(const side of [-1,1]){
    batch.face(paint,p(.46,.132*side),p(.081,.493*side),p(1.327,0),p(.46,0))
  }
}

// The hotel access way runs west from South Street. The south half of
// this narrow road carries the eastbound arrow back towards the exit.
export function hotelDrive(batch,f,part,at,level){
  const {pts:p}=f
  if(p.length!==6||f.h<4.4||p[0]!==-68.25||p[1]!==153||p[4]!==-152.75||p[5]!==150.5||part.i!==4)return
  const across=f.h*.247
  arrow(batch,at,14.69,across,1)
  arrow(batch,at,26.63,-across,-1)
  arrow(batch,at,58.34,-across,-1)
  const x=8.6,z=f.h*.5-.161
  batch.face(0xcfc9b6,at(x,-z,.017),at(x,-.092,.017),at(x+.261,-.092,.017),at(x+.261,-z,.017))
  if(level<2)return
  inspectionCover(batch,at,18.564,-.547)
  for(const d of [11.7,38.63,63.27])for(const s of [-1,1])grate(batch,at,d,s*(z-.113))
}
