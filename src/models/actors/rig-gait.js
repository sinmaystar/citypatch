// One cycle is two steps. The heel and the toe are distinct pivots. A
// planted patch stays where it landed while the rest of the body turns.
// This is shared between the articulated hero and the instanced crowd.
const {PI,sin,cos,min,max,hypot,atan2}=Math
const unit=x=>min(1,max(0,x))
function ease(x){x=unit(x);return x*x*(3-2*x)}

function wrap(a){return atan2(sin(a),cos(a))}

// A quick reversal needs two contacts. The controller can already be
// facing the exit while the weight is still over the incoming stride.
export function stepTurn(g,legs,from,goal,dt,speed,cycle,air){
   if(!dt)return
   let turn=g.turn
   if(turn?.u===1)turn=null
   if(!g.settle&&!(air&&turn))return
   if(goal==null){
      if(!turn)return
      goal=turn.from+turn.arc
   }
   const redirect=turn&&!air&&Math.abs(wrap(goal-turn.from-turn.arc))>.61
   if(redirect)from=turn.yaw
   const change=wrap(goal-from)
   // Ordinary steering follows the gait. A new direction during the
   // transfer starts at the visible pelvis and current contacts.
   if(redirect||!turn&&speed<1.8&&Math.abs(change)>.72){
      if(!legs.every(f=>f.locked||f.closing))return
      const [l,r]=legs
      const stagger=(r.wx-l.wx)*sin(from)+(r.wz-l.wz)*cos(from)
      // In a long stance, turning inward toward a rear diagonal can
      // trap the new support far behind the hips. Open the stance instead.
      const reverse=Math.abs(change)>3||Math.abs(change)>2.27&&Math.abs(stagger)>.26
      const arc=reverse&&change*stagger>0?change-Math.sign(change)*2*PI:change
      // Finish the airborne step. Near contact, move the foot already
      // pushing off its toe before the heel can drop behind the body.
      const rear=(r.wx-l.wx)*sin(goal)+(r.wz-l.wz)*cos(goal)
      let first=Math.sign(rear||arc||1)
      if(Math.abs(l.lift-r.lift)>.006)first=Math.sign(r.lift-l.lift)
      else if(min(l.roll,r.roll)<-.135)first=Math.sign(l.roll-r.roll)
      // End at heel strike for the second foot so normal walking can
      // resume from these two footprints, including the arm phase.
      const advance=((first>0?2:3)*PI-cycle)%(2*PI)
      // A corner needs a shorter, narrower step. A full reversal
      // needs room to open the stance before the second landing.
      const reversal=ease((Math.abs(arc)-1.62)/1.38)
      turn={from,arc,first,cycle,advance,reversal,u:0,support:first>0?l:r,
         duration:.28+.077*reversal,initialLead:turn?.lead||0}
      for(const f of legs){
         f.takeX=f.wx;f.takeZ=f.wz;f.takeYaw=f.wy
         f.takeRoll=f.roll;f.takeLift=f.lift
         f.closing=f.departure=0;f.landed=false
      }
   }
   if(!turn)return
   if(!air)turn.arc+=wrap(goal-turn.from-turn.arc)*min(1,24*dt)
   const u=turn.u=unit(turn.u+dt*max(1,speed/1.57)/turn.duration)
   turn.yaw=turn.from+turn.arc*ease(u)
   turn.lead=turn.initialLead*(1-ease(u*3))+turn.arc*sin(PI*u)
   return turn
}
export function turnFoot(f,root,g){
   const t=g.turn
   const first=f.side===t.first
   const exchange=.42+.08*t.reversal
   const u=unit(first?t.u/exchange:(t.u-exchange)/(1-exchange)),k=ease(u)
   const swing=sin(PI*u),lift=(.03*swing+.034)*swing
   const yaw=t.from+t.arc
   const a=root.rotation.y,p=root.position
   if(!f.landed){
      const x=f.side*(first?.126:.096)
      const z=first?.015:-g.span*(.45+.29*ease((Math.abs(t.arc)-1.5)/1.6))
      const X=p.x+cos(yaw)*x+sin(yaw)*z
      const Z=p.z-sin(yaw)*x+cos(yaw)*z
      f.wx=f.takeX+(X-f.takeX)*k
      f.wz=f.takeZ+(Z-f.takeZ)*k
      // Project the loaded shoe onto the turning hip axis. Give the
      // moving shoe room to pass it without pushing the support sideways.
      const rx=cos(t.yaw),rz=-sin(t.yaw)
      const across=(f.wx-p.x)*rx+(f.wz-p.z)*rz
      const anchor=t.support
      const stance=(anchor.takeX-p.x)*rx+(anchor.takeZ-p.z)*rz
      const place=first?max(.09,.14+.039*t.reversal+f.side*stance):.095
      const margin=max(0,place-f.side*across)*f.side*ease(u/.46)
      // Stop adjusting the step as soon as the descending sole touches.
      f.landed=u>.5&&lift<=.002
      f.wx+=rx*margin;f.wz+=rz*margin
   }

   const release=1-ease(t.u*4)
   f.roll=f.takeRoll*release+(first?-.16:.13)*swing*ease((1-u)/.2)
      +(first?-.12:.25)*g.pulse*ease((t.u-.86)/.14)
   f.lift=f.takeLift*release+lift
   f.flying=u===1?0:u
   const spread=f.side*(.025+.055*swing)
   const bearing=t.yaw-spread-f.side*.23*sin(PI*t.u)
   // Keep the toe planted until the heel comes down. Let the sole
   // turn flat, then finish aligning it before the next push-off.
   const end=yaw-f.side*.025
   const start=bearing+wrap(f.takeYaw-bearing)*(1-ease((t.u-.225)/.22))
   const target=start+wrap(end-start)*ease((t.u-.68)/.16)
   f.wy=target
   f.x=(f.wx-p.x)*cos(a)-(f.wz-p.z)*sin(a)
   f.z=(f.wx-p.x)*sin(a)+(f.wz-p.z)*cos(a)
   f.yaw=wrap(target-a)
   f.locked=true;f.stance=!f.flying
   if(t.u===1)f.previous=null
   f.lastLift=f.lift;f.dx=null
   f.plantedX=f.wx;f.plantedZ=f.wz;f.plantedY=f.wy
}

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

