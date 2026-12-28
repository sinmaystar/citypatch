import {dir} from '../../engine/math.js'

const neutral=Object.freeze({})

export function poseWalker(g,dt){
 const stairs=g.support
 const {hero,p,mount,mountMotion,gesture,motion=neutral,locomotionPose}=g
 g.locomotionPose=undefined
 if(!mount){hero.position.copy(p);hero.position.y+=locomotionPose?.offsetY??0;hero.rotation.y=-g.face}
 const attachmentMotion=hero.userData.attachmentMotion?.()
 let crossing
 if(mountMotion){
   crossing=mountMotion.advance({mounted:mount?.motion,position:p.clone(),face:g.face,velocity:g.vel.clone(),
     suppressed:!!(attachmentMotion?.suppressCrossing||g.swim||gesture||motion.suppressCrossing)},dt)
   if(g.mountMotion===mountMotion&&!mount&&!crossing){
     g.mountMotion=undefined
     hero.scale.setScalar(1)
     mountMotion.driver.reset()
   }
 }
 if(mount)mount.crossing=!!crossing
 const rider=mount?.pose??crossing?.rider
 const speed=mount?0:Math.hypot(g.vel.x,g.vel.z)
 const tread=stairs?.ridingTime===g.t&&dt>0&&!mount&&!g.swim?stairs:null
 // A single curb can interrupt physics contact for two ticks. Keep
 // the visible stride and its planted heel while the tread is in reach.
 const curb=g.air&&!mount&&!g.swim&&!attachmentMotion?.keepAirborne&&g.vel.y<=.025&&g.vel.y>-2.36&&
    Math.abs(p.y-g.space.ground(p.x,p.z,p.y+.24))<.147
 const air=g.air&&!curb
 hero.userData.pose({t:g.t,dt,speed,tread,turnTarget:g.footwork?.turnTarget,pushOff:g.footwork?.force||0,casual:g.casual,crouch:g.low||0,air,crossing,attachmentMotion,
  hitAngle:motion.hitBearing==null?0:motion.hitBearing-g.face,
  animation:motion.animation?.({crossing:!!crossing,seated:!!mount}),
  gesture,rider,
  pitch:g.pitch,
  swim:g.swim,locomotion:locomotionPose,hit:motion.hit,
  snapGround:dt===0,
  floorAt:!mount&&!g.swim&&!air?(x,z)=>g.space.ground(x,z,p.y+.34):null,
  roll:motion.roll??0,
  vy:g.vel.y,moveX:g.vel.dot(dir(g.face+Math.PI/2)),moveZ:-g.vel.dot(dir(g.face))})
}
