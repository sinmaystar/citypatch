import {MathUtils} from 'three'
import {watchPoint} from '../people/people-bench.js'

const {cos,sin,hypot,abs,atan2}=Math
const {damp,clamp}=MathUtils

// Match state crosses the scenery boundary as coordinates and seconds.
// Only the optional artwork has access to the audience's figure rigs.
export function layer(scene,{onDispose}){
 return {
   follow(sample){
     onDispose(scene.extras.seatMotion(dt=>{
       const play=sample()
       if(!play)return
       const {court,ball,reactionAge}=play
       const rx=cos(court.yaw),rz=sin(court.yaw)
       return w=>{
         const wx=w.x-court.x,wz=w.z-court.z
         const u=abs(wx*rx+wz*rz),v=abs(wx*rz-wz*rx)
         if(v>=court.length*.5+.24||u>=court.width*.5+5.87||u<=court.width*.5)return false
         const x=ball.x-w.x,z=ball.z-w.z
         const angle=w.yaw-atan2(x,-z)
         const spin=atan2(sin(angle),cos(angle))
         const rise=atan2(ball.y-w.y-1.281,hypot(x,z))
         const rate=7.72+2.68*w.variation
         w.yawBall=damp(w.yawBall||0,clamp(spin,-1.063,1.063),rate,dt)
         w.pitchBall=damp(w.pitchBall||0,clamp(rise,-.281,.761),rate,dt)
         watchPoint(w,reactionAge)
         return true
       }
     }))
   }
 }
}
