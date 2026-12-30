import {station} from './trails.js'
import {walkway} from './lamps.js'
import {cap} from './caps.js'
import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'

const {abs,ceil,max,min,round,sin}=Math
const dry=paint(0xbdb4a4,0,5)
const post=paint(0xded8c5,0,1,.16)
const stain=paint(0x615c48,0,2)
const olive=paint(0x696247,0,5)
const shade=[.54,.54,.93,.93]
const under=[.58,.58,.67,.67]
const fallen=[0x765636,0x80683c,0x62502f,0x875d32,0x926e4b].map(c=>paint(c,0,17))

function stepsMaterial(run,base){
  if(run.style==='track')return run.hollow?M.hollow:M.trail
  return run.style==='ridge'?M.stair:base
}

function point(run,t,v,h){
  const [u]=station(run,t,v)
  return [u,h,v]
}

// Curled leaves collect against the posts. Keep each blade within
// its own tread, including the short runs on the east descent.
function litter(f,run,t,y,seed){
  if(seed()<.43)return
  const k=seed()<.5?-1:1
  for(let i=0,n=1+seed()*4;i<n;i++){
    const v=k*(run.d*.5-.071-.24*seed()**2)
    const [x]=station(run,t,v)
    const u=x+(seed()-.5)*.074
    const a=6.28*seed(),size=.022+.031*seed()
    const dx=size*Math.cos(a),dz=size*sin(a)
    const tint=fallen[Math.floor(seed()*fallen.length)]
    f.quad(tint,[u-dx,y+.007,v-dz],[u-dz*.41,y+.021,v+dx*.41],
      [u+dx,y+.006,v+dz],[u+dz*.5,y+.013,v-dx*.5],undefined,[.52,.86,.83,.69])
  }
}

// A transverse riser meets the last tread exactly even at a bend. The
// side walls use world height in their stone coursing so they don't tilt.
function stairs(f,run,base){
  const {d,w,rise,style}=run,b=d*.5,ridge=style==='ridge'||style==='track'
  const count=f.level>0?run.n:0,n=count||1
  const leaves=f.level===2&&count&&style==='ridge'?random(spotSeed(run.x*32,run.z*32)):null
  for(let i=0;i<n;i++){
    const a=i/n,c=(i+1)/n,y=rise*a,end=rise*c,h=count?y:end
    const p=point(run,a,b,y),q=point(run,c,b,h),r=point(run,c,-b,h),s=point(run,a,-b,y)
    // Keep each stone's vertical mortar joint aligned on the tread
    // and riser. Pairs of UV rows leave room for a continuous 0–1 run.
    const v=style==='ridge'&&count?(i+1)*2:0
    const uv=ridge?[b,v,b,v+1,-b,v+1,-b,v]:[p[0],b,q[0],b,r[0],-b,s[0],-b]
    f.quad(stepsMaterial(run,count?M.tread:M.flags),p,q,r,s,uv,[.75,.88,.87,.76])
    if(leaves)litter(f,run,(a+c)*.5,y,leaves)
    if(count){
      f.quad(ridge?M.riser:M.concrete,r,q,point(run,c,b,end),point(run,c,-b,end),[-b,v,b,v+1],
        rise<0?[.95,.95,.64,.64]:shade)
      if(f.level>=2&&!ridge){
        const t=rise>0?a:c,l=min(.046/w,.14/n)*(rise>0?1:-1)
        f.quad(M.nosing,point(run,t,b,y+.003),point(run,t+l,b,y+.003),
          point(run,t+l,-b,y+.003),point(run,t,-b,y+.003))
      }
    }
    for(const k of [-b,b]){
      const p=point(run,a,k,y),q=point(run,c,k,h)
      f.quad(M.wall,[p[0],base,k],[q[0],base,k],q,p,
        [p[0],base,q[0],base,q[0],h,p[0],y],shade)
    }
  }
  for(const t of [0,1]){
    const top=t*rise
    f.quad(M.wall,point(run,t,-b,base),point(run,t,b,base),point(run,t,b,top),point(run,t,-b,top),
      [-b,base,b,top],shade)
  }
}

