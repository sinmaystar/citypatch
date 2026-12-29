import {terrace} from './terrace.js'
import {landing} from './business.js'
import {at,frame,front,rectangle,roundCorners} from './plan.js'
import {METAL,HOTEL,GLASS,LOBBY,PRISM,LOUVRE,MEDIA,WARM,COOL,BEACON,OPAQUE} from './finishes.js'

const {PI}=Math
const angle=2.6
const axis=frame(-6155,7397,angle)
const local=(u,v)=>at(axis,u,v)
const shape=(w,d,u,v)=>rectangle(...local(u,v),w,d,angle)
const curve=(corners,radius)=>roundCorners(corners.map(([u,v])=>local(u,v)),radius,4)
const bronze=0x896346,steel=0xbfc5c2,dark=0x374149,aqua=0x90a3a6,amber=0xffd89a
const office=curve([[-13,34],[-5,-14.5],[-33,-33],[-52,-4],[-24,33],[-18,38]],[6,5,6,6,3.7,5])
const hotel=curve([[60,-36],[51,-40],[6,-20],[11,13],[27,18]],[5,4.7,6.5,5,8])
const belt=curve([[-13,34],[-9.7,15],[10.7,15],[27,18],[60,-36],[51,-40],[6,-20],[7.5,-11],
  [-5.6,-11],[-5,-14.5],[-33,-33],[-52,-4],[-24,33],[-18,38]],[6,5,3.9,8,5,4.7,6.5,3,3,1.6,6,6,3.7,5])

const shops=curve([[-22,37],[-14,38],[-10,27],[-14,23],[-35,23]],[4.1,3.4,1,1,4.5])
const atrium=curve([[-15,38.1],[-10.6,33],[-8,13],[-17,19],[-22,32]],1.1)
function canopy(p){
  const ledge=0xd5d8d5
  for(const u of [-8.38,-2.92]){
    const front=u< -5?54.5:50
    const start=29
    const deck=shape(5.31,front-start,u,(front+start)*.5)
    p.prism(deck,4.82,5.04,OPAQUE,ledge)
    p.trim(deck,4.84,.17,steel,METAL,.29)
    p.link(local(u-2.64,front),5.13,local(u+2.64,front),5.13,.18,bronze,METAL,.23)
    if(p.level>0){
      for(let i=-9;i<=9;i++){
        const x=u+i*.269
        p.link(local(x,start),4.78,local(x,front),4.78,.105,i%3===0?steel:amber,i%3===0?METAL:WARM,.104)
      }
      for(let v=front-2.48;v>start;v-=2.87)p.link(local(u-2.63,v),4.73,local(u+2.63,v),4.73,.179,steel,METAL,.11)
    }
    for(const v of [33,46.5]){
      p.slab(...local(u,v),1.14,.7,-.17,.17,0x9e8b78,METAL,angle)
      for(const side of [-1,1]){
        const leg=local(u+side*.31,v)
        p.link(leg,.16,leg,2.17,.26,bronze,METAL,.46)
        p.link(leg,2.07,local(u+side*1.96,v),4.83,.355,bronze,METAL,.46)
      }
      p.link(local(u-.354,v),2.2,local(u+.354,v),2.2,.46,bronze,METAL,.64)
    }
  }
  p.slab(...local(-8.38,54.46),3.64,.172,5.16,5.96,0x584635,METAL,angle)
  p.sign(frame(...local(-8.38,54.59),angle),'hall',5.15,3.22,.98)
  for(const v of [31,45.3]){
    p.slab(...local(-5.7,v),1.31,.55,-.18,3.6,bronze,METAL,angle)
    p.slab(...local(-5.7,v+.29),1.19,.065,.26,3.38,0xe6d7b7,OPAQUE,angle)
    p.sign(frame(...local(-5.7,v+.34),angle),'hall',2.72,1.12,.43,0x472e17)
    if(p.level===2){
      for(let i=0;i<5;i++)p.link(local(-6.12,v+.35),1.04+i*.27,local(-5.44,v+.35),1.04+i*.27,.017,dark)
      p.sign(frame(...local(-5.7,v+.34),angle),'name',.46,1.05,.25,0x472e17)
    }
  }
}

