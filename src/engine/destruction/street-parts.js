import {Quaternion,Vector3} from 'three'
import {clamp} from '../math.js'

const up=new Vector3(0,1,0)
const identity=new Quaternion()
const material='metal'

export function streetBox(x,y,z,w,h,d,yaw=0){
 const c=Math.cos(yaw),s=Math.sin(yaw)
 return {
   center:new Vector3(x,y,z),
   axes:[new Vector3(c*w*.5,0,s*w*.5),new Vector3(0,h*.5,0),new Vector3(-s*d*.5,0,c*d*.5)]
 }
}

export function streetRod(a,b,r){
 const center=new Vector3().fromArray(a)
 const axis=new Vector3().fromArray(b).sub(center).multiplyScalar(.5)
 center.add(axis)
 const across=new Vector3(axis.z,0,-axis.x)
 if(across.lengthSq()<1e-8)across.set(1,0,0)
 across.normalize()
 const depth=new Vector3().crossVectors(axis,across).normalize().multiplyScalar(r)
 return {center,axes:[across.multiplyScalar(r),axis,depth]}
}

export function streetSolids(fixture,pose,falling=false){
 const {origin,parts}=fixture
 const turn=pose?.turn??identity
 return parts.flatMap(({center,axes})=>{
   const p=center.clone().sub(origin).applyQuaternion(turn).add(pose?.position??origin)
   const rotated=pose?axes.map(axis=>axis.clone().applyQuaternion(turn)):axes
   const longest=rotated.reduce((a,b)=>a.lengthSq()>=b.lengthSq()?a:b)
   const horizontal=Math.hypot(longest.x,longest.z)
   const along=horizontal>.001?longest:rotated[0]
   const yaw=Math.atan2(along.z,along.x)
   const c=Math.cos(yaw),s=Math.sin(yaw)
   // A vertical extrusion represents each short part of a leaning rod.
   const count=clamp(Math.ceil(Math.min(Math.abs(longest.y),horizontal)*3.5),1,12)
   let w=0,h=0,d=0
   for(const axis of rotated){
     const fraction=axis===longest?1/count:1
     w+=Math.abs(c*axis.x+s*axis.z)*fraction
     h+=Math.abs(axis.y)*fraction
     d+=Math.abs(-s*axis.x+c*axis.z)*fraction
   }
   return Array.from({length:count},(_,i)=>{
     const t=(2*i+1)/count-1,y=p.y+longest.y*t
     return {x:p.x+longest.x*t,z:p.z+longest.z*t,w:2*w,d:2*d,y:y-h,top:y+h,yaw,
       material,traceOnly:!pose||falling}
   })
 })
}

function streetCorners({origin,parts}){
 const corners=[]
 for(const {center,axes:[a,b,c]} of parts){
   for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1]){
     corners.push(center.clone().sub(origin).addScaledVector(a,i).addScaledVector(b,j).addScaledVector(c,k))
   }
 }
 return corners
}

export function streetFall(fixture,direction,force,surface){
 const down=new Vector3(direction.x,0,direction.z)
 if(down.lengthSq()<1e-6)down.set(1,0,0)
 down.normalize()
 const {origin,heel,normal}=fixture
 if(normal){
   const [x,z]=normal
   const side=down.x*x+down.z*z<0?-1:1
   down.set(x*side,0,z*side).normalize()
 }
 // A post can straddle a kerb. Seat its pivot on the supporting edge so
 // the first turn doesn't mistake the buried foot for the falling head.
 const corners=streetCorners(fixture)
 let floor=surface(origin.x,origin.z,origin.y+.32)
 for(const point of corners){
   if(point.y<.32&&point.x**2+point.z**2<.25){
     const support=surface(origin.x+point.x,origin.z+point.z,origin.y+.32)
     if(support<=origin.y+.32)floor=Math.max(floor,support-point.y)
   }
 }
 const position=origin.clone()
 if(floor>position.y&&floor<=origin.y+.32)position.y=floor
 const rise=position.y-origin.y
 return {
   position,turn:new Quaternion(),axis:new Vector3().crossVectors(up,down),
   rise,corners,angle:0,speed:clamp(.72+force*.045,.72,1.8),
   gravity:clamp(14/fixture.height,1.6,6.4),heel,
   rebound:false,dropSpeed:0,detached:false
 }
}

function clearance(origin,{position,turn,corners},surface,stop,corner){
 let gap=Infinity
 for(const point of corners){
   corner.copy(point).applyQuaternion(turn).add(position)
   // Reject high corners over the pivot, but allow the road to slope up
   // as the head sweeps out. Keep decks above the original road excluded.
   if(corner.y-origin.y>.32+Math.abs(corner.x-origin.x)+Math.abs(corner.z-origin.z))continue
   gap=Math.min(gap,corner.y-surface(corner.x,corner.z,origin.y+.32))
   if(gap<stop)break
 }
 return gap
}

export function streetSettlement(fixture,pose,surface){
 const fall={...pose,corners:streetCorners(fixture),detached:true,dropSpeed:0}
 const gap=clearance(fixture.origin,fall,surface,.035,new Vector3())
 if(gap>.035&&Number.isFinite(gap))return {fall,gap}
}

const maxAngle=Math.PI*.515
export function advanceStreetFall(fixture,fall,dt,surface){
 const {origin}=fixture
 const {position,turn,axis,heel,rise}=fall
 const corner=new Vector3()
 function place(angle){
   turn.setFromAxisAngle(axis,angle)
   if(!fall.detached)position.y=origin.y+rise+heel*Math.sin(angle)
 }
 function contacts(){
   return clearance(origin,fall,surface,-.016,corner)<-.016
 }
 if(fall.detached){
   const old=position.y
   fall.dropSpeed+=9.81*dt
   position.y=Math.max(-20,old-fall.dropSpeed*dt)
   if(!contacts()&&position.y> -20)return false
   let low=position.y,high=old
   for(let i=0;i<7;i++){
     position.y=(low+high)*.5
     if(contacts())low=position.y;else high=position.y
   }
   position.y=high
   return true
 }
 const from=fall.angle
 fall.speed+=fall.gravity*Math.sin(from)*dt
 const next=clamp(from+fall.speed*dt,0,maxAngle)
 place(next)
 if(next>from&&next>.15&&contacts()){
   let low=from,high=next
   for(let i=0;i<7;i++){
     const angle=(low+high)*.5
     place(angle)
     if(contacts())high=angle;else low=angle
   }
   fall.angle=low;place(low)
   if(fall.rebound||fall.speed<.75)return true
   fall.rebound=true
   fall.speed=-Math.min(.47,fall.speed*.15,low*Math.sqrt(fall.gravity)*.5)
   return false
 }
 fall.angle=next
 if(next===maxAngle)fall.detached=true
 return false
}