function deck(f,run,base,wood){
  const {d,w,style}=run,b=d*.5,pontoon=style==='pontoon',ridge=style==='ridge'||style==='track'
  const h=pontoon?-.47:wood?-.27:base
  const p=point(run,0,b,0),q=point(run,1,b,0),r=point(run,1,-b,0),s=point(run,0,-b,0)
  if(wood||style==='dam')walkway(f,run,wood?M.slats:M.flags)
  else f.quad(stepsMaterial(run,M.flags),p,q,r,s,
    ridge?[b,0,b,1,-b,1,-b,0]:[p[0],b,q[0],b,r[0],-b,s[0],-b])
  for(const k of [-b,b]){
    const a=point(run,0,k,h),e=point(run,1,k,h)
    f.quad(wood?M.edge:M.wall,a,e,point(run,1,k,0),point(run,0,k,0),[a[0],h,e[0],0],shade)
    if(f.level<1||ridge)continue
    const v=k-Math.sign(k)*(wood?.104:.2)
    f.quad(wood?dry:M.nosing,point(run,0,k,.006),point(run,1,k,.006),
      point(run,1,v,.006),point(run,0,v,.006),[a[0],0,e[0],abs(k-v)])
    if(!wood&&base< -1.6){
      const y=style==='dam'?-1.43:-1.46
      f.quad(stain,[a[0],h,k*1.0007],[e[0],h,k*1.0007],[e[0],y+.27,k*1.0007],
        [a[0],y+.27,k*1.0007],[a[0],h,e[0],y+.27])
    }
  }
  for(const t of [0,1]){
    f.quad(wood?M.edge:M.wall,point(run,t,-b,h),point(run,t,b,h),
      point(run,t,b,0),point(run,t,-b,0),[-b,h,b,0],shade)
  }
  if(!wood)return
  f.quad(M.edge,point(run,0,-b,h),point(run,1,-b,h),point(run,1,b,h),point(run,0,b,h),
    [0,0,w,d],under)
  if(f.level<0)return
  const n=ceil(w/(pontoon?3.6:4.3))
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    if(pontoon){
      f.box(u,-.83,0,w/n-.09,.37,d-.3,M.black)
      continue
    }
    f.box(u,-.43,0,.29,.17,d-.08,M.edge)
    for(const k of [-1,1]){
      const v=k*(b-.39)
      f.rod([u,base,v],[u,-.41,v],.144,olive,f.level===2?7:4,.138,false)
      if(f.level>=1)f.rod([u,-1.37,v],[u,-.38,v-.74*k],.069,M.edge,5,.06,false)
    }
  }
}

// Keep the grooves in the cast branch rails the same scale along
// the raking spans and the uprights, including through the landings.
export function log(f,a,b,r,material=M.log,n=6,end=r){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
  const h=Math.hypot(dx,dz),d=Math.hypot(h,dy),u=h?dz/h:1,v=h?-dx/h:0
  const scale=r*.61
  let prev,next
  for(let i=0;i<=n;i++){
    const turn=i*2*Math.PI/n,c=Math.cos(turn),s=sin(turn)
    const x=u*c+dy*v/d*s,y=h/d*s,z=v*c-dy*u/d*s
    const w=r*(1+.074*sin(3*turn+a[1]*12))
    const ring=[a[0]+x*w,a[1]+y*w,a[2]+z*w]
    const crown=[b[0]+x*end,b[1]+y*end,b[2]+z*end]
    if(i)f.quad(material,prev,ring,crown,next,[(i-1)*scale,0,i*scale,d*.46])
    prev=ring;next=crown
  }
}

function branchFence(f,run,k){
  const v=k*(run.d*.5-.125),length=run.w+v*(run.end-run.start)
  const smooth=(t,h)=>point(run,t,v,run.rise*t+h)
  const spans=max(1,round(length/1.76)),close=f.level===2
  const seed=run.x*32.6+run.z*5.73+k*2.16
  const radius=.072+.008*sin(seed)
  for(let i=0;i<=spans;i++){
    const t=i/spans,phase=seed+i*16.72,u=smooth(t,0)[0]
    const height=1.12+.057*sin(phase)
    const rail=(t,h,j)=>smooth(t,h+.016*sin(j*16.72+seed))
    if(i<spans){
      const t1=(i+1)/spans
      log(f,rail(t,.996,i),rail(t1,.996,i+1),radius,M.log,close?7:4)
      log(f,rail(t,.35,i),rail(t1,.35,i+1),radius*.77,M.pole,close?6:4)
      if(close&&length>.85&&sin(phase)>.56){
        const a=t+(t1-t)*(.22+.077*sin(u))
        log(f,smooth(a,.327),smooth(t,.932),.04,M.pole,5,.034)
      }
    }
    if(!i&&run.afterTurn||i===spans&&length<.78&&!run.last)continue
    const y=run.rise*t
    const top=[u+.036*sin(phase),y+height,v+.026*sin(phase*4)]
    log(f,smooth(t,-.26),top,.119,M.pole,close?8:5,.092)
    if(!close)continue
    cap(f,top,.093,M.chip)
    if(sin(phase*2.2)>.04){
      const a=[u+.109*sin(phase),y+.74,v+k*.081]
      log(f,smooth(t,.584),a,.065,M.pole,5,.036)
      f.rod(a,[a[0],a[1]+.006,a[2]],.037,M.chip,5)
    }
  }
}