// A stair flight spans more than one riser over a normal step. Shorten
// the stride and raise the recovering shoe without accelerating the root.
export function stairGait(g,root,floorAt,dt){
   let flight=0
   g.riser=false
   if(floorAt&&g.pulse>0){
      const {x,y,z}=root.position
      const dx=.37*sin(root.rotation.y),dz=.37*cos(root.rotation.y)
      const next=floorAt(x-dx,z-dz)-y
      if(Math.abs(next)>.08&&Math.abs(next)<.35){
         // At a landing the leading shoe can span two risers while the
         // trailing shoe is still on level ground. Check both edges now.
         g.riser=true
         const last=floorAt(x+dx,z+dz)-y
         if(Math.abs(last)<.35&&next*last<0)flight=Math.sign(next)*ease((Math.abs(next-last)-.18)/.11)
      }
   }
   g.steps=dt?flight+((g.steps||0)-flight)*Math.exp(-18*dt):flight
   const weight=Math.abs(g.steps)*g.pulse
   if(weight>.001){
      const rate=min(2.16,g.hz*(1+.64*weight))
      g.span*=g.hz/rate
      g.hz=rate
   }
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
   const {reach:oldReach,roll:oldRoll,lift:oldLift}=f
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
   f.lift=(low+(high-low)*run+.085*Math.abs(g.steps||0)*w*w)*pulse
   if(g.walk>0){
      // In world space the free shoe has one stride to travel. Match
      // the speed of the planted shoe at both ends of the transfer.
      const travel=(ease(u)-u*(1-contact))/max(.08,contact)
      // Braking keeps the old stance duration until touchdown. Bring
      // the shoe to the next footprint over the arc, not in the last tick.
      const stride=span*(u?2*travel-1:1-2*roll)-span*.148
      const landing=(g.span-span)*(1-.148)*ease(u)
      // The heel keeps rising through toe-off. Flatten the shoe before
      // changing pivots to keep the ankle from snapping down at mid-swing.
      const push=u>0?.658-.238*(1-min(u/.225,1))**2:.42*unit((roll-.702)/.298)**2
      const pitch=.256*(1-ease(roll/.187)+ease((u-.657)/.267))-push*(1-ease((u-.225)/.424))
      f.reach+=(stride+landing-f.reach)*g.walk
      f.roll+=(pitch*pulse-f.roll)*g.walk
      f.lift+=(.035*w-f.lift)*g.walk
      // Braking can replace a jog with a walk in two frames. Ease the
      // airborne shoe into the shorter arc, leaving toe-off and landing free.
      if(g.settle&&contact<.469&&contact<g.contact&&u>0&&elapsed>0){
         const hold=Math.exp(-18*elapsed/g.hz)*pulse*(1-ease((u-.66)/.34))
         f.reach+=(oldReach-f.reach)*hold
         f.roll+=(oldRoll-f.roll)*hold
         f.lift+=(oldLift-f.lift)*hold*ease(u/.16)
      }
   }
}
// Axes are local to the actor root. A lock can also retain the heading
// on a curve. The cap limits leg crossover when a player reverses instantly.
export function footprint(f,localX,localZ,theta,rootX,rootZ,rootY,scaleX,scaleZ,lock,rollingStep=false,turn=0){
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
      const catchLift=(rollingStep||f.duration<.469)?.002:.018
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
      }else if(f.stance&&!rollingStep&&f.duration>.469&&u<.43&&hypot(f.wx-X,f.wz-Z)<.534){
         f.dx=f.wx-X;f.dz=f.wz-Z
         f.da=atan2(sin(f.wy-angle),cos(f.wy-angle))
      }
      const remain=1-ease(u/.404)
      if(f.dx!=null){
         X+=f.dx*remain;Z+=f.dz*remain;angle+=f.da*remain
      }
   }
   // On a sharp change of direction, keep the airborne shoe moving
   // from its last world position and plant at the actual end of that arc.
   if(turn&&lock&&f.locked&&(!f.stance||u)){
      X+=(f.wx-X)*turn;Z+=(f.wz-Z)*turn
      angle+=atan2(sin(f.wy-angle),cos(f.wy-angle))*turn
      if(!u){f.plantedX=X;f.plantedZ=Z;f.plantedY=angle}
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
function treadEdge(x,z,dx,dz,floorAt,centre){
   const high=max(floorAt(x+dx,z-dz),floorAt(x-dx,z+dz))
   return high-centre>.035&&high-centre<.236?high:centre
}
// A single missing sample on a pier edge should not drag a foot into the sea.
export function groundPatch(f,heel,toe,base,floorAt,halfWidth=0,stairs=false){
   f.height=f.grade=f.crossGrade=f.drop=0
   if(!floorAt)return
   const sx=sin(f.wy),sz=cos(f.wy)
   // With the heel down, the raised toe stops short of the flat
   // footprint. It must not lift the whole leg onto the next riser.
   const tip=stairs&&f.roll>0?heel+(toe-heel)*cos(f.roll):toe
   const hx=f.wx+sx*heel,hz=f.wz+sz*heel,tx=f.wx+sx*tip,tz=f.wz+sz*tip
   const h=floorAt(hx,hz),t=floorAt(tx,tz)
   const rear=(stairs?treadEdge(hx,hz,sz*halfWidth,sx*halfWidth,floorAt,h):h)-base
   const front=(stairs?treadEdge(tx,tz,sz*halfWidth,sx*halfWidth,floorAt,t):t)-base
   // Short treads can put two risers under one shoe. Only accept the
   // higher surface if there really is an intermediate step.
   const difference=Math.abs(front-rear)
   const intermediate=difference>=.236&&difference<.35&&
      Math.abs(floorAt((hx+tx)*.5,(hz+tz)*.5)-base-.5*(rear+front))<.036
   const connected=(difference<.236||intermediate)&&min(Math.abs(front),Math.abs(rear))<.236&&max(Math.abs(front),Math.abs(rear))<.35
   const okRear=Math.abs(rear)<.236||connected,okFront=Math.abs(front)<.236||connected
   if(okFront&&okRear&&front<rear-.07)f.drop=min(0,front)
   if(okRear&&okFront&&difference<.142){
      // A raised curb and a continuous incline can have identical end
      // point samples. Only pitch the sole if the middle also lines up.
      if(difference>.014){
         const mid=.5*(heel+toe)
         const h=floorAt(f.wx+sx*mid,f.wz+sz*mid)-base
         if(Math.abs(h-.5*(rear+front))>.008){
            f.height=max(front,rear);return
         }
      }
      f.grade=(rear-front)/(heel-toe)
      f.height=rear-f.grade*heel
      if(halfWidth){
         const mid=(heel+toe)*.5,x=f.wx+sx*mid,z=f.wz+sz*mid
         const right=floorAt(x+sz*halfWidth,z-sx*halfWidth)-base
         const left=floorAt(x-sz*halfWidth,z+sx*halfWidth)-base
         // A kerb under one edge cannot be treated as a banked road.
         if(Math.abs(right-left)<.8*halfWidth&&Math.abs(right+left-rear-front)<.012)
            f.crossGrade=(right-left)/(2*halfWidth)
      }
   }else if(okRear||okFront){
      f.height=max(okRear?rear:0,okFront?front:0)
      // The tread under the toe can exceed the query limit. Only use
      // the second tread if the heel confirms the first rise.
      if(stairs&&rear>.035&&front<=-.35){
         const middle=floorAt((hx+tx)*.5,(hz+tz)*.5)-base
         if(middle>=.236&&middle<.35&&Math.abs(rear-.5*middle)<.036)f.height=middle
      }
   }else if(rear>=.236&&rear<.35){
      // Leaving a landing, the heel can already reach the second riser
      // while the toe is above the collision query's vertical range.
      const behind=heel+.5*(heel-toe)
      const middle=floorAt(f.wx+sx*behind,f.wz+sz*behind)-base
      if(Math.abs(middle-.5*rear)<.036)f.height=rear
   }
   // Where the sole reaches the second tread, a third can lie beyond
   // the height query. Shorten the approach by the toe's horizontal
   // sweep, releasing the margin as the heel touches down.
   if(stairs&&f.height>=.236&&tip>toe&&f.flying){
      const margin=min(tip-toe,2*f.lift)
      f.x+=sin(f.yaw)*margin;f.z+=cos(f.yaw)*margin
   }
   if(halfWidth&&(f.flying||stairs&&f.roll<0)&&!f.grade&&okFront){
      // Start lifting before the toe reaches the vertical face of a riser.
      const ahead=floorAt(f.wx+sx*(toe-.16),f.wz+sz*(toe-.16))-base
      const rise=ahead-f.height
      if(rise>.035&&rise<.236&&ahead<.35){
         // Against a close riser, lift the shoe before rolling onto
         // the toe. Keep the contact in place while the heel rises.
         if(stairs&&f.roll<0){
            const near=floorAt(f.wx+sx*(toe-.065),f.wz+sz*(toe-.065))-base-f.height
            if(near>.035&&near<.236){
               f.roll*=ease(f.flying/.23)
               // As the shoe leaves the tread, tuck the rounded toe
               // until its upper edge clears the vertical face.
               const tuck=-.109*sin(f.roll)*(1-ease((f.flying-.09)/.09))
               f.x+=sin(f.yaw)*tuck;f.z+=cos(f.yaw)*tuck
            }
         }
         // The next riser can enter the probe as the heel is already
         // landing. Taper the extra clearance through the final approach.
         if(f.flying)f.height+=rise*.72*ease((1-f.flying)/(stairs?.4:.16))*(stairs?ease(f.flying/.155):1)
      }
   }
}
// In this rig the toe points towards -Z. Resolve ankle height and depth
// from a fixed pivot in the ground plane, even during the heel roll.
export function rollSole(f,sole,heel,toe){
   const pivot=f.roll<0?toe:heel
   const angle=f.angle=f.roll-Math.atan(f.grade)
   const ss=sin(angle),cc=cos(angle)
   const bank=f.bank=f.crossGrade?Math.atan(f.crossGrade/Math.sqrt(1+f.grade*f.grade)):0
   const height=bank?sole*cos(bank):sole,side=bank?sole*sin(bank):0
   const travel=height*ss+pivot*(1-cc)
   f.y=f.height+f.lift+height*cc+pivot*(f.grade+ss)
   const s=sin(f.yaw),c=cos(f.yaw)
   f.x+=s*travel-c*side;f.z+=c*travel+s*side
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
