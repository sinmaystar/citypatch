import * as T from 'three'

const {smoothstep:S}=T.MathUtils
const start=new T.Quaternion(),e=new T.Euler(),hand=new T.Vector3(),down=new T.Vector3(0,-1,0)
// Capture both palms once, in torso space. The body may keep moving and
// turning throughout a change. A tap to fire or block bypasses the draw so
// the grip and muzzle still agree on that precise contact tick.
export function readyMotion(arms,tool){
 const from=arms.map(()=>({upper:new T.Quaternion(),lower:new T.Quaternion(),point:new T.Vector3(),length:1}))
 let last=-1,age=1,previous=null,leavingSeat=false
 const next={
   u:1,
   grips(l,r){
     const u=this.u
     if(last===3){
        l.lerp(from[0].point,1-S(u,.01,.842))
        r.lerp(from[1].point,1-S(u,.108,1))
        tool.position.copy(r)
     }else if(last!==5){
        // Keep the blade clear of the paving.
        const blade=last===2
        const at=from[1].point
        const lift=S(u,0,.82)
        r.lerp(at,1-lift)
        const swing=Math.sin(Math.PI*u)
        r.x+=swing*(.062+.032*Number(blade))
        r.y+=.081*swing
        r.z-=.033*swing
        const goal=hand.copy(l).sub(tool.position).applyQuaternion(start.copy(tool.quaternion).invert())
        start.setFromEuler(e.set(blade?.815:-.502,-.262,-.218,'YXZ'))
        tool.quaternion.slerp(start,1-S(u,.008,.89))
        tool.position.copy(r)
        const connect=S(u,.126,.994)
        if(!blade)l.lerp(goal.applyQuaternion(tool.quaternion).add(r),S(u,.1,.48)*(1-S(u,.642,.962)))
        l.lerp(from[0].point,1-connect)
     }
   },
   relax(arm,i){
      const w=1-S(this.u,i?.033:.016,i?.884:.993),p=from[i]
      const {shoulder,elbow}=arm
      shoulder.quaternion.slerp(p.upper,w)
      elbow.quaternion.slerp(p.lower,w)
      shoulder.scale.y=1+(p.length-1)*w
      elbow.position.copy(down).applyQuaternion(shoulder.quaternion).multiplyScalar(.308*shoulder.scale.y).add(shoulder.position)
   }
 }
 return (code,dt,free,seat)=>{
    const recover=previous===false&&(code===5||leavingSeat&&code!==0)
    if((code!==last||recover)&&free&&last!==-1&&dt>0){
       for(let i=0;i<2;i++){
          const {shoulder,elbow}=arms[i],p=from[i]
          p.upper.copy(shoulder.quaternion);p.lower.copy(elbow.quaternion)
          p.length=shoulder.scale.y
          p.point.set(0,-.319*elbow.scale.y,0).applyQuaternion(elbow.quaternion).add(elbow.position)
       }
       age=0
    }
    previous=free;leavingSeat=!!seat;last=code
    if(!free)age=1
    if(age>=1)return null
    age+=dt/(code===3?.183:.224)
    next.u=Math.min(1,age)
    return next
 }
}
