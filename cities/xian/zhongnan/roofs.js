import {P} from './finishes.js'

const {abs,cos,max,min,round,sin}=Math

function chime(f,x,y,z,r){
  const ring=(lo,hi,b,t)=>f.rod([x,y+lo*r,z],[x,y+hi*r,z],r*b,P.bronze,8,r*t,false)
  ring(-2.85,-1.13,1,.56)
  ring(-3,-2.79,1.11,1.03)
  ring(-1.18,-.94,.65,.33)
  ring(-.97,0,.09,.09)
  ring(-3.52,-1.1,.081,.081)
  ring(-3.72,-3.42,.21,.15)
}

function ridgeEnd(f,k,x,h,r,p){
  const point=(t,y,z=0)=>[k*(x+t*r),h+y*r,z*r]
  const form=[[-1.54,.01,.34],[-.54,.17,.57],[.19,.76,.49],[.28,1.46,.36],[-.29,1.89,.12],[-.65,1.58,.035]]
  for(let j=1;j<form.length;j++){
    const [a,b,m]=form[j-1],[c,d,n]=form[j]
    f.rod(point(a,b),point(c,d),r*m,p,7,r*n,false)
  }
  if(f.level<2)return
  for(const s of [-1,1]){
    f.rod(point(-.6,.46,.17*s),point(-.69,.46,.59*s),r*.21,p,7,r*.15)
    f.rod(point(.28,.96,.19*s),point(.73,1.97,.47*s),r*.14,p,6,r*.024)
  }
  f.rod(point(-1.25,.23),point(-1.02,.97),r*.26,p,6,r*.031)
}

function cut(f,edge,a,b,h,d,p){
  const [x,y,z]=a,[u,v,w]=b
  f.quad(p,[x,y+h,z],[u,v+h,w],[u,v+d,w],[x,y+d,z],[0,0,(u-x)*2.7,1])
  if(edge)f.rod(a,b,edge,p,5,edge,false)
}

// The swept corner is shared by the long eave and the short return.
// Standing gables start at the break. A skirt stops at an open balcony.
export function roof(batch,site,w,d,y,rise,kind='gold',skirt){
  const red=kind==='russet',gilded=kind==='gold',simple=kind==='plain',level=batch.level
  const full=gilded&&level===2
  const nx=level<0?4:level===0?6:full?14:8
  const rows=level<0?[0,.46,1]:level>0?[0,.13,.28,.46,.69,1]:[0,.24,.46,1]
  const end=skirt?1:.46
  const half=w*.5,depth=d*.5
  const reach=skirt?half-skirt[0]:simple?0:min(depth*1.24,half*1.08)
  const length=skirt?depth-skirt[1]:depth
  const flare=min(w,d)*(gilded?.092:simple?.017:.056)
  const board=gilded?P.rust:P.larch,tile=gilded?P.gold:red?P.clay:site.aged?P.slate:P.ash
  const roll=gilded?P.roll:red?P.terracotta:P.edge
  const thick=min(.221,max(.115,d*.023))
  const height=t=>y+rise*t*(.415+.585*t)
  for(let side=0;side<4;side++){
    const across=side%2!==0,f=batch.facade(site,side)
    if(simple&&across)continue
    function at(u,t,delta=0){
      const a=half-reach*min(t,end),b=depth-length*t
      const tip=flare*abs(u)**5*max(0,1-t/end)**2
      return [u*(across?b:a),height(t)+tip+delta,across?a:b]
    }
    // Hang fittings from the chord on the built eave, not the curve
    // between its vertices. The two differ most at a raised corner.
    function eave(t,dy=0){
      const step=2/nx,u=1-step*Math.ceil((1-t)/step)
      const a=at(u,0,dy),b=at(u+step,0,dy)
      return [a[0]+(b[0]-a[0])*(t-u)/step,a[1]+(b[1]-a[1])*(t-u)/step,a[2]]
    }
    function panel(u,v,t,r){
      const a=at(u,t),b=at(v,t),c=at(v,r),d=at(u,r)
      const scale=across?reach:length
      f.quad(tile,a,b,c,d,[a[0],t*scale,b[0],t*scale,c[0],r*scale,d[0],r*scale])
      if(level>=0&&t<.46){
        f.quad(board,at(u,t,-thick),at(v,t,-thick),at(v,r,-thick),at(u,r,-thick),
          undefined,[.81,.81,.47,.47])
      }
    }
    for(let i=0;i<nx;i++){
      const u=i*2/nx-1,v=u+2/nx
      for(let j=1;j<rows.length;j++){
        if(across&&rows[j]>end)break
        panel(u,v,rows[j-1],rows[j])
      }
      const a=at(u,0),b=at(v,0)
      cut(f,0,a,b,-thick,0,board)
      if(level>=0){
        const [x,h,z]=a,[X,H]=b
        cut(f,0,[x,h,z+.015],[X,H,z+.015],-.065,.029,roll)
      }
    }
    if(level>0&&(gilded||red||kind==='ash')){
      const n=round((across?d:w)/.184)
      for(let i=0;i<=n;i++){
        const t=2*i/n-1
        const [x,h,z]=eave(t)
        f.rod([x,h,z+.075],[x,h,z-.14],.076,roll,level===2?7:4,.074)
        if(full&&!skirt){
          f.rod([x,h,z+.076],[x,h,z+.094],.05,P.gold,7)
          f.wall(x-.051,h-thick+.021,x+.051,h-.076,z+.008,P.gilt)
        }
      }
      if(gilded&&!skirt)chime(f,...eave(.94,-thick),min(.128,half*.025))
    }
    if(!across){
      for(const k of [-1,1]){
        if(!simple&&level>=0){
          for(let j=1;j<rows.length;j++){
            if(rows[j]>end)break
            cut(f,thick*.42,at(k,rows[j-1],.081),at(k,rows[j],.081),-.074,.052,roll)
          }
          if(full)for(let j=0;j<4;j++){
            const [x,h,z]=at(k,.042+j*.065,.081)
            const tip=[x+k*.043,h+.231,z+.041]
            f.rod([x,h,z],tip,.074,roll,5,.052)
            if(!skirt){
              f.rod(tip,[x+k*.075,h+.286,z+.089],.064,roll,5,.036)
              f.rod([x,h+.115,z],[x-k*.071,h+.214,z-.085],.042,roll,5,.013)
            }
          }
        }
        if(!skirt&&level>=0)for(let j=1;j<rows.length;j++){
          if(!simple&&rows[j]<=end)continue
          const a=at(k,rows[j-1]),b=at(k,rows[j])
          cut(f,thick*.42,a,b,-thick,.041,roll)
        }
      }
    }else if(!skirt){
      const edge=depth-length*end,front=half-reach*end
      f.quad(gilded?P.rust:P.marl,[-edge,height(end)-thick,front],[edge,height(end)-thick,front],
        [0,height(1),front],[0,height(1),front],[-edge,0,edge,0,0,rise,0,rise])
      if(level>=0)f.box(0,height(end)-thick,front,2*edge,.103,.11,roll)
    }
  }
  if(skirt)return
  const f=batch.facade(site),cap=half-reach*end,h=y+rise
  f.box(0,h-.12,0,cap*2+.19,thick+.19,.31,roll)
  if(level>=0){
    f.rod([-cap-.17,h+thick+.06,0],[cap+.17,h+thick+.06,0],.101,roll,7)
    if(!simple)for(const k of [-1,1])ridgeEnd(f,k,cap,h+.18,min(.393,min(w,d)*.042),roll)
  }
}

