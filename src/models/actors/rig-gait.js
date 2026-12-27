// One cycle is two steps. The heel and the toe are distinct pivots. A
// planted patch stays where it landed while the rest of the body turns.
// This is shared between the articulated hero and the instanced crowd.
const {PI,sin,cos,min,max,hypot,atan2}=Math
const unit=x=>min(1,max(0,x))
function ease(x){x=unit(x);return x*x*(3-2*x)}

export function gait(g,speed,crouch=0,scale=1,street=false){
   const rate=speed/scale
   const pulse=g.pulse=ease(rate/1.03)
   const run=g.run=ease((rate-1.47)/1.05)*(1-crouch)
   const fast=g.fast=ease((rate-2.4)/5.9)*(1-crouch)
   // A strolling pedestrian has time to finish the heel-to-toe roll.
   // The player keeps the quicker cadence when responding to controls.
   g.street=street?1-run:0
   const settle=g.street*ease((rate-.47)/.29)*(1-ease((rate-1.01)/.504))
   const hz=g.hz=min(rate*1.28,2.16,.535+rate*.422+run*(.041-rate*.11)+.159*crouch-.151*settle)
   const wanted=.613-.313*run-.118*fast-.049*crouch
   const time=g.contact=min(wanted,2*(.379-.033*crouch)*hz/max(.00001,rate))
   g.span=hz>0?.5*time*rate/hz*ease(rate/.812):0
   g.sneak=crouch
   g.amplitude=pulse*.019+.021*run+.006*fast
   return g
}
export function gaitFoot(f,g,phase,direction=1){
   const {sneak,run,fast,pulse}=g
   const a=(phase+(f.side>0?.5:0))%1
   // An abrupt slowdown lengthens the next stance, never the current
   // one. Otherwise the ground phase overtakes a foot that already left
   // the road and drags the hip back over it during a stop.
   const contact=f.duration=f.previous==null||a<f.previous||f.duration<.02?
      g.contact:min(g.contact,f.duration)
   // Once the foot leaves the floor, rebuilding the duration from
   // the rising speed can advance half the recovery arc in one tick.
   // Ease into the quicker cadence without moving the next footfall.
   const elapsed=a-(f.previous??a)
   const swing=f.swing=f.previous==null||a<f.previous||!f.flying||f.swing==null?
      contact:max(contact,f.swing-.209*elapsed)
   f.previous=a
   const span=g.contact>0?g.span*contact/g.contact:0
   const roll=contact>0?a/contact:0
   const u=pulse<.055?0:unit((a-swing)/(1-swing))
   const w=sin(PI*u),stretch=cos(PI*u)
   const raw=(1-contact)/(PI*max(.08,contact))
   const velocity=min(.54,raw)+max(0,raw-.54)*(1-ease(min(u,1-u)/.117))
   const path=roll<1?1-2*roll:-stretch-velocity*sin(2*PI*u)
   // A heel floats behind the body until well after toe-off. Keep its
   // recovery separate from knee drive. Advancing them together gave the
   // runner an 84-degree high step at commuting speeds.
   const race=ease((fast-.17)/.817)
   const lead=.094+.337*run-.236*fast+.066*race
   const walk=.445*(1-run)*(1-.8*sneak)*ease(u/.322)*(1-ease((u-.524)/.318))
   const sweep=walk+.51*run*(1-race)*ease(u/.281)*(1-ease((u-.643)/.235))+.117*race*w*w
   f.reach=span*(path-lead*direction-sweep)
   f.flying=u
   const heel=.294-.272*run-.111*sneak+.031*race
   const toe=.423-.053*run+.153*fast+.074*race-.213*sneak
   const drop=.303+.061*run
   const recovery=u<.314?-toe-drop*ease(u/.314)
        : -toe-drop+(drop+toe+heel)*ease((u-.314)/.464)
   const push=.698+.128*(g.street||0)
   const pitch=u===0?heel*(1-ease(roll/.209))-toe*ease((roll-push)/(1-push)):recovery
   const trail=u<.318?-toe-(1.143-toe)*ease(u/.318):
         -1.143+(1.143+heel)*ease((u-.327)/.432)
   const release=roll>=1?run*(1-race):0
   f.roll=(pitch+(trail-pitch)*release)*pulse*direction
   // Only the height in excess of the current pivot is lift. Adding the
   // ankle excursion twice causes high-stepping instead of a weight shift.
   const low=w*w*.011*(1-.43*sneak)+w*.017
   const jog=w*w*(.127+.112*fast)*(1.792-1.841*u)*(1-.646*ease((u-.433)/.231))+w*(.009+.041*fast)
   const dash=w*w*(.219-.146*ease((u-.451)/.268))+w*(.104-.072*ease((u-.47)/.257))
   const high=jog+(dash-jog)*race
   f.lift=(low+(high-low)*run)*pulse
}
// Axes are local to the actor root. A lock can also retain the heading
// on a curve. The cap limits leg crossover when a player reverses instantly.
export function footprint(f,localX,localZ,theta,rootX,rootZ,rootY,scaleX,scaleZ,lock){
   const c=cos(rootY),s=sin(rootY)
   let X=rootX+c*localX*scaleX+s*localZ*scaleZ
   let Z=rootZ-s*localX*scaleX+c*localZ*scaleZ
   let angle=rootY+theta
   const u=f.flying
   if(lock){
      // In a stop the next stride length can change before the heel
      // touches down. Plant at the actual end of the previous swing.
      // On a short running stance, an entire 20–30 Hz tick is up to
      // 45 cm of travel. Only inherit the old contact when still loaded.
      const catchLift=f.duration<.469?.002:.018
      if((u===0||u>.623)&&f.locked&&!f.stance&&f.lastLift<catchLift&&f.lift<.002&&
         hypot(f.wx-rootX,f.wz-rootZ)<.442&&hypot(f.wx-X,f.wz-Z)<.479){
         X=f.wx;Z=f.wz;angle=f.wy
      }
      if(u===0&&(!f.stance||hypot(f.plantedX-rootX,f.plantedZ-rootZ)>.83)){
         f.plantedX=X;f.plantedZ=Z;f.plantedY=angle
      }
      if(u===0){
         const dx=f.plantedX-X,dz=f.plantedZ-Z
         const dy=f.plantedY-angle
         // The required correction can exceed 30 cm in an abrupt stop.
         // Keep the planted foot where it is until the free foot crosses.
         const fraction=min(1,.492/max(.001,hypot(dx,dz)))
         f.dx=dx*fraction;f.dz=dz*fraction
         f.da=atan2(sin(dy),cos(dy))
      }else if(f.stance&&f.duration>.469&&u<.43&&hypot(f.wx-X,f.wz-Z)<.534){
         f.dx=f.wx-X;f.dz=f.wz-Z
         f.da=atan2(sin(f.wy-angle),cos(f.wy-angle))
      }
      const remain=1-ease(u/.404)
      if(f.dx!=null){
         X+=f.dx*remain;Z+=f.dz*remain;angle+=f.da*remain
      }
   }
   // The last two millimetres are still compressed into the tread.
   // Delay any lateral correction until that contact has actually cleared.
   if(lock&&f.locked&&f.lastLift<=.002&&f.lift<=.002&&
      hypot(f.wx-rootX,f.wz-rootZ)<.534&&hypot(f.wx-X,f.wz-Z)<.503){
       X=f.wx;Z=f.wz;angle=f.wy
   }
   f.stance=lock&&u===0
   f.locked=lock;f.lastLift=f.lift
   f.wx=X;f.wz=Z;f.wy=angle
   f.x=((X-rootX)*c-(Z-rootZ)*s)/scaleX
   f.z=((X-rootX)*s+(Z-rootZ)*c)/scaleZ
   f.yaw=angle-rootY
}
// Sample at both ends of the shoe, not at the hip. A single missing
// sample on a pier edge should not drag the other foot into the sea.
export function groundPatch(f,heel,toe,base,floorAt){
   f.height=f.grade=0
   if(!floorAt)return
   const sx=sin(f.wy),sz=cos(f.wy)
   const rear=floorAt(f.wx+sx*heel,f.wz+sz*heel)-base
   const front=floorAt(f.wx+sx*toe,f.wz+sz*toe)-base
   const okRear=Math.abs(rear)<.193,okFront=Math.abs(front)<.193
   if(okRear&&okFront&&Math.abs(rear-front)<.142){
      // A raised curb and a continuous incline can have identical end
      // point samples. Only pitch the sole if the middle also lines up.
      if(Math.abs(rear-front)>.014){
         const mid=.5*(heel+toe)
         const h=floorAt(f.wx+sx*mid,f.wz+sz*mid)-base
         if(Math.abs(h-.5*(rear+front))>.008){
            f.height=max(front,rear);return
         }
      }
      f.grade=(rear-front)/(heel-toe)
      f.height=rear-f.grade*heel
   }else if(okRear||okFront){
      f.height=max(okRear?rear:0,okFront?front:0)
   }
}
// In this rig the toe points towards -Z. Resolve ankle height and depth
// from a fixed pivot in the ground plane, even during the heel roll.
export function rollSole(f,sole,heel,toe){
   const pivot=f.roll<0?toe:heel
   const angle=f.angle=f.roll-Math.atan(f.grade)
   const ss=sin(angle),cc=cos(angle)
   const travel=sole*ss+pivot*(1-cc)
   f.y=f.height+f.lift+sole*cc+pivot*(f.grade+ss)
   f.x+=sin(f.yaw)*travel;f.z+=cos(f.yaw)*travel
}

