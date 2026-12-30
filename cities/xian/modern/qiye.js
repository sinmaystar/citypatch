import {at,front,footprint,rectangle,oval} from './plan.js'
import {entrance} from './business.js'
import {SMOKED,LOBBY,LOUVRE,METAL,LIMESTONE} from './finishes.js'

const {atan2,hypot,round}=Math
const ledge=0xd8d5c9,granite=0x858582,metal=0x4c5459

// Use the longest frontage facing the Xifeng service road. At J11
// and J12 this is one section of a stepped outline.
function edge(ring){
  let span=0,axis
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length]
    const w=hypot(b[0]-a[0],b[1]-a[1])
    if(b[0]>a[0]&&b[1]<a[1]&&w>span){
      span=w
      axis=front(a,b,0)
    }
  }
  return axis
}

export function qiye(site,f,{floors}){
  const ring=footprint(f)
  const face=edge(ring),angle=atan2(face.s,face.c)
  const base=4.36,step=3.89,top=f.h
  site.solid(ring,0,base,LOBBY,0x58666c,1,1.42)
  site.solid(ring,base,top-.85,SMOKED,0x576871,floors-1,1.54)
  site.solid(ring,top-.85,top,LOUVRE,granite,1,1,0x898883)
  const width=floors===5?13.55:9.62
  const canopy=entrance(site,face,width,3.81,3.84,null,granite)
  const depth=12.13
  site.yard(...at(face,0,depth*.5),width+4.84,depth,angle,undefined,0xa49f95)
  for(const s of [-1,1]){
    const u=s*(width*.5+1.28)
    site.hedge(...at(face,u,8.25),1.67,5.42,angle,'ginkgo')
    site.post(...at(face,u,4.53),3.67)
  }
  // Continue to the footway. The setbacks vary along the service road.
  const road=site.data.road(...at(face,0,depth),30)
  if(road){
    const length=road.d-road.f.h*.5-1.3
    if(length>0)site.yard(...at(face,0,depth+length*.5),4.84,length,angle)
  }
  const plant=at(face,0,-10.24)
  site.solid(rectangle(...plant,7.24,4.67,angle),top,top+2.07,LOUVRE,granite)
  const fans=[-1,1].map(s=>{
    const pt=at(face,s*4.62,-10.24)
    site.solid(rectangle(...pt,1.76,2.825,angle),top,top+1.467,LOUVRE,0xaaa99d)
    return {pt,s}
  })
  site.detail=p=>{
    p.trim(ring,top-.18,.427,ledge,METAL,.36)
    for(let i=0;i<floors-1;i++){
      const h=base+i*step
      p.trim(ring,h-.21,.891,ledge,LIMESTONE,.814)
      if(p.level>=0)p.trim(ring,h-.66,.662,metal,METAL,.094)
    }
    if(p.level<0)return
    canopy(p)
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length],w=hypot(a[0]-b[0],a[1]-b[1])
      const wall=front(a,b,0),n=round(w/5.68)
      for(let j=0;j<n;j++){
        const u=(j/n-.5)*w
        // The first pier straddles the corner. Wrap it back into the
        // adjoining facade so the short returns stay closed in profile.
        p.box(wall,u-.296,u+.296,site.y+base,site.y+top-.84,-.27,.394,granite,LIMESTONE)
        if(p.level>0){
          p.box(wall,u-.317,u+.317,site.y-.62,site.y+base,-.24,.248,metal)
          p.box(wall,u-.365,u+.365,site.y-.62,site.y+.54,-.27,.298,granite)
          const a=u+.294,b=u+w/n-.294,y=site.y
          p.band(wall,a,b,y-.45,y+.22,0,.193,granite)
          p.band(wall,a,b,y+2.73,y+2.819,0,.137,metal)
          p.band(wall,a,b,y+3.32,y+3.74,0,.179,metal,false,LOUVRE)
          p.panel(wall,a,b,y+.971,y+1.048,.044,METAL,ledge)
          for(const s of [.25,.5,.75]){
            const bar=a+s*(b-a)
            p.band(wall,bar-.036,bar+.036,y+.21,y+3.33,0,.115,metal,true)
          }
        }
      }
    }
    if(p.level<1)return
    for(const {pt,s} of fans){
      p.prism(oval(...pt,.67,12),top+1.467,top+1.602,METAL,metal)
      const a=at(face,s*3.12,-9.56),b=at(face,s*4.62,-9.56)
      p.link(a,top+.47,b,top+.47,.17,ledge)
    }
  }
}
