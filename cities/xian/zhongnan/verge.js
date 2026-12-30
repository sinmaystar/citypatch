import {paint} from '../heritage/finishes.js'
import {profile} from '../geo/ribbon.js'
import {P} from './finishes.js'

const {ceil,min}=Math
const steel=paint(0x888e8c,.06,1,.3)
const reflector=paint(0xffbb60,.42,1,.21)
const gravel=paint(0x76736c,.02,1,.035)

// Road profile uses the same bevel as the street renderer, including
// the clipped inside miter on hairpins.
export function verge(batch,s,data){
  const p=s.leg,{f,step,n,ux,uz}=p
  const g=batch.facade(s),half=f.h*.5
  const sample=profile(data,f,p)
  function point(u,v,lift=0){
    const [a,y,b]=sample(u,v,lift-.014)
    return [(a-s.x)*ux+(b-s.z)*uz,y-s.y,v]
  }
  function base(u,v,h){
    const [x,,z]=sample(u,v)
    // The terrain edge at the last return drops 2.02 m below the line
    // between two shoulder samples where the next cut approaches.
    return min(h-1.38,data.zhongnan.soil(x,z)-s.y-2.17)
  }
  for(const k of [-1,1]){
    const side=(half+.59)*k
    for(let i=0;i<n;i++){
      const a=i*step,b=(i+1)*step
      const r=point(a,side),t=point(b,side)
      g.quad(gravel,point(a,k*half),point(b,k*half),t,r)
      const first=base(a,side,r[1]),last=base(b,side,t[1])
      g.quad(P.wall,[r[0],first,side],[t[0],last,side],t,r,[a,first,b,last,b,t[1],a,r[1]],
        [.59,.58,.91,.91])
    }
  }
  for(const {low,high,offset,rail,height} of s.edges){
    const steps=ceil((high-low)/2.83)
    const v=offset
    for(let i=0;i<steps;i++){
      const a=low+(high-low)*i/steps,b=low+(high-low)*(i+1)/steps
      const [x,l]=point(a,v),[u,r]=point(b,v)
      const y=l-.045,h=r-.045
      if(!rail){
        g.beam(x,y,u,h,v,height,.26,P.wall,[a,0,b,height])
        g.beam(x,y+height,u,h+height,v,.086,.351,P.stone)
      }else{
        g.beam(x,y+.57,u,h+.57,v,.269,.104,steel)
        if(g.level<1)continue
        g.box(x,y,v,.102,.878,.118,steel)
        for(const rise of [.612,.788])g.beam(x,y+rise,u,h+rise,v,.052,.17,steel)
        if(!i)g.box(x,y+.868,v,.106,.092,.115,reflector)
      }
    }
  }
}

export function parking(f,site){
  const {points:p}=site
  for(let i=0;i<p.length;i++){
    const [a,b]=p[i],[m,q]=p[(i+1)%p.length]
    f.quad(P.paving,[a,0,b],[m,0,q],[0,0,0],[0,0,0],[a,b,m,q,0,0,0,0])
    f.quad(P.wall,[a,-8,b],[m,-8,q],[m,0,q],[a,0,b],[0,0,Math.hypot(m-a,q-b),8])
  }
  if(f.level<0)return
  for(let j=0;j<7;j++){
    const x=1+j*1.93,z=-10+j*.46
    f.rod([x,.018,z],[x-1.21,.018,z+5],.035,P.cream,4)
    if(j<6)f.box(x+.83,.027,z+.62,1.17,.15,.19,P.sill)
  }
}