function handrail(f,run,k){
  const {d,w,rise,style}=run
  if(style==='ridge'&&f.level>0)return branchFence(f,run,k)
  const pale=style==='plank'||style==='dam'||style==='pontoon'||style==='span'
  const close=f.level>=2,far=f.level<=0
  const v=k*(d*.5-.125)
  const length=w+v*(run.end-run.start)
  const n=max(1,round(length/(pale?2.39:1.96)))
  const radius=style==='dam'?.092:pale?.049:.075
  const pole=pale?post:M.drift
  const smooth=(t,h)=>point(run,t,v,rise*t+h)
  const wire=(a,b,r,tint)=>f.rod(a,b,r,tint,close?6:4,r,false)
  if(far){
    const a=smooth(0,1),b=smooth(1,1)
    f.beam(a[0],a[1]-.062,b[0],b[1]-.062,v,.113,radius*1.8,pole,[0,0,length,1])
  }else{
    wire(smooth(0,.987),smooth(1,.987),radius,pole)
    wire(smooth(0,.47),smooth(1,.47),radius*.76,pole)
    if(pale&&close)wire(smooth(0,.25),smooth(1,.25),.022,M.iron)
  }
  const spacing=far?max(1,round(n/1.7)):n
  for(let i=0;i<=spacing;i++){
    const t=i/spacing,p=smooth(t,0),[u,y]=p
    if(!i&&style==='span'&&run.offset>w)continue
    if(far){
      f.wall(u-.076,y,u+.076,y+1,v,pole)
      continue
    }
    const h=1.104+(pale?0:.027*sin(u*33))
    const a=smooth(t,-.24),c=smooth(t,h)
    f.rod(a,c,radius*1.32,pole,close?7:4,radius*1.17,false)
    if(close){
      cap(f,c,radius*1.18,pale?M.nosing:M.cut,7)
      if(pale)f.box(u,y-.065,v,.165,.17,.165,M.concrete)
      else{
        f.rod([u-radius*k,y+.55,v],[u+radius*k,y+.68,v+k*.047],.056,M.bark,5,.033)
        f.rod([u,y+.917,v-.113],[u,y+.917,v+.113],.018,M.iron,5)
      }
    }
    if(i===spacing)continue
    const t1=(i+1)/spacing
    if(style==='dam'){
      const next=smooth(t1,0)
      f.beam(u,y,next[0],next[1],v,.38,.245,M.wall,[u,0,next[0],.38])
      f.beam(u,y+.38,next[0],next[1]+.38,v,.057,.267,M.nosing)
      for(let j=1;j<5;j++){
        const foot=smooth(t+(t1-t)*j/5,.43),head=smooth(t+(t1-t)*j/5,.93)
        wire(foot,head,.036,post)
      }
    }else if(!pale&&close){
      const twig=sin(u*9.6)>.1?.27:.76
      wire(smooth(t,.935),smooth(t+(t1-t)*twig,.475),.034,M.bark)
    }
  }
}

function span(f,run){
  const {w,rise,pier}=run,r=w*.5,b=run.d*.5
  walkway(f,run,M.slats)
  f.quad(M.edge,[-r,-.182,-b],[r,rise-.182,-b],[r,rise-.182,b],[-r,-.182,b],[0,0,w,2*b],under)
  for(const k of [-1,1]){
    const v=k*b
    f.quad(dry,[-r,-.182,v],[r,rise-.182,v],[r,rise,v],[-r,0,v],[-r,-.182,r,0])
    f.beam(-r,-.511,r,rise-.511,k*.91,.339,.287,M.edge,[-r,0,r,.34])
    if(!pier)continue
    f.rod([-r,-6.82,k*.91],[-r,-.63,k*.91],.24,M.concrete,f.level>0?10:5)
    if(f.level>0){
      f.rod([-r,-1.63,k*.91],[-r+1.72,-.52+rise*.33,k*.91],.084,M.drift)
      f.rod([-r,-1.63,k*.91],[-r-1.72,-.52-rise*.33,k*.91],.084,M.drift)
    }
  }
  if(pier)f.box(-r,-.805,0,.524,.301,2.49,M.concrete)
}

export function boardwalk(f,run,data){
  const {x,z,d,w,c,s,guard,style,rise}=run
  if(style==='span'){
    span(f,run)
    if(guard)for(const k of [-1,1])handrail(f,run,k)
    return
  }
  const wood=style==='wood'||style==='plank'||style==='pontoon'
  let base=min(0,rise)-1.92
  if(style!=='pontoon'){
    const n=ceil(w/8)
    for(let i=0;i<=n;i++)for(const v of [-.5*d,.5*d]){
      const [u]=station(run,i/n,v)
      const foot=data.land(x+u*c-v*s,z+u*s+v*c)-run.y
      base=min(base,foot-1.64)
    }
  }
  if(rise)stairs(f,run,base)
  else deck(f,run,base,wood)
  if(f.level>=0||style==='plank'||style==='dam')for(const k of [-1,1]){
    if(guard===k||guard===2)handrail(f,run,k)
  }
}