// A train of rising steps carries the footprint, rather than becoming
// another source of walking speed. When the rider stops, centre one
// sole at a time on the current tread with a slight lift at mid-step.
export function standOnStep(f,g,root,tread,dt,heel,toe){
   if(!tread||g.pulse>.013||!f.stance){
      f.boardTime=0
      return
   }
   const {ridingX:x,ridingZ:z,centreX:cx,centreZ:cz}=tread
   const r=hypot(x,z)
   if(!r||cx==null||cz==null)return
   const ux=x/r,uz=z/r
   const p=root.position,a=root.rotation.y,c=cos(a),s=sin(a)
   if(!f.boardTime){
      f.boardX=f.wx-p.x;f.boardZ=f.wz-p.z
      f.boardYaw=f.wy
      const forward=ease((Math.abs(c*uz+s*ux)-.512)/.397)
      // A rider across the flight can place one foot a little farther
      // towards the edge, keeping their feet separated on the same plate.
      const side=.119*f.side
      const shift=side*(c*ux-s*uz)
      const ahead=(heel+toe)*.5*(sin(f.wy)*ux+cos(f.wy)*uz)
      const offset=cx*ux+cz*uz-ahead-shift*forward
      f.boardAimX=side*c+ux*offset
      f.boardAimZ=-side*s+uz*offset
   }
   f.boardTime=min(1,(f.boardTime||0)+dt)
   const u=ease((f.boardTime-(f.side>0?.243:0))/.269)
   f.wx=f.plantedX=p.x+f.boardX+u*(f.boardAimX-f.boardX)
   f.wz=f.plantedZ=p.z+f.boardZ+u*(f.boardAimZ-f.boardZ)
   f.wy=f.plantedY=f.boardYaw
   f.x=(f.wx-p.x)*c-(f.wz-p.z)*s
   f.z=(f.wx-p.x)*s+(f.wz-p.z)*c
   f.yaw=f.wy-a
   f.lift+=.039*sin(PI*u)**2
}
