import {at,front,footprint,rectangle} from './plan.js'
import {BALCONY,CONDENSER,LOBBY,LOUVRE,METAL,RENDER,ROOM,STAIR,WARM} from './finishes.js'

const {atan2,hypot,round,abs}=Math
const cream=0xe5d1b4,grey=0xa39681,shade=0x514239,bronze=0x3e3936
const lobby=3.63

// A service stair, its lobby and the lift overrun share the same axis.
// The north approach is narrow at the western ends of blocks 10 and 17.
function entrance(site,side,u,height){
  const angle=atan2(side.s,side.c)
  const box=(v,w,d)=>rectangle(...at(side,u,v),w,d,angle)
  const clear=!site.data.inside(...at(side,u,2.92))
  const reach=clear?2.72:1.18
  const room=box(-2.81,5.24,4.18)
  site.solid(room,height,height+2.85,LOUVRE,0x948a7f,1,1.4,0xa5a09a)
  site.solid(box(.13,3.68,.42),0,lobby,LOBBY,0x536069,1,.89)
  site.solid(box(reach*.5,5.26,reach),3.14,3.47,METAL,grey,1,1,0x736f6b)
  if(clear)site.yard(...at(side,u,2.07),6.38,4.13,angle,undefined,0xb6afa6)
  site.pool(...at(side,u,1.53),5.91,.76,.29)
  return p=>{
    p.trim(room,height+2.78,.19,cream,METAL,.167)
    const y=site.y
    p.band(side,u-2.64,u+2.64,y+3.21,y+3.32,reach-.015,reach+.061,bronze)
    p.band(side,u-2.33,u+2.33,y+3.128,y+3.172,.52,reach-.13,0xffe1ae,true,WARM)
    for(const s of [-1,1]){
      p.slab(...at(side,u+s*1.975,.194),.442,.567,-.5,lobby,shade,RENDER,angle)
      p.slab(...at(side,u+s*.891,.392),.094,.126,-.19,3.112,bronze,METAL,angle)
      p.slab(...at(side,u+s*.116,.468),.046,.041,.85,1.67,cream,METAL,angle)
    }
    p.slab(...at(side,u,.394),3.61,.144,2.37,2.48,bronze,METAL,angle)
    p.slab(...at(side,u+1.335,.397),.431,.152,1.133,1.59,bronze,METAL,angle)
  }
}

function elevation(site,side,width,wing,home,h){
  const {floors,paint}=home
  const high=h-.81
  const angle=atan2(side.s,side.c)
  const stacks=[],doors=[],piers=[]
  function stack(u,w,d,kind,colour){
    // Give the ground floor and all upper floors a stable window column.
    const id=round(abs(side.x*7.34+side.z*3.14+u*5.51))%1024
    stacks.push({u,w,d,kind,colour,id})
    if(d>.47)site.block(rectangle(...at(side,u,d*.5),w,d,angle),lobby,high)
  }
  const units=round(width/25)
  if(width>20&&side.c<0){
    for(let i=0;i<units;i++){
      const span=width/units,u=(i+.5-units*.5)*span
      doors.push(entrance(site,side,u,h))
      stack(u,3.46,.84,STAIR,shade)
      for(const s of [-1,1]){
        piers.push([u+s*1.997,.522,1.043])
        stack(u+s*span*.189,2.36,.413,ROOM,grey)
        stack(u+s*span*.292,1.24,.322,CONDENSER,shade)
        stack(u+s*span*.408,2.87,.527,ROOM,paint)
      }
    }
  }else if(side.c>.74){
    const count=Math.max(1,round(width/8.24)),span=width/count
    for(let i=0;i<count;i++){
      const u=(i+.5-count*.5)*span,s=i%2?1:-1
      stack(u-s*span*.259,span*.381,.87,BALCONY,shade)
      stack(u+s*span*.062,span*.142,.452,CONDENSER,bronze)
      stack(u+s*span*.299,span*.254,.39,ROOM,grey)
    }
  }else{
    // The surveyed wings at 38 and 39 have occupied returns as long
    // as the end walls. The slab blocks have a much plainer gable.
    stack(-width*.299,1.32,.265,wing?ROOM:CONDENSER,shade)
    if(wing){
      stack(width*.197,width*.286,.647,BALCONY,grey)
      piers.push([width*.386,.512,.751])
    }else if(width>11){
      stack(width*.29,1.86,.37,ROOM,paint)
    }
  }
  return p=>{
    const y=site.y
    const band=(u,w,d,lo,hi,tint)=>p.band(side,u-w/2,u+w/2,y+lo,y+hi,0,d,tint,true)
    for(const [u,w,d] of piers)band(u,w,d,lobby-.22,h,cream)
    for(const {u,w,d,kind,colour,id} of stacks){
      const left=u-w*.5,right=u+w*.5
      const start=y+lobby,end=y+high
      p.panel(side,left,right,start,end,d,kind,colour,id+1,floors,id,1)
      for(const [a,b] of [[left,d],[right,0]]){
        const edge=at(side,a,b),back=at(side,a,d-b)
        p.face(p.p(back,lobby),p.p(edge,lobby),p.p(edge,high),p.p(back,high),METAL,shade)
      }
      if(p.level<0)continue
      band(u,w+.17,d+.116,high,high+.17,cream)
      band(u,w+.08,d+.063,lobby-.214,lobby,shade)
      if(p.level<1)continue
      if(kind===CONDENSER){
        const pipe=at(side,right+.087,d*.68)
        p.link(pipe,-.29,pipe,h-.54,.113,grey)
      }
      if(p.level===2&&kind===BALCONY){
        for(let j=1;j<floors-1;j++){
          const t=lobby+(high-lobby)*j/(floors-1)
          p.band(side,left-.056,right+.056,y+t-.026,y+t+.111,0,d+.114,cream)
        }
      }
    }
    if(p.level<0)return
    band(0,width,.077,-1.45,lobby-.067,grey)
    band(0,width,.105,-1.45,.37,shade)
    band(0,width,.173,lobby-.174,lobby,shade)
    for(const {u,w,kind,id} of stacks){
      if(kind===STAIR||kind===CONDENSER)continue
      p.panel(side,u-w*.5,u+w*.5,y+.28,y+lobby-.27,.124,ROOM,grey,id+1,1,id)
    }
    if(p.level>0)for(const door of doors)door(p)
  }
}

export function apartment(site,f,home){
  const {floors,paint}=home
  const ring=footprint(f)
  f.h=round((floors*3.03+.81)*10)/10
  f.wallTone=paint
  site.y=site.data.base(f)
  site.solid(ring,0,f.h,RENDER,paint,1,1,0x84817d)
  const walls=ring.map((a,i)=>{
    const b=ring[(i+1)%ring.length]
    const width=hypot(a[0]-b[0],a[1]-b[1])
    return elevation(site,front(a,b,0),width,ring.length>4,home,f.h)
  })
  site.detail=p=>{
    for(const wall of walls)wall(p)
    p.trim(ring,f.h-.129,.304,cream,METAL,.254)
    if(p.level>=0){
      p.trim(ring,f.h-.57,.228,shade,METAL,.127)
      p.trim(ring,f.h-3.91,.173,cream,METAL,.192)
    }
  }
}
