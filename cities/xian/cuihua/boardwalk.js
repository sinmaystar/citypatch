import {station} from './trails.js'
import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'

const {abs,ceil,max,min,round,sin}=Math
const dry=paint(0xbdb4a4,0,5)
const post=paint(0xded8c5,0,1,.16)
const stain=paint(0x615c48,0,2)
const olive=paint(0x696247,0,5)
const shade=[.54,.54,.93,.93]
const under=[.58,.58,.67,.67]

function point(run,t,v,h){
  const [u]=station(run,t,v)
  return [u,h,v]
}

// A transverse riser meets the last tread exactly even at a bend. The
// side walls use world height in their stone coursing so they don't tilt.
function stairs(f,run,base){
  const {d,w,rise}=run,b=d*.5
  const count=f.level>0?run.n:0,n=count||1
  for(let i=0;i<n;i++){
    const a=i/n,c=(i+1)/n,y=rise*a,end=rise*c,h=count?y:end
    const p=point(run,a,b,y),q=point(run,c,b,h),r=point(run,c,-b,h),s=point(run,a,-b,y)
    const uv=[p[0],b,q[0],b,r[0],-b,s[0],-b]
    f.quad(count?M.tread:M.flags,p,q,r,s,uv,[.75,.88,.87,.76])
    if(count){
      f.quad(M.concrete,r,q,point(run,c,b,end),point(run,c,-b,end),undefined,
        rise<0?[.95,.95,.64,.64]:shade)
      if(f.level>=2){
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
  const {d,w,style}=run,b=d*.5,pontoon=style==='pontoon'
  const h=pontoon?-.47:wood?-.27:base
  const p=point(run,0,b,0),q=point(run,1,b,0),r=point(run,1,-b,0),s=point(run,0,-b,0)
  f.quad(wood?M.slats:M.flags,p,q,r,s,[p[0],b,q[0],b,r[0],-b,s[0],-b])
  for(const k of [-b,b]){
    const a=point(run,0,k,h),e=point(run,1,k,h)
    f.quad(wood?M.edge:M.wall,a,e,point(run,1,k,0),point(run,0,k,0),[a[0],h,e[0],0],shade)
    if(f.level<1)continue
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

function handrail(f,run,k){
  const {d,w,rise,style}=run
  const pale=style==='plank'||style==='dam'||style==='pontoon'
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
    if(far){
      f.wall(u-.076,y,u+.076,y+1,v,pole)
      continue
    }
    const h=1.104+(pale?0:.027*sin(u*33))
    const a=smooth(t,-.24),c=smooth(t,h)
    f.rod(a,c,radius*1.32,pole,close?7:4,radius*1.17,false)
    if(close){
      f.rod(c,smooth(t,h+.02),radius*1.18,pale?M.nosing:M.cut,7)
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

export function boardwalk(f,run,data){
  const {x,z,d,w,c,s,guard,style,rise}=run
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
  if(f.level>=0)for(const k of [-1,1]){
    if(guard===k||guard===2)handrail(f,run,k)
  }
}
