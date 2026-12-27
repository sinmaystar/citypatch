import {MathUtils,Vector3} from 'three'
import {dir,rnd} from '../../src/engine/math.js'
import {reefDrive} from './models/hardware.js'
import {stations,stern,washPower,whitewater} from './whitewater.js'

export function wakeSource(ctx){
 return {
  active:true,distance:0,direction:0,stroke:0,track:[],surface:null,
  levelAt:(x,z)=>ctx.water.level(x,z)+ctx.water.wave(x,z,ctx.time),
  wetDepth:(x,z)=>ctx.water.level(x,z)-ctx.terrain.land(x,z)
 }
}

export function stopWake(wash){
 if(wash.direction)wash.stroke++
 wash.distance=wash.direction=0
}

export function retireWake(wash){
 wash.active=false
 wash.surface?.dispose()
}

export function drawWake(ctx,boat,moving){
 const wash=boat.wash
 if(!moving)stopWake(wash)
 if(moving&&!wash.surface)wash.surface=whitewater(ctx,wash)
 wash.surface?.update(boat,moving)
}

export function leaveWake(ctx,boat,x,z,forward,dt){
 const speed=Math.abs(boat.speed),owner=boat.wash
 const dx=boat.p.x-x,dz=boat.p.z-z,distance=Math.hypot(dx,dz)
 if(speed<1.35||distance<.001||distance>speed*dt+.4)return false
 const direction=Math.sign(boat.speed)
 if(direction!==owner.direction)stopWake(owner)
 owner.direction=direction
 const spacing=.72+speed*.012
 const total=owner.distance+distance
 const right=dir(boat.yaw+Math.PI/2)
 for(let next=spacing-owner.distance;next<=distance;next+=spacing){
  const portion=next/distance
  const center=new Vector3(x+dx*portion,boat.p.y,z+dz*portion)
  const time=ctx.time-dt*(1-portion)
  owner.track.unshift({x:center.x+forward.x*stern,z:center.z+forward.z*stern,fx:forward.x,fz:forward.z,
   time,speed:boat.speed,stroke:owner.stroke})
  if(owner.track.length>stations)owner.track.pop()
  shedWater(ctx.stage.wake,{center,forward,right,heading:boat.yaw,speed:boat.speed,owner})
 }
 owner.distance=total%spacing
 return true
}

export function shedWater(emit,{center,forward,right,heading,speed,owner}){
 if(!owner.active||Math.abs(speed)<1.35)return
 const force=washPower(speed)
 const reverse=speed<0
 const along=reverse?stern:1.51-.69*force
 const out=reverse?reefDrive.beam:.65+.28*force
 for(const side of [-1,1]){
  const source=center.clone().addScaledVector(forward,along).addScaledVector(right,out*side)
  if(owner.wetDepth(source.x,source.z)<.12)continue
  source.y=owner.levelAt(source.x,source.z)+.096
  const strength=MathUtils.smoothstep(Math.abs(speed),1.35,reverse?8.7:13)
  for(let i=0;i<3;i++){
   const air=forward.clone().multiplyScalar(speed*rnd(.07,.19))
     .addScaledVector(right,side*rnd(.91,3.34)*strength)
   air.y=rnd(.55,2.55)*Math.sqrt(strength)
   const r=i===0?rnd(.044,.074):rnd(.023,.049)
   emit({p:source,v:air,color:0xeff4ef,r,life:.19+.20*strength,
     alpha:(.33+.34*strength)*(.12+.88*force),owner,heading,gravity:9.2})
  }
 }
}