const screen=[[6,19],[27,19],[27,-10],[6,-10]].map(([x,z])=>local(x,z))
function truss(p){
  p.skin(screen,-.8,screen,100,PRISM,0x49616a,23,2.4)
  const n=p.level<0?4:p.level<1?8:16
  for(let i=0;i<4;i++){
    const y=i*25,a=i%2===0?6:27,b=33-a
    const edge=local(a,19.56),tip=local(b,19.56)
    p.link(edge,y,tip,y+25,1.02,bronze,METAL,.87)
    p.link(local(5.77,19.57),y,local(5.77,-10.27),y,.58,bronze)
    if(p.level< -1)continue
    for(let j=0;j<n;j++){
      const t=j/n,u=a+(b-a)*t,v=i%2===0?-10:19,w=9-v
      // Parallel fins below the fold become an open lattice above it.
      const d=19.23
      if(j>0)p.link(local(a,d),y+25*t,local(b-(b-a)*t,d),y+25,.35,bronze,METAL,.57)
      if(j>0)p.link(local(u,d),y,local(b,d),y+25*(1-t),.38,bronze,METAL,.58)
      const foot=local(5.8,v+(w-v)*t),head=local(5.8,w-(w-v)*t)
      p.link(foot,y,local(5.8,w),y+25*(1-t),j?.38:.87,bronze)
      if(j)p.link(local(5.8,v),y+25*t,head,y+25,.331,bronze)
      if(p.level>=1&&i>=2){
        p.link(foot,y,head,y+25,.239,steel)
        p.link(local(a+(b-a)*t,19.46),y,local(a+(b-a)*(1-t),19.46),y+25,.176,steel)
      }
    }
    if(p.level>=0)p.link(local(a,20.1),y,local(b,20.1),y+25,.115,amber,WARM)
  }
  for(const u of [6,27])p.link(local(u,19),-.7,local(u,19),100,.87,bronze)
  for(let v=-10;v<=14;v+=2.4){
    p.link(local(-11,v),99.7,local(13,v),99.7,.37,bronze,METAL,.68)
    if(p.level>=0)p.link(local(-10,v),99.34,local(11,v),99.34,.089,amber,WARM)
  }
  for(const v of [-9,14]){
    p.link(local(-8.24,v),9,local(-8.24,v),100,.58,bronze)
    p.link(local(5.88,v),80,local(5.88,v),100,.45,bronze)
  }
}

function street(p){
  p.prism(atrium,-1.4,22.3,GLASS,0x45606b,6,1.8)
  for(const v of [6,11,16.5,21.94])p.trim(atrium,v,.14,dark)
  p.prism(shops,-.76,10.43,HOTEL,0x758c90,2,2)
  p.trim(shops,5.1,.51,steel,METAL,.7)
  p.trim(shops,10.4,.47,steel,METAL,.62)
  p.trim(shops,10.62,.14,amber,WARM)
  for(let i=0;i<=4;i++){
    const a=shops[i],b=shops[i+1]
    p.face(p.p(a,10.72),p.p(b,10.72),p.p(b,17.5),p.p(a,17.5),MEDIA,0x703244)
  }
  if(p.level>=1){
    for(const ring of [office,hotel]){
      for(const [x,z] of ring){
        p.link([x,z],6.24,[x,z],99.5,.118,steel)
        p.link([x,z],110,[x,z],ring===office?213:153,.093,steel)
      }
    }
  }
  if(p.level>0){
    const door=front(atrium[9],atrium[10],.16)
    for(let i=-3;i<=3;i++){
      const a=at(door,i*1.29,0)
      p.link(a,-.15,a,4.2,.117,dark)
      if(i%2)continue
      for(const side of [-1,1]){
        const h=at(door,i*1.29+.16*side,.135)
        p.link(h,.45,h,1.79,.047,steel)
      }
    }
    p.link(at(door,-3.92,0),4.16,at(door,3.92,0),4.16,.26,0xffd69b,WARM,.123)
    p.sign(door,'maike',4.55,4.13,1.09)
  }
  canopy(p)
}

