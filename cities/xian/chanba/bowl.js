import {M} from './finishes.js'
import {bays,angle,deck,apron,ring,turnstile,access,front,inner,outer} from './stadium.js'

const {sin,abs,ceil}=Math
const dim=[.42,.42,.63,.63],lit=[.71,.71,.94,.94]

function side(f,p,t,u,r,h,j,shade,uv){
  f.quad(p,ring(t,...r,h),ring(u,...r,h),ring(u,...r,j),ring(t,...r,j),uv,shade)
}
function band(f,p,t,u,r,s,y,shade){
  f.quad(p,ring(t,...r,y),ring(u,...r,y),ring(u,...s,y),ring(t,...s,y),undefined,shade)
}
function end(f,p,t,r,s,h,j){
  f.quad(p,ring(t,...r,h),ring(t,...s,h),ring(t,...s,j),ring(t,...r,j))
}
function span(f,p,t,u,r,y,d){
  f.rod(ring(t,...r,y),ring(u,...r,y),d,p,4,d,false)
}

function stands(f,t,u,low,high,from,to,n,skip=0){
  const count=f.level>=2?n:f.level===1?ceil(n*.76):f.level===0?ceil(n/3):2
  const first=ceil(count*skip/n)
  const point=(t,i,j)=>{
    const x=low[0]+(high[0]-low[0])*i/count
    const z=low[1]+(high[1]-low[1])*i/count
    return ring(t,x,z,from+(to(t)-from)*j/count)
  }
  for(let i=first;i<count;i++){
    const a=point(t,i,i),b=point(u,i,i),c=point(u,i,i+1),d=point(t,i,i+1)
    const x=point(t,i+1,i+1),z=point(u,i+1,i+1)
    const spacing=from>20?54:from>10?42:35
    const width=(u-t)*spacing
    const start=t*spacing,y=(from>20?64:from>10?32:0)+Math.floor(i*n/count)
    const tone=i===0?dim:lit
    const stair=f.level>=0&&i>1&&Number.isInteger(t*2)
    const q=stair?.786:1
    const split=(a,b)=>a.map((v,j)=>v+(b[j]-v)*q)
    const face=split(a,b),back=split(d,c),top=split(x,z)
    f.quad(M.riser,a,face,back,d,[start,y,start+width,y+.38],tone)
    f.quad(M.seats,d,back,top,x,[start,y+.38,start+width,y+.99])
    if(stair){
      f.quad(M.concrete,face,b,z,top)
      if(f.level===2)f.quad(M.edge,face,b,c,back)
    }
    if(f.level===2){
      const seat=p=>[p[0]*.999,p[1]+.36,p[2]*.999]
      f.quad(M.seats,x,top,seat(top),seat(x),[start,y,start+width,y+.99],lit)
    }
  }
  if(first>0){
    f.quad(M.charcoal,point(t,first,first),point(u,first,first),
      point(u,count,first),point(t,count,first))
  }
}

function seating(f,t,u){
  const mid=(t+u)*.5
  const gate=turnstile(mid),tunnel=access(mid)
  if(!tunnel){
    side(f,M.dark,t,u,front,apron,1.36)
    side(f,M.panel,t,u,[65.88,99.88],.36,1.23)
    stands(f,t,u,front,inner,1.36,()=>deck,22)
  }
  for(const s of [t,u]){
    if(!tunnel&&access(s+(s===t?-.1:.1))){
      end(f,M.slate,s,front,inner,apron,deck)
      end(f,M.dark,s,inner,[117,136],apron,deck)
    }
    if(!gate&&turnstile(s+(s===t?-.1:.1))){
      end(f,M.slate,s,[91,121],[123,143],deck,13.14)
    }
  }
  if(tunnel)side(f,M.concrete,t,u,inner,deck-1.23,deck)
  if(f.level>=0){
    span(f,M.alu,t,u,inner,deck+1,.06)
    span(f,M.alu,t,u,inner,deck+.53,.037)
    f.rod(ring(t,...inner,deck),ring(t,...inner,deck+1),.051,M.steel,4,.051,false)
    side(f,M.slate,t,u,inner,deck,deck+.36)
    if(gate){
      span(f,M.light,t,u,[105,131],12.94,.124)
      span(f,M.light,t,u,[117,138],12.94,.124)
    }
  }
  if(!gate)side(f,M.slate,t,u,[91,121],deck,10.11)
  stands(f,t,u,[91,121],[105,131],10.11,()=>18.89,16,gate?6:0)
  side(f,M.steel,t,u,[105,131],18.89,21.68)
  side(f,M.glass,t,u,[104.96,130.96],19.18,21.16,undefined,[0,0,3,1])
  band(f,M.alu,t,u,[104.5,130.5],[105,131],21.68)
  const high=t=>39.8-8.21*sin(t*angle)**2
  stands(f,t,u,[104.5,130.5],[123,143],21.68,high,22)
  const cap=(t,h)=>ring(t,123,143,high(t)+h)
  f.quad(M.steel,ring(t,123,143,21.8),ring(u,123,143,21.8),cap(u,1.71),cap(t,1.71),undefined,dim)
  f.quad(M.glass,cap(t,0),cap(u,0),cap(u,1.71),cap(t,1.71),[0,0,4,1])
  f.quad(M.alu,cap(t,1.71),cap(u,1.71),cap(u,2.1),cap(t,2.1))
}

