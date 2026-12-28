import {V,dir,clamp,dist,ease} from '../../src/engine/math.js'
const {min,max,abs,hypot}=Math
const smooth=k=>k*k*(3-2*k)

export function margin({west,east,north,south},p){
 return min(p.x-west,east-p.x,p.z-north,south-p.z)
}

export function roofLine(terrain,p,yaw,speed){
 const dx=Math.sin(yaw),dz=-Math.cos(yaw)
 const reach=max(150,min(760,speed*3.4+170)),slope=.58
 let floor=8
 for(let r=-16;r<reach;r+=26){
  const x=p.x+dx*r,z=p.z+dz*r
  const cover=terrain.cover(x,z),trees=cover===4?30:cover===3?18:7
  floor=max(floor,terrain.land(x,z)+trees+4-max(0,r-15)*slope)
  for(const f of terrain.footprints(x,z,32)){
   const qx=(f.left+f.right)*.5-p.x,qz=(f.top+f.bottom)*.5-p.z
   const width=f.right-f.left,depth=f.bottom-f.top
   const rad=.5*(abs(dx)*width+abs(dz)*depth),across=.5*(abs(dz)*width+abs(dx)*depth)
   const close=qx*dx+qz*dz
   if(close+rad< -17||close-rad>reach)continue
   const side=abs(qx*dz-qz*dx)-across
   if(side>48)continue
   const roof=f.base+f.height+8
   const weight=1-smooth(clamp((side-7)/41,0,1))
   floor=max(floor,roof*weight-max(0,close-rad-20)*slope)
  }
 }
 return floor
}

const landingTolerance=.55,edgeClearance=8,launchSpeed=38

function onSurface(terrain,x,z,y){
 return !terrain.inside(x,z)&&y<=terrain.surface(x,z)+landingTolerance
}

export function landingSpot(ctx,base,p,yaw,range=110,pickup=false){
 const {terrain,vehicles,water}=ctx,flat=dir(yaw),across=dir(yaw+Math.PI/2)
 const player=ctx.player,zones=ctx.config.noFieldLanding??[]
 let best=Infinity,spot
 for(let r=0;r<=range;r+=r<12?4:7){
  const n=r?Math.ceil(2*Math.PI*r/8):1
  for(let i=0;i<n;i++){
   const x=p.x+Math.sin(i/n*6.283)*r,z=p.z+Math.cos(i/n*6.283)*r
   if(margin(terrain.bounds,{x,z})<edgeClearance)continue
   const y=terrain.ground(x,z)
   if(y<water.level(x,z)+.6||zones.some(zone=>base.inside(zone,x,z)))continue
   if(pickup&&(abs(y-player.y)>3.6||hypot(x-player.x,z-player.z)<7.5))continue
   if(terrain.cover(x,z)===4||!onSurface(terrain,x,z,y))continue
   let clear=true
   for(const a of [-6,-2,2,6]){
    for(const b of [-5,0,5]){
     const u=x+flat.x*a+across.x*b,v=z+flat.z*a+across.z*b
     const h=terrain.ground(u,v)
     if(abs(h-y)>landingTolerance||!onSurface(terrain,u,v,h)){clear=false;break}
    }
    if(!clear)break
   }
   if(!clear||vehicles.nearby(x,z,8).length)continue
   const rank=r+abs(p.y-y)*.08
   if(rank<best){best=rank;spot=V(x,y,z)}
  }
  if(spot&&r>best+7)break
 }
 return spot
}

export function fieldStep(ctx,v,dt,occupied,sound){
 const {start,end,time}=v.pad
 const t=min(1,(v.planeTimer+=dt)/time),a=smooth(min(1,t*1.72))
 const before=v.p.clone()
 v.p.lerpVectors(start,end,a)
 const y=max(end.y+19,start.y)
 v.p.y=start.y+(y-start.y)*smooth(min(1,5*t))+(end.y-y)*smooth(clamp((t-.29)/.71,0,1))
 if(a<1)v.p.y=max(v.p.y,ctx.terrain.ground(v.p.x,v.p.z)+7)
 v.speed=ease(v.speed,dist(v.p,before)/dt,7,dt)
 v.gear=min(1,v.gear+dt*1.3)
 v.tilt=ease(v.tilt,.09*(1-t),5.4,dt)
 v.bank=ease(v.bank,0,5.5,dt)
 if(v.p.y-end.y<6&&Math.random()<.4){
  const a=Math.random()*6.28,ray=dir(a)
  ctx.stage.plume(end.clone().addScaledVector(ray,1.1),ray.multiplyScalar(9).add(V(0,1,0)),0xc2b7a1,1.87,.59,0,.16)
 }
 if(t===1){
  Object.assign(v,{mode:'park',canopy:occupied?0:1,bank:0,tilt:0,speed:0,planeTimer:0,throttle:0})
  v.p.copy(end)
  v.collider=ctx.vehicles.add({id:v.name,kind:'plane',position:v.p,yaw:v.yaw,
   spec:{width:10.32,length:11.6,height:2.38,sections:[[.82,-4.39,4.39,2.38],[2.98,-.35,2.61,1.62]]}})
  sound('touchdown',v.p)
  return true
 }
 return false
}

export function liftOff(v,dt,bounds){
 const time=v.planeTimer+=dt
 v.p.y=v.pad.end.y+49*smooth(min(1,time/2.55))
 v.gear=1-clamp((time-.32)*.74,0,1)
 v.tilt=.19*Math.sin(time*1.2)
 const ahead=dir(v.yaw)
 const oneSecondAhead=v.pad.end.clone().addScaledVector(ahead,launchSpeed)
 const vertical=margin(bounds,oneSecondAhead)<edgeClearance
 v.speed=vertical?0:launchSpeed*smooth(clamp((time-1.58)/1.18,0,1))
 v.p.addScaledVector(ahead,dt*v.speed)
 if(time>=2.76){v.mode='fly';v.field=false;v.age=0;v.tilt=0}
}
