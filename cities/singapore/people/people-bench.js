// The start of a rally or a score is shared by the row, but each
// guest reads it in a different way. Keep the timing in seconds so a
// slow-motion replay and a live game show exactly the same reactions.
import * as T from 'three'
const {sin,cos,max,min,PI}=Math
const {smoothstep:S}=T.MathUtils
const rotations=new T.Euler(),palm=new T.Quaternion(),normal=new T.Quaternion()
const wrist=new T.Vector3(),target=new T.Vector3(),heel=new T.Vector3(),shoulder=new T.Vector3()
export function watchPoint(w,reactionAge){
 w.seatMotion=motion
 const n=w.identity,kind=w.replyMotion=n%5
 const delay=.038+.203*((n>>>6)%733)/732+.047*(kind===2)
 const hold=.749+.384*((n>>>13)%109)/108
 const clock=max(0,reactionAge-delay)
 const rapid=kind===4?1.12:kind===1?.937:1
 const attack=S(clock,0,(.228+.056*w.variation)/rapid)
 const release=1-S(clock,hold*.635,min(1.303-delay,hold+.134))
 const intensity=attack*release
 const angle=clock*(16.131+3.61*w.variation)+.71
 const pulse=.5-.5*cos(angle)
 w.supportMotion=clock
 w.applause=kind===2?0:intensity
 w.relief=intensity
 w.clap=S(pulse,.047,.961)
 w.nod=sin(15.32*clock+.411)*intensity*(kind===2?.213:kind===4?.107:.062)
 w.smile=.091+(.297+.368*w.variation)*intensity
 // This one turns to a neighbour after following the shot. Each
 // spectator still watches the actual trajectory while it is in play.
 w.attend=kind===2?w.lookSide*.381*intensity:0
 w.lean=(kind===0?-.083:kind===1?.047:kind===2?-.051:kind===3?-.027:-.132)
        +[.127,.112,.041,.096,.236][kind]*intensity
}
export function benchFingers(w){return w.seatMotion&&w.style!==3&&w.replyMotion!==4&&w.replyMotion!==2}
export function supportArm(w,h,s,lean,exhale,rest){
 const kind=w.replyMotion,up=w.applause
 const t=w.supportMotion,left=s<0,lead=s===w.lookSide
 const height=kind===4?.126:kind===2?.127:kind===0?.101:.098
 const x=kind===2?.035:kind===4?.063:.132
 const reach=kind===4?.391:kind===1?.277:kind===0?.392:.372
 rest.set(s*(x+.012*lean),h+height+.01*exhale+.047*(kind===2&&lead),-reach+.027*exhale-.016*s)
 if(kind===1&&left){
    rest.x=.018
    rest.y+=.041
    rest.z-=.021
 }
 if(!up)return
 switch(kind){
    case 1:{
       const cheer=.985+.053*sin(10.148*t)
       if(!left)target.set(.124+.043*sin(14.157*t),h+.826*cheer,-.349-.03*exhale)
       else target.set(-.127,h+.086,-.317)
       rest.lerp(target,up)
       if(!left)rest.z-=.133*sin(up*PI)
       break
    }
    case 4:{
       const pump=sin(14.92*t)
       if(lead)target.set(.128*s,h+.54-.089*pump,-.31+.067*pump)
       else target.set(.087*s,h+.113+.023*pump,-.362)
       rest.lerp(target,up)
       break
    }
    default:{
       const gap=.0162+(.083+.018*w.variation)*w.clap
       // On contact, align one heel with the other hand's finger bases.
       // A player's pole of view can be off the seated person's centre.
       const centre=(kind===0?.018:-.028)+.011*sin(t*6.531)
       const lift=(kind===0?.466:.361)+.014*exhale+.021*w.clap
       target.set(centre+s*gap,h+lift+.013*s,-.372-.023*w.clap-.014*lean)
       rest.lerp(target,up)
       rest.z-=.079*sin(up*PI)
    }
 }
}
// Keep the palm free to turn toward the court or the opposite fingers.
// During a clap the two wrists remain distinct, even at full contact.
export function supportPalm(w,i,bones,workingArm,body,fitted,hand){
 const s=i?1:-1
 const front=bones[10+i],frame=bones[12+i]
 normal.setFromRotationMatrix(front)
 // Let the palm rest on top of the leg in the neutral pose.
 normal.multiply(palm.setFromEuler(rotations.set(0,.914*s,0,'YXZ')))
 let blend=w.applause
 if(w.replyMotion===1){
    if(!i)blend=0
    palm.setFromEuler(rotations.set(.196,-1.717,PI-.156*sin(13.97*w.supportMotion),'YXZ'))
 }else palm.setFromEuler(rotations.set(2.472-.139*s,.098*s,.037*s,'YXZ'))
 normal.slerp(palm,blend)
 wrist.set(0,.072,0).applyQuaternion(normal).add(hand)
 // The short, seated pose must stay reachable even when looking far
 // down the sideline. Reserve the last few degrees of elbow extension.
 shoulder.set((fitted?.159:.179)*s,.472,0).applyMatrix4(body)
 wrist.sub(shoulder).clampLength(.087,.5167).add(shoulder)
 // As the hand lifts it passes a few centimetres in front of the
 // kneecap, with the bend directed down rather than sideways.
 workingArm(i,body,fitted,wrist,.229)
 wrist.set(0,-.229,0).applyMatrix4(front)
 frame.makeRotationFromQuaternion(normal)
 heel.set(0,.229,0).applyQuaternion(normal).add(wrist)
 frame.setPosition(heel)
}

const angles=new T.Euler()
const motion={
 range:16.772,
 turn:(w,lean)=>.341*w.yawBall+.027*lean,
 posture:(w,lean)=>-.063+.037*lean+w.lean,
 look:w=>w.yawBall+w.attend,
 pitch:(w,breathe,posture)=>w.pitchBall+.023*breathe-posture+w.nod,
 arm:supportArm,palm:supportPalm,fingers:benchFingers,
 legs(w,i,bones,{s,x,z,h,k,hip,shin,ankle}){
   const runner=w.style===2,spread=runner?.111:w.replyMotion===1?-.023:w.replyMotion===2?.047:.074
   const depth=s*(w.replyMotion===1?.064:runner?.063:.027)
   const twist=-s*spread
   bones[2+i].makeRotationFromEuler(angles.set(hip,twist,0,'YXZ')).setPosition(x,h,0)
   const xk=x+z*sin(twist),zk=z*cos(twist)
   const heelAngle=shin+depth
   bones[4+i].makeRotationX(heelAngle).setPosition(xk,k,zk)
   bones[6+i].setPosition(xk,ankle,zk-.418*sin(heelAngle))
 },
 end(w){w.smile=undefined}
}