function arcade(f,t,u){
  const gate=turnstile((t+u)*.5)
  if(!access((t+u)*.5)){
    side(f,M.door,t,u,[117,136],apron,deck-1.21,dim,[0,0,4,2])
  }
  const c=[123,143],edge=[126,146]
  side(f,M.dark,t,u,c,gate?13.11:deck,22)
  if(f.level<0)return
  if(gate){
    side(f,M.charcoal,t,u,[123.12,143.12],13.11,14.18)
    side(f,M.light,t,u,[123.14,143.14],13.1,13.23)
    band(f,M.dark,t,u,[95,124],c,13.09)
  }else{
    side(f,M.door,t,u,[123.03,143.03],deck+.04,12.21,dim,[0,0,5,1])
    side(f,M.glass,t,u,[123.16,143.16],15.5,18.74,lit,[0,0,4,1])
    band(f,M.alu,t,u,c,edge,13.02)
    side(f,M.concrete,t,u,edge,12.75,13.2)
    if(f.level>=1){
      span(f,M.stainless,t,u,edge,14.25,.058)
      span(f,M.stainless,t,u,edge,13.83,.032)
      f.rod(ring(t,...edge,13.1),ring(t,...edge,14.25),.061,M.steel,4,.061,false)
    }
  }
  band(f,M.concrete,t,u,c,edge,19.37)
  side(f,M.alu,t,u,edge,19.18,19.76)
  if(f.level>=1&&!gate){
    const point=y=>ring(t,123.42,143.42,y)
    f.rod(point(deck),point(26),.48,M.concrete,4,.48,false)
    f.rod(point(19),ring(t+.25,123,143,25),.26,M.steel,4,.26,false)
    f.rod(point(12.8),ring(t+.23,126,146,deck),.29,M.steel,4,.29,false)
  }
}

function podium(f,t,u){
  const a=ring(t,66.4,100.4,apron),b=ring(u,66.4,100.4,apron)
  const p=[0,apron,0]
  f.quad(M.field,p,a,b,p,[0,0,a[0],a[2],b[0],b[2],0,0])
  band(f,M.slate,t,u,[66.4,100.4],[150,159],apron,dim)
  band(f,M.edge,t,u,[150,159],[174,182],apron,[.57,.57,.89,.89])
  side(f,M.slate,t,u,[174,182],-.42,apron)
  band(f,M.concrete,t,u,inner,outer,deck-1.24,dim)
  band(f,M.dark,t,u,inner,[124,144],deck)
  band(f,M.edge,t,u,[124,144],[137,147],deck,[.52,.52,.71,.71])
  band(f,M.stone,t,u,[137,147],outer,deck,[.72,.72,.95,.95])
  side(f,M.alu,t,u,outer,deck-1.24,deck)
  if(f.level<0)return
  side(f,M.steel,t,u,outer,deck-1.28,deck-1)
  side(f,M.slate,t,u,[154,162],deck-1.66,deck-1.22)
  const a0=ring(t,137,147,deck+.025),a1=ring(u,137,147,deck+.025)
  const b0=ring(t,165.9,173.9,deck+.025),b1=ring(u,165.9,173.9,deck+.025)
  function point(a,b,q){return [a[0]+q*(b[0]-a[0]),a[1],a[2]+q*(b[2]-a[2])]}
  const j=4*(t%1),l=abs(2-j)/2,r=abs(1-j)/2
  f.quad(M.slate,point(a0,b0,l),point(a1,b1,r),point(a1,b1,r+.04),point(a0,b0,l+.04))
  if(!Number.isInteger(t-.5))return
  f.rod(ring(t,153,161,0),ring(t,153,161,deck-1.25),.74,M.concrete,8,.74,false)
  f.rod(ring(t,153,161,deck-2.45),ring(t,153,161,deck-1.24),.74,M.alu,8,1.62,false)
}

function goals(f){
  for(const s of [-1,1]){
    const z=s*52.5,top=apron+2.44,d=z+s*1.76
    f.rod([-3.66,top,z],[3.66,top,z],.065,M.white,8,.065,false)
    for(const x of [-3.66,3.66]){
      f.rod([x,apron,z],[x,top,z],.064,M.white,8,.064,false)
      f.rod([x,apron,d],[x,top,d],.024,M.steel,4,.024,false)
      f.quad(M.nets,[x,apron,z],[x,top,z],[x,top,d],[x,apron,d],[0,0,24,18])
    }
    f.quad(M.nets,[-3.66,apron,d],[3.66,apron,d],[3.66,top,d],[-3.66,top,d],[0,0,72,24])
    f.floor(-3.66,z,3.66,d,top,M.nets,[0,0,72,18])
    const panel=s*128
    f.box(0,32,panel,22,9.6,1.1,M.steel)
    f.wall(-10.61,32.36,10.61,41.26,panel-s*.57,M.panel)
    for(const x of [-9,9])f.box(x,41.5,panel,.46,4.2,.51,M.alu)
  }
}

export function bowl(f){
  for(let i=0;i<bays*4;i++){
    const a=i/4,b=a+.25
    podium(f,a,b)
    seating(f,a,b)
    arcade(f,a,b)
  }
  if(f.level>=0)goals(f)
}
