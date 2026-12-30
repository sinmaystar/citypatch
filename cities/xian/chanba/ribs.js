import {paint} from '../heritage/finishes.js'
import {M} from './finishes.js'
import {crown} from './guangyun.js'

const shell=paint(0xf5f3eb,.69,0,.37),edge=paint(0xd3d5cf,.45,0,.32)
const underside=paint(0x858782,.22,0,.16),core=paint(0xc0b7a6,.16,0,.16)

function concrete(f,p){
  const {half,height,t}=p
  for(let i=-4;i<4;i++){
    const a=i*half*.25,b=(i+1)*half*.25
    const point=(u,h,v)=>[u,height(u)+h,v+.31]
    const panel=(r,h,s,k,m)=>f.quad(m,point(a,h,r),point(b,h,r),point(b,k,s),point(a,k,s))
    panel(-18.71,-.102,18.71,-.102,M.slate)
    panel(-17.6,-1.954,17.6,-1.954,underside)
    for(const sign of [-1,1]){
      const e=sign*18.71
      panel(e,-.102,e,-1.416,edge)
      panel(e,-1.416,sign*17.6,-1.954,core)
      panel(e,-.167,e,.394,core)
      panel(e,.393,sign*18.42,.393,M.alu)
      f.rod(point(a,.91,e),point(b,.91,e),.072,M.stainless,4,.072,false)
      if(f.level>=0)for(let j=0;j<5;j++){
        const u=a+(b-a)*j/5
        f.rod(point(u,.38,e),point(u,.91,e),.054,M.alu,4,.051,false)
      }
    }
  }
  for(const v of p.rib)for(let i=-2;i<2;i++){
    const u=(i+.5)*half*.5
    f.box(u,height(u)-.193,v,half*.5,1.039,1.275,M.concrete)
  }
  for(const u of t>0?[-half,half]:[-half]){
    const h=height(u)
    f.box(u,h-4.18,.31,5.86,3.06,37.76,core)
    for(const v of [-14.61,-5.25,5.25,14.61]){
      f.rod([u,h-17,v],[u,h-4.12,v],1.716,M.concrete,8,1.757,false)
      f.rod([u,h-5.72,v],[u,h-4.15,v],1.722,core,8,2.56,false)
    }
  }
}

export function archBridge(f,p){
  const {half,rib,height}=p
  const n=f.level<0?16:f.level<2?32:48
  const at=(u,v,h=0)=>[u,height(u)+crown(p,u)+h,v]
  concrete(f,p)
  // Three hollow box ribs share cross-braces over the carriageways.
  for(const v of rib){
    for(let i=0;i<n;i++){
      const a=half*(2*i/n-1),b=half*(2*(i+1)/n-1)
      const panel=(r,h,s,k,m)=>f.quad(m,at(a,v+r,h),at(b,v+r,h),at(b,v+s,k),at(a,v+s,k))
      const w=.628
      panel(-w,-.837,w,-.837,edge)
      panel(w,.961,-w,.961,shell)
      for(const side of [-w,w]){
        panel(side,.961,side,-.837,shell)
        if(f.level<1)continue
        panel(side*1.013,.854,side*1.013,.917,M.white)
      }
    }
    for(let i=-7;i<=7;i++){
      const u=i*half/8
      const h=height(u)
      f.rod([u,h+.47,v],at(u,v,-.619),.081,M.stainless,5,.081,false)
      if(f.level<0)continue
      f.box(u,h+.794,v,.649,.466,.646,M.alu)
      f.rod([u,h+1.23,v],[u,h+2.04,v],.176,M.steel,6,.112)
    }
  }
  for(let i=-4;i<=4;i++){
    const u=i*half/6
    for(let j=0;j<2;j++){
      const a=rib[j],b=rib[j+1]
      f.rod(at(u,a),at(u,b),.641,edge,8,.641,false)
      if(i<4&&f.level>=0){
        const next=u+half/6
        f.rod(at(u,a),at(next,b),.282,M.white,6,.282,false)
        f.rod(at(u,b),at(next,a),.282,M.white,6,.282,false)
      }
    }
  }
}
