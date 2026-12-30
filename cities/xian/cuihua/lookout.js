import {contains} from '../../../src/engine/survey/data.js'
import {brush} from './woods.js'
import {slab} from './stone.js'

const {sin,cos,PI,max,abs,atan2}=Math
export const eastRadius=4.71
export const postRadius=2.96
export const railRadius=eastRadius-.193
export const side=PI/3
export const corner=(i,r)=>[r*cos(side*i),r*sin(side*i)]

// The double roof sits above the point on the south shore. Its centre
// and scale are inferred by comparing the bearings of the marina, bank
// and road with the view southeast from the opposite end of the lake.
export function lookout(area){
  const {data}=area
  const x=6272,z=31060.5,road=data.road(x,z,22)
  const angle=atan2(x-road.x,road.z-z),c=cos(angle),s=sin(angle)
  const y=road.y+.176
  const site=area.add('pavilion',x,z,{angle,y})
  const ring=r=>Array.from({length:6},(_,i)=>area.point(site,...corner(i,r))).flat()
  const base=data.obstacle(ring(eastRadius),y,0)
  base.platform=true
  area.plot(site,2*eastRadius,2*eastRadius,(a,b)=>contains(base,a,b)?y:-Infinity)
  area.plot(site,13,13)
  const top=data.obstacle(ring(4.27),y,9.39,3.65)
  top.roofY=(a,b)=>{
    const u=(a-x)*c+(b-z)*s,v=(b-z)*c-(a-x)*s
    const r=max(abs(v)*1.1547,abs(u)+abs(v)*.57735)
    return y+(r<2.98?6.82+2.47*(1-r/2.98)**2:4.37+1.14*((4.27-r)/2.12)**2)
  }
  area.shelter(top)
  function rail(u,v,w,theta){
    const [x,z]=area.point(site,u,v)
    const wall=area.block({x,z,y,angle:angle+theta},0,0,w,.131,.99)
    wall.noLens=true
  }
  for(let i=0;i<6;i++){
    area.block(site,...corner(i,postRadius),.42,.42,3.88)
    const [u,v]=corner(i+.5,railRadius*cos(side*.5))
    if(i!==1)rail(u,v,railRadius,(i+.5)*side+PI*.5)
    else for(const k of [-1,1])rail(k*1.742,v,1.05,0)
  }
  const [a,b]=area.point(site,0,road.d-road.f.h*.5-.064)
  const foot=[a,b,data.roadY(road.f,a,b)+.091]
  area.path([foot,[...area.point(site,0,3.97),y]],2.41,'stone')
  // Retain the overhanging terrace in front of the road bench.
  for(let i=0;i<7;i++){
    const angle=3.03+i*.524,r=4.23
    const [u,v]=area.point(site,r*cos(angle),r*sin(angle))
    slab(area,u,v,5.37,4.62,angle+.27,{
      low:area.soil(u,v)-3.6,top:y-.36-.297*i,lean:.47,tilt:.36,check:false})
  }
  for(const [a,b,h] of [[6263.5,31050.4,12.9],[6259.5,31052,14.4],[6273,31049.1,8.7],
    [6280.5,31060.5,10.4],[6279.1,31055.4,9.4],[6282.6,31059.72,14.7]]){
    brush(area,a,b,'scholar',h,.82)
  }
}
