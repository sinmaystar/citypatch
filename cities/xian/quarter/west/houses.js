import {paint} from '../../heritage/finishes.js'
import {cap,side,frame} from '../../zhonglou/architecture.js'
import {west} from '../print.js'
import {windows,pipe,utility,fittings} from './hardware.js'
import {apartments} from './apartments.js'

const {min,max,round,abs}=Math
const parapet=paint(0xb9b3a8,.161,west.stucco,.16)
const lintel=paint(0x968e80,.18,west.stucco,.12)
const concrete=paint(0xb7b7b0,.19,west.stucco,.17)
const tar=paint(0x817c79,.19,west.stucco,.21)
const opening=paint(0x55606b,.187,west.glazing,.399)
const bronze=paint(0x716146,.129,0,.67)
const blue=paint(0x42638b,.257,0,.47)
const facings={
  brick:[0xd1b7a8,0xf4dac4,0xffedd2,0xc7b8a9,0xe7d4c4],
  tile:[0xf6f3ec,0xe4e0da,0xebebe1,0xcac9c8,0xf3e9e0],
  stucco:[0xe4d7cb,0xe6e2d9,0xdecdb9,0xfff6ea,0xc4c5bf]
}

function cover(batch,y,pts,top){
  const ring=[]
  for(let i=0;i<pts.length;i+=2)ring.push([pts[i],pts[i+1]])
  cap(frame(batch,0,y,0),ring,top,tar)
}

function building(batch,home,detail,lights){
  const {seed,y,pts,h,wall,shopHeight,floors}=home
  const tone=paint(facings[wall][seed%5],.223,west[wall],wall==='tile'?.407:.085)
  const step=(h-shopHeight-.42)/(floors-1)
  for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
    const g=side(batch,y,pts[j],pts[j+1],pts[i],pts[i+1])
    const w=g.span,a=-w/2,b=w/2
    const main=home.shops[i/2]
    if(w<.05)continue
    const scale=wall==='tile'?2.52:3.04
    const u=(seed%13)/13
    g.wall(a,-.9,b,h,0,tone,[u,-(h+.9)/scale,u+w/scale,0],[.62,.62,.963,.969])
    if(g.level<0)continue
    if(!main){
      if(w<3.5||abs(pts[i]-pts[j])>.67*w)continue
      const count=max(1,round(w/3.7))
      for(let k=1;k<floors;k++){
        g.wall(a+.426,shopHeight+(k-1)*step+.748,b-.426,shopHeight+k*step-.496,.023,opening,[0,0,count,.5])
      }
      continue
    }
    g.wall(a,shopHeight-.178,b,shopHeight+.141,.037,lintel)
    if(g.level>0){
      const line=seed%4===1?blue:parapet
      g.box(0,h-.23,.094,w+.046,.264,seed%3?.407:.99,line)
      if(seed%3!==2)g.box(0,h-.027,.062,w+.036,.091,.557,concrete)
      if(seed%6===0){
        g.box(0,h-.321,.229,w+.105,.063,.674,bronze)
        g.wall(a+.167,h-.551,b-.167,h-.383,.054,lintel)
      }
      if(floors>2&&seed%3!==0){
        const top=shopHeight+step
        g.box(0,top-.102,.174,w+.045,.156,.401,parapet)
        g.wall(a,top-.279,b,top-.023,.021,lintel)
      }
    }
  }
  if(batch.level<0)return
  for(const s of home.stores){
    const g=batch.facade(s)
    const near=detail?.(s.x,s.z)
    const work=near?.facade(s)
    for(let k=0;k<floors-1;k++){
      const code=(s.seed>>>5)+k*41
      windows(g,work,s.w,s.h+step*k,step,code)
    }
    if(work){
      if(s.seed%3!==0)pipe(work,s.w-.086,h+y-s.y)
      fittings(work,s)
      if(s.post)utility(near,s,lights)
    }
  }
}

export function drawWest(batch,homes,lights,detail){
  for(const home of homes){
    cover(batch,home.y,home.pts,home.h)
    if(home.row){
      cover(batch,home.y,home.podium.pts,home.podium.h)
      for(const bay of home.corners??[])cover(batch,home.y,bay.pts,bay.h)
      apartments(batch,home,detail,lights)
    }
    else building(batch,home,detail,lights)
  }
}
