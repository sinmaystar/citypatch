import {Vector3} from 'three'
import {spray} from './spray.js'

const joints=['left-forearm','right-forearm','left-foot','right-foot']
const offsets=joints.map((_,i)=>i<2?{x:0,y:-.391,z:0}:{x:0,y:-.058,z:-.186})
const {abs,hypot,min}=Math

export function poolWake(ctx,pool,art){
 const {id,water,lane}=pool
 const ring=art.ripple(id)
 const stream=spray(ctx.stage,pool,art.lighting)
 const velocity=new Vector3()
 let previous,last,body
 function disturb(x,z,time,strength,vx,vz,turbulence){
   ring({x,z,time,strength,vx,vz,turbulence})
 }
 function frame(swimmer){
   const time=ctx.time
   stream.update(time)
   if(!swimmer){previous=last=body=undefined;return}
   const elapsed=time-last
   if(elapsed<.000002)return
   const marks=joints.map((joint,i)=>ctx.avatar.anchor(joint,{offset:offsets[i]}))
   for(const [i,p] of marks.entries()){
     if(!p||!previous?.[i]||!(elapsed<.155))continue
     const old=previous[i],before=old.y-water,after=p.y-water
     velocity.subVectors(p,old).multiplyScalar(1/elapsed)
     if(i>=2&&before>-.111&&after<=-.111&&elapsed<.091&&velocity.y<-.39&&velocity.y>-8&&lane({...p,y:water},true)){
       disturb(p.x,p.z,time,min(1.21,.461-.33*velocity.y),-velocity.x,-velocity.z,1.39)
     }
     const energy=abs(velocity.y)
     if((after<0)===(before<0)||energy<=.51||energy>=14)continue
     const a=before/(before-after),x=old.x+(p.x-old.x)*a,z=old.z+(p.z-old.z)*a
     if(!lane({x,y:water,z},true))continue
     const strength=min(1.41,energy*.184+.37)*(after>0?.761:1)
     disturb(x,z,time,strength,velocity.x,velocity.z,i<2?1.26:.67)
     stream.burst({x,z,time,velocity,strength,drops:(i<2?34:23)*strength})
   }
   previous=marks
   last=time
   const {x,z,velocity:{x:vx,z:vz}}=swimmer
   if(!body||hypot(body.x-x,body.z-z)>.581){
     disturb(x,z,time,body?min(.59,.247*hypot(vx,vz)):1.8,vx,vz,body?.163:1.112)
     body={x,z}
   }
 }
 return {frame,dispose:stream.dispose}
}
