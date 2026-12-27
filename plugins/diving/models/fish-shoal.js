import * as T from 'three'
import {school} from '../../../src/models/angling/fish-shoal.js'
import {spotSeed,tideRandom} from '../../../src/engine/sampling.js'
import {swimmingFish} from '../../../src/models/angling/angling-fish.js'
const {sin,cos,min,max,hypot,atan2}=Math
// Two banks of swimmers overlap when the diver crosses into new water.
// A school circles its own world-space feeding station even if the camera
// turns around. The next one enters from the haze instead of snapping in.
export function diveFish(scene,uniforms,seaFloor){
 const shadows=[uniforms.fishShadow.value,uniforms.companionA.value,uniforms.companionB.value]
 const angles=uniforms.schoolAngles.value
 const schools=[]
 let current,previous
 const specimens=[],viewer=new T.Vector3()
 const ease=T.MathUtils.smoothstep
 function station(){
   const group=new T.Group()
   group.name='dive-fish-shoal'
   scene.add(group)
   const s={group,fish:new Map(),minnows:school(group,uniforms,true,(a,b)=>seaFloor(a,b))}
   schools.push(s)
   return s
 }
 function arrive(t,x,y,z,yaw,habitat,hard){
   const next=schools.find(q=>q!==current)||station()
   if(previous)previous.group.visible=false
   previous=current
   current=next
   if(hard&&previous){
     previous.group.visible=false;previous=null
   }
   const random=tideRandom(spotSeed(Math.floor(x/17),Math.floor(z/17)))
   const types=habitat==='fresh'?[2,0]:habitat==='estuary'?[4,3,1]:habitat==='pelagic'?[5,4,1]:habitat==='shore'?[1,4,3]:[3,5,4]
   for(const m of current.fish.values())m.visible=false
   for(const id of types){
     if(!current.fish.has(id)){
       const m=swimmingFish(id,uniforms,true)
       current.fish.set(id,m);current.group.add(m)
     }
   }
   current.group.visible=true
   Object.assign(current,{x,y,z,yaw,habitat,types,time:t,hard,phase:random()*27.2,turn:.53+random()*.81})
 }
 function update(s,t,ox,oz,alpha){
   const {x:X,y:Y,z:Z,yaw,habitat,types,phase,turn}=s
   const drift=s.hard?0:3.77*(1-ease(t-s.time,0,4.17))
   const x0=X+drift*sin(yaw),z0=Z-drift*cos(yaw)
   const boost=alpha<1?.019:0
   s.minnows(t+phase,habitat,x0,Y,z0,yaw,ox,oz,alpha,viewer)
   for(let j=0;j<types.length;j++){
     const id=types[j],m=s.fish.get(id)
     const omega=.178+.044*turn+.026*j
     const k=t*omega+phase*.211+3.18*j
     const dx=1.38*sin(k)-.27+j*.16+.216*cos(t*.317+phase)
     const dz=1.973+j*.956+.799*cos(k)+.167*sin(t*.411+phase)
     const x=x0+dx*cos(yaw)+dz*sin(yaw),z=z0+dx*sin(yaw)-dz*cos(yaw)
     const low=seaFloor(x,z)
     const h=min(-.242,max(low+.353,Y-.134+j*.208+.204*sin(t*.741+j+phase)))
     const visibility=alpha*ease(-low,.32,.732)
     m.visible=visibility>.015
     if(!m.visible)continue
     const angle=-yaw+atan2(-.799*sin(k)-boost,1.38*cos(k))
     m.position.set(x-ox,h,z-oz)
     m.rotation.set(.078*sin(k*1.34),angle,.085*cos(k*1.477),'YXZ')
     const L=[.339,.211,.504,.647,.766,.49][id]*(.827+.179*turn)
     m.scale.setScalar(L)
     m.userData.swim(t*(5.254+.46*j)+j+phase,.417+.114*cos(k),.153+.073*sin(k*4.332),visibility)
     if(visibility>.37)specimens.push(m)
     if(alpha>.5){
       angles.setComponent(j,angle)
       shadows[j].set(x-ox-.432*L*cos(angle),z-oz+.432*L*sin(angle),h,L*visibility)
     }
   }
 }
 const swim=(t,habitat,X,Y,Z,yaw,ox,oz)=>{
   viewer.set(X,Y,Z)
   const gap=current?hypot(X-current.x,Z-current.z,1.39*(Y-current.y)):Infinity
   if(!current||gap>10.63||habitat!==current.habitat)
      arrive(t,X,Y,Z,yaw,habitat,gap>37.1||!current)
   specimens.length=0
   for(const q of shadows)q.w=0
   const blend=previous?ease(t-current.time,0,2.86):1
   if(previous){
     if(blend>.991){
       previous.group.visible=false
       previous=null
     }else update(previous,t,ox,oz,1-blend)
   }
   current.group.visible=blend>.009
   if(current.group.visible)update(current,t,ox,oz,blend)
 }
 swim.specimens=specimens
 return swim
}
