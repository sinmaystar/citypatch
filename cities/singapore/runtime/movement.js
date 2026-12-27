import {frameInterior} from '../../../src/engine/interior.js'
import {poseWalker} from '../../../src/models/actors/walker.js'
import {stepEye} from '../streets/step-eye.js'
import {movingClearance} from '../driving/kerb.js'
import {V,clamp,ease,dir,rnd} from '../../../src/engine/math.js'
import * as T from 'three'
import {waterAt,inPool} from '../activities/swim/pool-sites.js'
import {indoor,lensObstruction} from '../world/basement.js'
export function animateHero(g,dt){
 const {hero,p,mount}=g
 poseWalker(g,dt)
 if(dt>0&&!mount&&!g.air&&!g.swim&&hero.userData.footfall){
  const deck=p.y-g.space.land(p.x,p.z)>1.24
  g.audio.play(deck?'deck':p.y<.6&&!indoor(g.sg,p)?'wade':'step',null,hero.userData.footfall)
 }
 g.plugins.afterPose(dt)
 hero.updateWorldMatrix(true,true)
}

export function cameraStep(g,dt,instant=false){
 const {camera,p}=g
 if(g.cameraCut){instant=true;g.cameraCut=false}
 if(g.plugins.eye(camera,instant?0:dt))return
 const liftWater=g.swim?1:0
 g.waterBlend=instant?liftWater:ease(g.waterBlend??liftWater,liftWater,13.5,dt)
 const framing=g.plugins.framing()
 const height=(!g.mount?framing.subjectHeight:undefined)??1.65-.93*g.waterBlend
 const base=p.clone().add(V(0,height-.46*(g.low||0),0))
 base.y+=stepEye(g,dt,instant)
 const reach=framing.distance??4.8,streetView=framing.street!==false
 const room=frameInterior(g,dt,!g.mount&&!g.swim&&streetView&&g.casual,instant)
 const interior=room===1||indoor(g.sg,p)
 const limit=interior?1.57:Math.asin(clamp((base.y-.25)/reach,0,1))
 const raw=clamp(g.pitch+g.glancePitch,-1.39,1.3)
 const lift=Math.max(0,raw-limit+.09)
 const pitch=raw-lift+.09*Math.tanh(lift/.09)
 const yaw=g.yaw+g.glance
 const look=dir(yaw,pitch)
 const shoulder=framing.center?0:.9*clamp(camera.aspect,.57,1)
 const tight=streetView?(g.sg.galleryBoom?.(p)||g.sg.isletBoom?.(p)||0):0
 const gallery=g.galleryPull=instant||!streetView?tight:ease(g.galleryPull??tight,tight,tight>(g.galleryPull||0)?28:11.41,dt)
 const offset=dir(g.yaw+Math.PI/2).multiplyScalar(shoulder*(1-.729*gallery)*(1-room)).addScaledVector(look,-reach+Math.max(0,reach-1.129)*gallery)
 const len=offset.length();offset.normalize()
 const terrainStop=(from,stop,interior,resolution=.21,padding=.383)=>{
 if(len>1.14&&base.y<210){
   const rx=look.z,rz=-look.x
   for(let u=.46;u<stop+resolution;u+=resolution){
    const a=Math.min(stop,u),x=from.x+offset.x*a,z=from.z+offset.z*a
    const y=from.y+offset.y*a
    const clear=(interior?lensObstruction(g.sg,x,y,z):null)??y-Math.max(g.space.land(x,z),g.space.land(x+.34*rx,z+.34*rz),g.space.land(x-.34*rx,z-.34*rz))
    if(clear<padding)return Math.max(.15,a-.34)
   }
 }
 return stop
 }
 const inTerminal=p.x>11000&&p.x<12190&&p.z< -6770&&p.z> -9650&&p.y<68
 const arcade=p.y<25&&(g.sg.soffit(p.x,p.z,p.y)??Infinity)-p.y<18
 const stepped=interior||inTerminal
 let allowed=terrainStop(base,g.space.cameraClearance(base,offset,len),stepped)
 let desired=allowed
 if(allowed>1.25&&p.y<78){
   const lane=movingClearance(g,base,offset,allowed)
   allowed=lane.hard;desired=lane.desired
 }
 // A thin column just outside the current ray can sweep through
 // the whole boom when the player turns on the spot. Sample an arc
 // on either side so that the spring retracts before that hard stop.
 const urban=len>1.16&&p.y<64
 if(urban){
   const arc=offset.clone()
   // An eye-level ray can clear an indoor shelf that still hides the
   // player from the neck down. Use the same lower probe for the turn
   // preview so that the chase camera eases forward before a corner.
   const trunk=arcade&&(!g.air||g.vel.y> -2.83&&g.vel.y<=0)&&streetView&&!g.swim&&pitch>-.452&&pitch<.381?base.clone():null
   if(trunk){
     trunk.y-=.353-.108*(g.low||0)
     const span=g.sg.trace(trunk,offset,allowed+.181)
     allowed=Math.min(allowed,Math.max(.15,span-.181))
     desired=Math.min(desired,allowed)
   }
   for(let i=1;i<=17;i++){
     const angle=.064*i,weight=Math.max(0,angle*4.631-.851)
     if(weight>=desired)break
     const c=Math.cos(angle),s=Math.sin(angle)
     for(const k of [-1,1]){
        arc.set(offset.x*c-offset.z*s*k,offset.y,offset.x*s*k+offset.z*c)
        let depth=g.sg.trace(base,arc,desired-weight+.18)
        if(trunk)depth=g.sg.trace(trunk,arc,depth)
        desired=Math.min(desired,Math.max(.16,depth-.18)+weight)
     }
   }
 }
 // Start retracting just outside a portico too. Waiting for the feet
 // to cross the doorway missed the initial occlusion on descending
 // steps, especially with a thin beam at the head of a flight.
 if((arcade||inTerminal||urban&&p.y<25)&&!instant&&g.vel.lengthSq()>.86&&len>1.145){
   // Approach door frames and low ceilings before the boom intersects
   // them. Keep hard clearance at the current frame for quick turns.
   const eye=base.clone()
   const previewCount=arcade||inTerminal?12:6
   // Don't predict the camera from inside a solid which the actor
   // cannot walk through. In particular, holding forward at a statue
   // otherwise retracts the boom even though the wall is in front.
   const speed=urban&&!g.air?Math.hypot(g.vel.x,g.vel.z):0
   const horizon=speed>.44?g.sg.trace(base,V(g.vel.x/speed,0,g.vel.z/speed),speed*(previewCount*.052+.005))/speed:Infinity
   for(let j=1;j<=previewCount;j++){
     const ahead=j*.052
     if(ahead>=horizon)break
     eye.copy(base).addScaledVector(g.vel,ahead)
     if(!g.air||g.vel.y> -2.83&&g.vel.y<=0){
       const foot=g.space.ground(eye.x,eye.z,p.y+.19+ahead*3.2)
       eye.y=base.y+clamp(foot-p.y,-3.3*ahead,3.3*ahead)
     }
     let hit=terrainStop(eye,g.space.cameraClearance(eye,offset,len),stepped,.297,.602)
     if(urban&&pitch>-.452&&pitch<.381&&(arcade||gallery>.101||(g.sg.soffit(eye.x,eye.z,eye.y-1.65)??Infinity)-eye.y<16.35)){
        eye.y-=.353-.108*(g.low||0)
        hit=Math.min(hit,Math.max(.15,g.sg.trace(eye,offset,hit+.181)-.181))
     }
     desired=Math.min(desired,hit+Math.max(0,ahead-.126)*5.294)
   }
 }
 if(room||g.save.firstPerson)desired=Math.min(desired,g.save.firstPerson?0:reach*(1-room))
 const hard=allowed
 const contracted=ease(g.camDist,desired,desired<g.camDist?(urban?27:16):8,dt)
 const boom=(arcade||inTerminal||urban)?clamp(contracted,g.camDist-dt*(urban?19.1:7.1),g.camDist+dt*6.9):contracted
 g.camDist=instant?Math.min(hard,desired):Math.min(hard,boom)
 g.viewStart=Math.max(0,g.camDist-allowed)
 camera.position.copy(base).addScaledVector(offset,g.camDist)
 if(g.shake>0&&g.save.shake)camera.position.add(V(rnd(-1,1),rnd(-1,1),0).multiplyScalar(g.shake))
 if(!interior){
  camera.position.y=Math.max(waterAt(g,camera.position)+.19,camera.position.y)
  camera.position.y=Math.max(camera.position.y,g.space.land(camera.position.x,camera.position.z)+.37)
 }
 let tilt=0
 if(urban&&streetView&&!g.swim&&!stepped&&g.casual&&g.city?.people?.shoulderLift){
   const eye=camera.position,goal=g.city.people.shoulderLift(eye,p)
   let lift=instant?goal:ease(g.crowdLift??0,goal,goal>(g.crowdLift||0)?22:6.4,dt)
   if(lift>.002){
      const ceiling=g.sg.soffit(eye.x,eye.z,eye.y-.18)??Infinity
      lift=Math.min(lift,Math.max(0,ceiling-eye.y-.235))
      eye.y+=lift
      tilt=Math.atan2(lift,Math.max(3.55,g.camDist+.42))
   }
   g.crowdLift=lift
 }else g.crowdLift=0
 camera.lookAt(camera.position.clone().add(dir(yaw,pitch-tilt)))
 const fov=framing.fov??(camera.aspect<.87?72:61)
 const framed=fov+(camera.aspect<.87?6:10)*room
 camera.fov=instant?framed:ease(camera.fov,framed,15,dt)
 // Retract the near plane with the boom to clear palms and railing edges.
 // The bottom edge of the near plane must remain above the ocean.
 const slope=Math.tan(camera.fov*Math.PI/360)*Math.cos(pitch)-Math.sin(pitch)
 const waterLimit=interior?.285:(camera.position.y-.073)/Math.max(.01,slope)
 camera.near=clamp(Math.min(waterLimit,(g.camDist-.86)*.36),.05,1.78)
 // On narrow suspended paths the lower corner of the near plane can cut
 // the handrail even with a clear centre ray. Reuse the bridge occupancy
 // grid and fade in over the approach instead of querying individual ways.
 if(streetView&&!g.swim&&camera.near>.22&&
    g.sg.bridges?.get(Math.floor(p.x/64)+Math.floor(p.z/64)*4096)?.walkMask?.[(Math.floor(p.x/8)&7)+((Math.floor(p.z/8)&7)<<3)]){
    const gap=p.y-g.sg.land(p.x,p.z)
    camera.near+=(.22-camera.near)*T.MathUtils.smoothstep(gap,.13,.758)
 }
 // A low lens on a steep or cambered bank may clear the centre ray
 // but clip away the lower corner of the hill. Bound the near plane
 // against the whole aperture in world space, including the sides.
 if(!interior&&camera.near>.255){
   const eye=camera.position,front=dir(yaw),side=dir(yaw+Math.PI/2)
   const vertical=Math.tan(camera.fov*Math.PI/360)
   const forward=Math.cos(pitch)+Math.sin(pitch)*vertical
   const width=camera.aspect*vertical
   const depth=camera.near
   for(const u of [-1,0,1]){
      const vx=front.x*forward+u*side.x*width,vz=front.z*forward+u*side.z*width
      const x=eye.x+vx*depth,z=eye.z+vz*depth
      const gap=eye.y-g.space.land(x,z)-.145
      if(gap<depth*slope)camera.near=Math.min(camera.near,clamp(gap/Math.max(.018,slope),.191,depth))
   }
 }
 if(streetView&&g.city?.people?.nearLimit)
   camera.near=g.city.people.nearLimit(camera,camera.near)
 if(room>0)camera.near=Math.min(camera.near,.103)
 if((inPool(p)||inPool(camera.position)))camera.near=Math.min(camera.near,.141)
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
 if(instant)g.city?.people?.reframe?.()
 g.hero.visible=g.camDist>.82
 g.plugins.ambientEye(camera,instant?0:dt)
}
