import {kerbSection,kerbWidth} from '../../../src/engine/survey/kerbs.js'
import {profile} from '../geo/ribbon.js'

const {max,min,hypot,atan2,ceil}=Math

// These two tertiary roads sit on the uncut DEM. Match the edge of the
// street ribbon, including its mitres. Widening the terrain itself here
// would engulf the low walk between the wall and Tianchi.
export function retainRoads(area){
  const {data}=area
  for(const f of data.ways){
    if(f.type!==17||f.flags&3||f.profile||f.right<5100||f.left>6305||f.top>31338||f.bottom<29805)continue
    const p=f.pts,half=f.h*.5+kerbWidth
    let offset=0
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,d=hypot(dx,dz)
      if(d<.03)continue
      const steps=ceil(d/kerbSection),step=d/steps
      const at=profile(data,f,{x,z,ux:dx/d,uz:dz/d,i,d,step})
      const side=(u,v)=>{
        const [a,y,b]=at(u,v)
        return [a,y,b,area.land(a,b,data.shore.land(a,b))]
      }
      for(let j=0;j<steps;j++){
        const a=j*step,b=(j+1)*step,u=x+dx*(j+.5)/steps,v=z+dz*(j+.5)/steps
        if(!(u>5100&&u<5375&&v>29805&&v<30070||u>6100&&u<6305&&v>30990&&v<31338))continue
        const ring=[side(a,-half),side(b,-half),side(b,half),side(a,half)]
        if(!ring.some(([,y,,bed])=>y>bed+.31))continue
        const top=max(...ring.map(q=>q[1])),base=min(...ring.map(q=>q[3]))-2
        const earth=data.obstacle(ring.flatMap(([x,,z])=>[x,z]),base,top-base)
        earth.platform=true
        earth.roofY=(x,z)=>data.roadY(f,x,z)-.021
        const site=area.add('wall',u,v,{y:top,offset:offset+a,ring})
        area.plot({...site,angle:atan2(dz,dx)},step+.15,2*half+.25)
      }
      offset+=d
    }
  }
}
