import {M} from './finishes.js'
import {sign} from './signs.js'
import {oak,post} from './timbers.js'
import {rise,crown,run,uprights,fences,ledges,ceiling} from './lookout.js'

const {hypot,ceil}=Math

function rail(f,a,b){
  const at=(t,h)=>[
    a[0]+(b[0]-a[0])*t,
    a[1]+(b[1]-a[1])*t+h,
    a[2]+(b[2]-a[2])*t
  ]
  const n=ceil(hypot(b[0]-a[0],b[2]-a[2])/1.52)
  for(let i=0;i<=n;i++)f.rod(at(i/n,-.18),at(i/n,1.19),.051,M.steel,4,.051,false)
  f.rod(at(0,1.16),at(1,1.16),.074,post,5,.074,false)
  if(f.level>0){
    for(let j=1;j<=6;j++)f.rod(at(0,j*.158),at(1,j*.158),.014,M.stainless,4,.014,false)
    f.rod(at(0,1.073),at(1,1.073),.017,M.light,4,.017,false)
  }
}

function stairs(f,i){
  const y=i*rise,side=i%2?-1:1,z=-1.4*side
  for(let j=0;j<16;j++){
    const x=((j+.5)/8-1)*run*side
    f.box(x,y+j*rise/16-.049,z,run/8,rise/16+.049,2.8,post)
    f.floor(x-run/16,z-1.4,x+run/16,z+1.4,y+(j+1)*rise/16+.007,oak,[0,0,2.8,run/8])
  }
  for(const v of [0,-2.8*side]){
    rail(f,[-run*side,y,v],[run*side,y+rise,v])
    f.rod([-run*side,y-.17,v],[run*side,y+rise-.17,v],.178,M.steel,5,.178,false)
  }
}

function roof(f){
  const point=(x,z,h=0)=>[x,ceiling(x,z)+h,z]
  for(const side of [-1,1]){
    const z=side*4.85
    for(let i=0;i<2;i++){
      const x=i?0:-7.54,u=i?7.54:0
      const a=point(x,0),b=point(u,0),c=point(u,z),d=point(x,z)
      f.quad(M.roof,a,b,c,d,[0,0,16,4])
      f.quad(oak,point(x,0,-.16),point(u,0,-.16),point(u,z,-.16),point(x,z,-.16),[0,0,7.54,4.85])
      f.rod(b,c,.19,post,4,.19,false)
      f.rod(a,d,.19,post,4,.19,false)
      f.rod(d,c,.19,post,4,.19,false)
      f.rod(point(x,z,-.15),point(u,z,-.15),.036,M.light,5,.036,false)
    }
    if(f.level>=0)for(let j=-7;j<=7;j++){
      f.rod(point(j,z,-.23),point(j,0,-.23),.092,M.wood,4,.094,false)
    }
  }
}

function binoculars(f,z){
  const x=7.7,y=crown
  f.rod([x,y,z],[x,y+.164,z],.233,M.steel,8,.193)
  f.rod([x,y+.1,z],[x,y+1.374,z],.067,M.stainless,7)
  f.box(x,y+1.364,z,.432,.161,.317,M.steel)
  for(const side of [-1,1]){
    const v=z+side*.084
    f.rod([x-.233,y+1.464,v],[x+.273,y+1.397,v],.053,M.stainless,8,.077)
    f.rod([x+.271,y+1.397,v],[x+.289,y+1.391,v],.056,M.glass,8)
  }
}

export function birdHide(f){
  for(const [x,z,w,d,h] of ledges){
    f.box(x,h-.26,z,w,.256,d,post)
    f.floor(x-w/2,z-d/2,x+w/2,z+d/2,h,oak,[0,0,w,d])
  }
  for(const [x,z] of uprights){
    f.box(x,-1,z,.345,ceiling(x,z)+1,.345,post)
    f.box(x,-.46,z,.49,.83,.49,M.slate)
    f.box(x,ceiling(x,z)-.74,z,.416,.17,.416,M.steel)
  }
  for(const side of [-1,1]){
    const z=side*3.66
    for(const s of [-1,1])f.rod([s*6.4,.24,z],[0,crown-.14,z],.152,post,4,.152,false)
    f.box(0,crown-.51,z,14.42,.28,.41,M.steel)
    if(f.level>=0)binoculars(f,side*3.71)
  }
  roof(f)
  if(f.level<0)return
  for(let i=0;i<4;i++)stairs(f,i)
  for(const [x,z,w,d] of fences)rail(f,[x-w*.5,crown,z-d*.5],[x+w*.5,crown,z+d*.5])
  for(let i=1;i<4;i++){
    const side=i%2?1:-1,x=side*6.01,y=i*rise
    rail(f,[x,y,-2.8],[x,y,2.8])
    for(const z of [-2.8,2.8])rail(f,[x,y,z],[side*run,y,z])
  }
  const face=f.batch.facade(f.frame.site,1)
  face.box(0,rise*2-.27,6.08,4.61,1.17,.161,M.steel)
  face.wall(-2.21,rise*2-.222,2.21,rise*2+.85,6.18,sign('hide'))
}