export function pointedRoof(f,n,r,h,rise,p=P.cream){
  const steps=f.level>0?5:3
  for(let i=0;i<n;i++){
    const a=Math.PI*2*i/n,b=a+2*Math.PI/n
    function at(u,t){
      const x=cos(a)+(cos(b)-cos(a))*u,z=sin(a)+(sin(b)-sin(a))*u
      return [x*r*(1-t),h+rise*t*t+.14*r*(2*u-1)**4*(1-t)**5,z*r*(1-t)]
    }
    for(let j=0;j<steps;j++)for(let k=0;k<steps;k++){
      const u=j/steps,v=(j+1)/steps,t=k/steps,q=(k+1)/steps
      f.quad(p,at(u,t),at(v,t),at(v,q),at(u,q),[u*r,t*r,v*r,q*r])
      if(j===0)f.rod(at(0,t),at(0,q),.073,p,5,.073,false)
      if(k===0)cut(f,0,at(u,0),at(v,0),-.17,0,p)
    }
  }
  f.rod([0,h+rise-.04,0],[0,h+rise+.54,0],.217,p,8,.036)
}

// A rounded ridge flows across the two small wing halls without a finial.
export function barrelRoof(f,site){
  const {w,d,h,rise,overhang}=site
  const n=f.level<1?8:16,half=w*.5+overhang,edge=d*.5+overhang
  const shape=t=>h+rise*(.49+.51*cos(t*Math.PI))
  for(let i=0;i<n;i++){
    const a=i*2/n-1,b=a+2/n
    const point=(t,k)=>[half*t,shape(t)+.24*abs(t)**5,k*edge]
    const left=point(a,-1),right=point(b,-1),back=point(b,1),front=point(a,1)
    f.quad(P.gold,left,right,back,front,[-edge,a*half,-edge,b*half,edge,b*half,edge,a*half])
    for(const k of [-1,1]){
      const low=point(a,k),high=point(b,k)
      f.rod(low,high,.084,P.roll,6,.084,false)
      f.quad(P.rust,[w*a/2,h,d*k*.5],[w*b/2,h,d*k*.5],high,low)
    }
  }
}
