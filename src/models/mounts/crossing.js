// Shared clock, seat-relative transform and handoff for optional mount motions.
import * as T from 'three'

const {smoothstep:S,lerp:L,clamp}=T.MathUtils
const {sin,cos,abs,min,PI}=Math
const up=new T.Vector3(0,1,0)
const wrap=x=>Math.atan2(sin(x),cos(x))

function presentation(j){
 const {posture,foot,hand,wrist,elbowTuck,handOpen,bagFit}=j.transition
 return Object.freeze({
   rider:j.mount.pose,
   get progress(){return j.r},
   get controlWeight(){return j.grip??1},
   get bagFit(){return bagFit?.(j)},
   posture:posture?.bind(null,j),
   foot:foot?.bind(null,j),
   hand:hand?.bind(null,j),
   wrist:wrist?.bind(null,j),
   elbowTuck:elbowTuck?.bind(null,j),
   handOpen:handOpen?.bind(null,j)
 })
}

function begin(mount,point,angle,exiting){
 const {seat,pose:{transition}}=mount
 const {duration,reach=7,extraTimePerMetre=0,prepare}=transition
 const start=new T.Vector3().copy(point)
 if(seat.getWorldPosition(new T.Vector3()).distanceToSquared(start)>reach**2)return null
 seat.worldToLocal(start)
 const j={mount,seat,start,angle,age:0,exiting,side:start.x<0?-1:1,
   time:duration+extraTimePerMetre*clamp(abs(start.x)-1,0,1.85),offset:new T.Vector3(),yaw:0,transition}
 prepare?.(j)
 j.frame=presentation(j)
 return j
}

function retime(j,last){
 if(j.exiting&&last.side!==j.side&&last.r<.802){
    j.approach=last
    j.age=-(1-last.r)*j.time
 }else{
    j.age=j.time*(j.exiting?1-last.r:last.r)
    if(j.exiting&&last.r<.49){
       j.reverse=last
       j.time*=1+.27*(1-last.r)
       j.age=j.time*(1-last.r)
    }
 }
 return j
}

export function crossingMotion(){
 let previous=null,current=null,external=null
 const pos=new T.Vector3(),q=new T.Quaternion(),vec=new T.Vector3(),scale=new T.Vector3()
 const local=new T.Vector3(),tmp=new T.Quaternion()
 function reset(){
   current?.transition.finish?.(current)
   previous=current=external=null
 }
 function advance(target,{mounted,position,face,velocity,suppressed},dt){
   if(!mounted&&dt===0&&current){
      current.transition.finish?.(current)
      current=null
   }
   if(previous!==mounted){
     const last=current
     last?.transition.finish?.(last)
     current=external=null
     if(dt>0){
       if(mounted&&!previous&&!mounted.pose.transition.sample){
         const {position,face}=mounted.approach
         current=begin(mounted,position,face,false)
       }else if(!mounted&&previous&&!suppressed&&!previous.pose.transition.sample?.(previous.pose)){
         current=begin(previous,position,face,true)
       }
       if(current&&last?.seat===current.seat&&last.transition===current.transition&&Number.isFinite(last.r))
         current=(current.transition.retime??retime)(current,last)
     }
     previous=mounted
   }
   const sample=mounted?.pose.transition.sample?.(mounted.pose)
   if(sample){
     const {seat,pose:{transition}}=mounted
     if(sample!==external){
        external=sample
        current=begin(mounted,seat.localToWorld(vec.copy(sample.local)),face,false)
     }
     transition.transform(target,{start:sample.local,progress:sample.progress,facing:sample.face,seatScale:seat.scale.x})
     if(!current)return null
     current.r=sample.progress;current.yaw=target.rotation.y;current.offset.copy(target.position)
     return current.frame
   }
   if(mounted?.pose.transition.sample){
     if(external){
        target.position.set(0,0,0)
        target.rotation.set(0,0,0)
        target.scale.setScalar(1)
     }
     current=external=null
     return null
   }
   if(current?.nextExit&&current.age>=current.time){
      current.transition.finish?.(current)
      current=current.nextExit
   }
   const j=current
   if(!j)return null
   const {mount:{pose},seat,exiting,transition}=j
   const far=(pose.position?pos.copy(pose.position):seat.getWorldPosition(pos)).distanceToSquared(position)>103
   const cancel=(exiting||j.nextExit)&&(suppressed||far)
   const speed=exiting?Math.hypot(velocity.x,velocity.z):abs(pose.speed??0)
   j.age+=dt*(j.nextExit?1.684:1+min(2.7,speed*.134))
   if(j.nextExit)j.age=min(j.age,j.time)
   const t=j.age/j.time
   if(cancel||t>=1&&!j.nextExit||transition.skip?.(pose,exiting,dt)){
      transition.finish?.(j)
      if(!exiting&&!j.nextExit){target.position.set(0,0,0);target.rotation.set(0,0,0)}
      else target.rotation.set(0,-face,0)
      target.scale.setScalar(1)
      current=null
      return null
   }
   seat.updateWorldMatrix(true,false)
   seat.matrixWorld.decompose(pos,q,scale)
   const seatYaw=Math.atan2(seat.matrixWorld.elements[8],seat.matrixWorld.elements[10])
   let facing=wrap(-(exiting?face:j.angle)-seatYaw)
   const progress=j.r=t<0?1+t:exiting?1-t:t
   const start=exiting?seat.worldToLocal(local.copy(position)):local.copy(j.start)
   const earlier=t<0?j.approach:j.reverse
   if(earlier){
      const hold=t<0?1:S(progress,0,earlier.r)
      facing+=wrap(-earlier.angle-seatYaw-facing)*hold
      start.lerp(earlier.start,hold)
   }
   if(t<0)j.side=j.approach.side
   else if(j.approach)j.side=j.start.x<0?-1:1
   transition.transform(target,{start,progress,facing,seatScale:scale.x},j)
   j.yaw=target.rotation.y;j.offset.copy(target.position)
   // Remove the seat's camber as the foot reaches the pavement.
   const level=j.level??1-S(progress,0,.333)
   if(exiting||j.nextExit){
     target.position.applyMatrix4(seat.matrixWorld)
     target.quaternion.premultiply(q).slerp(q.setFromAxisAngle(up,seatYaw+facing),level)
     target.scale.multiply(scale)
   }else if(level>0){
     q.invert().multiply(tmp.setFromAxisAngle(up,-j.angle))
     target.quaternion.slerp(q,level)
   }
   return j.frame
 }
 return {advance,reset}
}
