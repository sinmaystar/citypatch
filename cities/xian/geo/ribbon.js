import {kerbWidth,kerbSection,streetLift} from '../../../src/engine/survey/kerbs.js'

const {abs,hypot,max,min}=Math

function joint(p,k,dx,dz,step,half){
  if(k<2||k>=p.length)return 0
  const a=p[k]-p[k-2],b=p[k+1]-p[k-1],len=hypot(a,b)
  const denom=len+a*dx+b*dz
  if(denom<.001)return 0
  const limit=.45*min(step,len/Math.ceil(len/kerbSection))/(half+kerbWidth)
  return max(-limit,min(limit,(a*dz-b*dx)/denom))
}

// Both sides of a bend use the same perpendicular bisector. At a hairpin
// limit the projection to stop an inside corner from turning inside out.
export function profile(data,f,part){
  const {x,z,ux,uz,i,d,step}=part
  const half=f.h*.5
  const m0=joint(f.pts,i-2,ux,uz,step,half),m1=joint(f.pts,i+2,ux,uz,step,half)
  const raised=!!(f.flags&1)||!!f.profile
  const bridge=raised&&(f.type!==22||f.rapid!=null)
  const pavement=f.type===20
  const rise=pavement?.046:streetLift+.003*(19-f.type)
  return (along,side,lift=0)=>{
    const m=along<.001?m0:along>d-.001?m1:0
    const t=along+side*m
    const a=x+ux*t-uz*side,b=z+uz*t+ux*side
    const y=bridge?data.roadY(f,a,b)+.008:
      pavement?data.land(a,b)+rise:data.roadY(f,a,b)+rise-.065
    return [a,y+lift,b]
  }
}

function mouth(f,index,side,ux,uz){
  const hub=f.profile?.joints?.get(index)
  if(!hub)return 0
  let cut=0
  for(const arm of hub.arms){
    if(arm.f===f)continue
    const cross=(ux*arm.dz-uz*arm.dx)*side
    if(cross<=.018)continue
    const dot=ux*arm.dx+uz*arm.dz
    cut=max(cut,(arm.width+dot*f.h*.5)/cross+.068)
  }
  return cut
}

export function railSpan(f,part,a,b,sign){
  const {i,d,ux,uz}=part
  const start=mouth(f,i/2-1,sign,ux,uz)
  const end=mouth(f,i/2,-sign,-ux,-uz)
  return [max(a,start),min(b,d-end)]
}

// The underside at the foot of a stair can be below head height.
// Keep the walking surface continuous over these short contact strips.
function stairApron(data,at,a,b,w,top){
  const n=Math.ceil((b-a)/.29)
  let previous=-1,left,right
  for(let i=0;i<n;i++){
    const lo=a+(b-a)*i/n,hi=a+(b-a)*(i+1)/n
    const [x,y,z]=at((lo+hi)*.5,0)
    const base=data.land(x,z)
    if(y<base+.16||y>base+3.68)continue
    const l=previous===i?left:at(lo,-w)
    const r=previous===i?right:at(lo,w)
    left=at(hi,-w)
    right=at(hi,w)
    previous=i+1
    const ring=[l[0],l[2],left[0],left[2],right[0],right[2],r[0],r[2]]
    const bottom=min(l[1],left[1],right[1],r[1])-.63
    const high=max(l[1],left[1],right[1],r[1])
    const step=data.obstacle(ring,base,high-base,max(0,bottom-base))
    step.platform=true
    step.roofY=top
  }
}

export function balustrades(data,f){
  const {pts:p}=f,w=f.h*.5
  const top=(x,z)=>data.roadY(f,x,z)
  for(let i=2;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,d=hypot(dx,dz)
    if(d<.03)continue
    const n=Math.ceil(d/kerbSection),step=d/n
    const part={i,x,z,ux:dx/d,uz:dz/d,d,step}
    const at=profile(data,f,part)
    for(let j=0;j<n;j++){
      if(f.profile.ramp){
        const [u,y,v]=at((j+.5)*step,0)
        stairApron(data,at,j*step,(j+1)*step,w,top)
        if(y-data.land(u,v)<=.21)continue
      }
      for(const sign of [-1,1]){
        const [a,b]=railSpan(f,part,j*step,(j+1)*step,sign)
        if(b-a<.048)continue
        const [x0,y0,z0]=at(a,sign*w),[x1,y1,z1]=at(b,sign*w)
        const sx=part.uz*.043,sz=-part.ux*.043
        const ground=data.land((x0+x1)*.5,(z0+z1)*.5)
        data.obstacle([
          x0+sx,z0+sz,x1+sx,z1+sz,x1-sx,z1-sz,x0-sx,z0-sz
        ],ground,max(y0,y1)-ground+1.181,max(0,min(y0,y1)-ground-.08))
      }
    }
  }
}