export function maike(site){
  site.reflect(-6133,7384,43,43,216)
  site.reflect(-6172,7423,31,59,155.4)
  site.block(office,0,216)
  site.block(hotel,0,155.4)
  site.block(belt,100,110)
  site.block(screen,0,100)
  site.block(atrium,0,22.3)
  site.block(shops,0,10.43)
  site.yard(-6160,7405,112,209)
  for(const u of [-8.38,-2.92]){
    for(const v of [33,46.5])site.block(shape(.91,.53,u,v),0,4.83)
    const end=u< -5?54.5:50
    site.block(shape(5.31,end-29,u,(29+end)*.5),4.76,5.26)
    site.pool(...local(u,41),13,.43,.48)
    site.pool(...local(u,51),11,.31,.37)
  }
  for(const v of [31,45.3])site.block(shape(1.31,.55,-5.7,v),0,3.6)
  for(const v of [30,39,48,57]){
    site.hedge(...local(8,v),7.1,2.33,angle+PI/2,'plane')
    site.post(...local(5.38,v))
  }
  for(const x of [-6194,-6176,-6158,-6140,-6122]){
    site.hedge(x,7311,11.3,3.4,0,'plane')
    site.post(x+6.8,7314)
    site.hedge(x,7502,x===-6140||x===-6158?6.1:9.7,3.2,0,'ginkgo')
  }
  const south=roundCorners(rectangle(-6151,7479,58,24),7,4)
  const patio=terrace(site)
  site.solid(south,0,16.21,LOBBY,0x677e84,3,2.48)
  for(let i=0;i<3;i++){
    site.hedge(-6199,7448+i*22,13.4,3.3,PI/2)
    site.post(-6195,7456+i*22)
  }
  site.detail=p=>{
    for(const [ring,h,floors,tint] of [[office,216,22,aqua],[hotel,155.4,10,0x9aaeaf]]){
      p.skin(ring,-1.3,ring,6.3,LOBBY,0x607784,1,2.13)
      p.skin(ring,6.3,ring,100,GLASS,tint,21,ring===office?1.58:1.95)
      p.skin(ring,110,ring,h-4,GLASS,tint,floors,1.58)
      p.skin(ring,h-4,ring,h,LOUVRE,0x627988)
      p.cap(ring,h,0x788288)
      p.trim(ring,h-.11,.33,steel)
      p.trim(ring,h-3.7,.42,ring===office?0xffd69b:0xc4aaff,COOL)
      if(p.level>=0){
        for(let i=0;i<ring.length;i+=10){
          p.link(ring[i],h,ring[i],h+.51,.22,0xff4325,BEACON)
        }
      }
    }
    p.prism(belt,100,110,PRISM,0x8fa6a9,2,1.7)
    for(const y of [100,110]){
      p.trim(belt,y,.9,steel,METAL,1.13)
      if(p.level>=0)p.trim(belt,y+.23,1,0xffe7ba,COOL,.12)
    }
    truss(p)
    landing(p,-6133,7389,216.08,9.16,false)
    patio(p)
    if(p.level<0)return
    street(p)
    for(const y of [5.1,10.3,16.2])p.trim(south,y,.46,steel,METAL,.63)
    p.trim(south,16.78,.148,amber,WARM)
    p.sign(front(office[19],office[20]),'name',203,16.1,3.67,0xffbf5a)
    p.sign(front(hotel[24],hotel[0]),'hyatt',147,25,3.86)
  }
}
