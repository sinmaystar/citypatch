// Both sports share the explorer's eighteen skin pivots. Lengths, palm
// centres and foot contacts are expressed in metres, in the player's frame:
// right = +X, up = +Y, facing the net = -Z. The world transform is external.
import * as T from 'three'
import {joint,sides} from './actors-model.js'
import {flightMaterial} from './rig-surfaces.js'
import {cityWalker} from './rig-walkwear.js'
import {competitionKit} from './rig-court-kit.js'
const {sin,cos,min,max,hypot,abs,PI,sqrt}=Math
const {clamp,smoothstep:S,damp}=T.MathUtils
const V=()=>new T.Vector3(),Q=()=>new T.Quaternion()
const normal=V(),up=V(),frame=V(),mat=new T.Matrix4(),down=new T.Vector3(0,-1,0)
const target=V(),goal=V(),axis=V(),knee=V(),pole=V(),forearm=V(),from=V(),to=V()
const invBody=Q(),invHips=Q(),boneQ=Q(),wristQ=Q(),desired=Q()
const shoeAngles=new T.Euler()
function perpendicular(p,d){
  p.addScaledVector(d,-p.dot(d))
  if(p.lengthSq()<1e-6){
     p.set(0,0,1).addScaledVector(d,-d.z)
     if(p.lengthSq()<1e-6)p.set(1,0,0)
  }
  return p.normalize()
}
// A palm faces inwards, its fingers down, in the rest pose. Use a pair
// of pointing vectors to specify a wrist turn without a gimbal singularity.
export function sportPalm(side,direction,fingers,out=Q()){
  normal.copy(direction).normalize().multiplyScalar(-side)
  if(normal.lengthSq()<.001)normal.x=1
  perpendicular(up.copy(fingers).negate(),normal)
  frame.crossVectors(normal,up)
  return out.setFromRotationMatrix(mat.makeBasis(normal,up,frame))
}
function armFrame(out,direction,hinge){
  up.copy(direction).negate().normalize()
  perpendicular(normal.copy(hinge),up)
  frame.crossVectors(normal,up)
  out.setFromRotationMatrix(mat.makeBasis(normal,up,frame))
}
const oldPlane=V(),transport=Q()
function elbowTarget(arm,palm,rotation,clavicle,dt){
  const {shoulder,side:s,elbow,hand,radius}=arm
  shoulder.position.set(s*.206,.511,0)
  if(clavicle)shoulder.position.add(clavicle)
  // A wrist turning over a ball revolves about the carpus, 83 mm
  // proximal to the palm centre. Aim at that joint before solving the arm.
  if(rotation){
    desired.multiplyQuaternions(invBody,rotation).normalize()
    goal.set(0,.083,0).applyQuaternion(desired).add(palm)
  }else goal.copy(palm)
  let d=axis.subVectors(goal,shoulder.position).length()
  axis.normalize()
  const lower=rotation?.236:.319
  const overhead=S(axis.y,.078,.859)
  const reach=clamp(d-lower-.303+overhead*.042,0,.073)
  shoulder.position.addScaledVector(axis,reach)
  if(!clavicle)shoulder.position.y+=overhead*.018
  arm.collar.position.set(s*.206,.511,0).lerp(shoulder.position,.576)
  d=axis.subVectors(goal,shoulder.position).length()
  if(d<.001)axis.set(0,-1,0)
  else axis.normalize()
  if(dt>0&&arm.limiter&&arm.reach>0){
      const phase=arm.limiter
      const limit=1-phase
      const maxReach=dt*5.03+.731*limit
      d=clamp(d,arm.reach-maxReach,arm.reach+maxReach)
      const angle=arm.direction.angleTo(axis)
      if(angle>.0001){
         const angularStep=min(1,(13.183*dt+PI*limit)/angle)
         transport.setFromUnitVectors(arm.direction,axis)
         boneQ.identity().slerp(transport,angularStep)
         axis.copy(arm.direction).applyQuaternion(boneQ)
      }
  }
  arm.reach=d
  const stretch=clamp(d/(lower+.3078),1,1.144)
  shoulder.scale.y=elbow.scale.y=stretch
  if(arm.unstretch)arm.unstretch.scale.y=1/stretch
  const A=.308*stretch,B=lower*stretch
  d=clamp(d,.144,A+B-.000051)
  // Raise the elbow on the backswing without following the pronation
  // of the hand. The humerus and radius keep distinct axial rotations.
  pole.set(s*(.327+.114*overhead),-.947+.369*overhead,.522+.638*overhead)
  if(arm.pole)pole.copy(arm.pole).applyQuaternion(invBody)
  perpendicular(pole,axis)
  if(arm.hint.lengthSq()>.1&&dt>0){
     // Carry the previous elbow plane along the shortest arc of the
     // changing reach vector. Interpolating the poles directly collapses
     // to zero when opposing an overhead or a late cross-court return.
     transport.setFromUnitVectors(arm.direction,axis)
     oldPlane.copy(arm.hint).applyQuaternion(transport)
     const angle=Math.atan2(to.crossVectors(oldPlane,pole).dot(axis),oldPlane.dot(pole))
     const rotate=clamp(angle*(1-Math.exp(-dt*17.9)),-dt*8.7,dt*8.7)
     pole.copy(oldPlane).applyAxisAngle(axis,rotate)
     perpendicular(pole,axis)
  }
  arm.hint.copy(pole)
  arm.direction.copy(axis)
  const adjacent=(A*A-B*B+d*d)/(2*d)
  knee.copy(axis).multiplyScalar(adjacent).addScaledVector(pole,sqrt(max(0,A*A-adjacent*adjacent)))
  elbow.position.copy(shoulder.position).add(knee)
  forearm.copy(axis).multiplyScalar(d).sub(knee)
  const tangent=from.crossVectors(pole,axis).normalize()
  armFrame(shoulder.quaternion,knee,tangent)
  armFrame(elbow.quaternion,forearm,tangent)
  if(!rotation){
    elbow.rotateY(-s*.215)
    hand.position.set(0,-.319,0);hand.scale.setScalar(1)
    hand.quaternion.identity()
    radius.rotation.y=s*.16
    return
  }
  wristQ.copy(elbow.quaternion).invert().multiply(desired)
  let twist=2*Math.atan2(wristQ.y,wristQ.w)
  twist=Math.atan2(sin(twist),cos(twist))
  if(arm.twist!==undefined&&dt>0){
     const a=arm.twist
     twist=a+clamp(twist-a,-17.3*dt,17.3*dt)
  }
  arm.twist=twist=clamp(twist,-2.483,2.483)
  elbow.rotateY(.777*twist)
  radius.rotation.y=-.777*twist
  hand.quaternion.copy(elbow.quaternion).invert().multiply(desired)
  arm.end.copy(elbow.position).add(forearm)
  hand.position.subVectors(arm.end,elbow.position).add(to.set(0,-.083,0).applyQuaternion(desired))
  hand.position.applyQuaternion(wristQ.copy(elbow.quaternion).invert())
  if(!arm.unstretch){hand.position.y/=stretch;hand.scale.y=1/stretch}
}
function soleHeight(angle){
  const k=cos(angle),s=sin(angle)
  return max(.114*k+.063*s,.118*k+.041*s,.119*k-.166*s,.107*k-.201*s,.088*k-.219*s)
}
function bendLeg(leg){
  const {thigh,shin,boot,foot,side:s}=leg
  const d=axis.copy(foot).sub(thigh.position).length()
  axis.normalize()
  pole.set(s*(.146+.486*leg.splay),0,-1)
  perpendicular(pole,axis)
  const a=(.398*.398-.406*.406+d*d)/(2*d)
  knee.copy(axis).multiplyScalar(a).addScaledVector(pole,sqrt(max(0,.398*.398-a*a)))
  thigh.quaternion.setFromUnitVectors(down,to.copy(knee).normalize())
  boneQ.setFromUnitVectors(down,to.copy(axis).multiplyScalar(d).sub(knee).normalize())
  shin.quaternion.copy(thigh.quaternion).invert().multiply(boneQ)
  wristQ.setFromEuler(shoeAngles.set(leg.pitch,leg.yaw,0,'YXZ'))
  boot.quaternion.copy(boneQ).invert().multiply(invHips).multiply(wristQ)
}
function footwork(leg,phase,vx,vz,stride,run,crouch,jump,leap,forward,lunge,left,dt){
  const {foot,side:s}=leg
  const dir=hypot(vx,vz),ux=dir>.01?vx/dir:0,uz=dir>.01?vz/dir:0
  const a=(phase+(s>0?0:.5))%1,contact=.41-.073*run
  const u=clamp((a-contact)/(1-contact),0,1)
  const span=min(.307,dir*stride*contact*.5),roll=min(1,a/contact)
  const recovery=sin(PI*u),path=u===0?1-2*roll:-cos(PI*u)-.072*sin(2*PI*u)
  const width=.201+.067*crouch-.074*abs(uz)*run
  const drive=(left?-s:s)
  let x=s*width+clamp(span*ux*path,-.17,.17)
  let z=span*uz*path+s*.072*(1-run)
  const reach=.195+.281*abs(forward)
  x+=(s*.05+forward*.09)*lunge
  z-=drive*(reach*lunge+.19*leap)
  const nx=x,nz=z
  if(u===0&&leg.set&&dir>.061&&dt>0&&leg.r<=a&&leg.r<contact&&jump<.006){
     const wx=foot.x-vx*dt,wz=foot.z-vz*dt
     x=clamp(wx,max(x-.124,s<0?-.447:.052),min(x+.124,s<0?-.052:.447))
     z=clamp(wz,max(z-.137,-.46),min(z+.137,.46))
  }
  if(u>0&&leg.set){
     const w=1-S(u,0,.503)
     x+=leg.dx*w;z+=leg.dz*w
  }
  if(leg.set&&dt>0){
     const dx=x-foot.x+vx*dt,dz=z-foot.z+vz*dt
     const d=hypot(dx,dz)
     if(d>dt*8.09){
         const mix=1-dt*8.09/d
         x-=mix*dx;z-=mix*dz
     }
  }
  if(!u||!leg.set){leg.dx=x-nx;leg.dz=z-nz}
  leg.r=a;leg.set=dir>.061
  const lift=(.053+.112*run)*recovery*run
  leg.pitch=(-.347+.077*uz)*sin(PI*1.248*u)*run-.339*leap-(drive<0?.194:0)*lunge
  leg.yaw=-s*(.133+.08*crouch+.111*run)-ux*.291*run-.237*s*lunge
  leg.splay=crouch+.36*lunge
  const heel=soleHeight(leg.pitch)
  foot.set(x,heel+lift+jump*(drive<0?1.05:.917)+.125*leap*(drive<0?1:.079),z)
}
// The estate floodlights are drawn in a street pass. Add their broad
// illumination to the two material families without enabling another
// global shadow-casting light, especially on narrow mobile viewports.
function courtLight(material){
   const night={value:0}
   const old=material.onBeforeCompile,cache=material.customProgramCacheKey()
   material.customProgramCacheKey=()=>cache+' • court light'
   material.onBeforeCompile=function(shader,renderer){
      old.call(this,shader,renderer)
      shader.uniforms.courtNight=night
      shader.fragmentShader='uniform float courtNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         // Two wide lamps on the side lines and the reflected court.
         vec3 topLeft=normalize(mat3(viewMatrix)*vec3(-.48,.86,-.46));
         vec3 topRight=normalize(mat3(viewMatrix)*vec3(.38,.78,.59));
         float fill=.115+.261*max(0.,dot(normal,topLeft))+.327*max(0.,dot(normal,topRight));
         outgoingLight+=diffuseColor.rgb*vec3(.902,.995,1.09)*fill*courtNight;
         #include <opaque_fragment>
      `)
   }
   return night
}
export function courtPlayer({sport='badminton',away=false}={}){
 const root=new T.Group(),pelvis=joint(root,0,.864,0),hips=joint(pelvis),body=joint(pelvis),head=joint(body,0,.78,0)
 root.name='Club • '+sport+(away?' • visitor':' • player')
 const kit=competitionKit(sport,away)
 const arms=sides.map(side=>({side,shoulder:joint(body,side*.206,.511),elbow:joint(body),hint:V(),direction:V(),end:V()}))
 const legs=sides.map(side=>{
    const thigh=joint(hips,side*.098,0),shin=joint(thigh,0,-.398),boot=joint(shin,0,-.406)
    return {side,thigh,shin,boot,foot:V(),goal:V(),set:false}
 })
 const skin=cityWalker(root,flightMaterial(),body,hips,head,arms,legs,kit)
 const bodyLight=courtLight(skin.shell.material),headLight=courtLight(skin.features.material)
 kit.style(skin.features)
 arms.forEach((a,i)=>{
   a.hand=skin.wrist[i];a.radius=skin.radius[i]
   // Undo any IK extension in the ulna's axes *before* rotating the
   // wrist. Applying the inverse stretch in palm space sheared fingers
   // during a jump shot and the ball appeared to squish the thumb.
   if(kit.shot){
      a.unstretch=joint(a.elbow)
      a.unstretch.add(a.hand)
   }
 })
 let cycle=.041,run=0
 function pose(o={}){
    bodyLight.value=headLight.value=clamp(o.night||0,0,1)
    const {dt=0,t=0,moveX=0,moveZ=0,speed=hypot(moveX,moveZ),pitch=-.089,roll=0,
       turn=0,crouch=.189,jump=0,lookX=0,lookY=0,lunge=0,forward=1}=o
    const pulse=clamp(speed/3.78,0,1),period=o.stride||.534-.128*pulse
    run=dt>0?damp(run,pulse,22,dt):pulse
    cycle=o.phase??(cycle+dt*(.221+.779*S(run,.012,.517))/period)%1
    const leap=S(jump,0,.242)*(kit.shot?.204:1)
    const bounce=-.019*sin(4*PI*cycle-.876)*run+.005*sin(t*3.38)
    const x=clamp(-.014*moveX,-.046,.046)+.036*run*sin(2*PI*cycle)
    const h=.886+bounce-.243*crouch-.012*run+jump
    const z=clamp(-.012*moveZ,-.037,.037)+.032*crouch
    pelvis.position.set(x,h,z)
    body.rotation.set(pitch,turn,roll,'YXZ')
    hips.rotation.set(.038*crouch,.419*turn+.075*run*sin(cycle*PI*2),-.075*run*cos(cycle*PI*2),'YXZ')
    head.rotation.set(lookX-.837*pitch,lookY-.693*turn,-.669*roll,'YXZ')
    invHips.copy(hips.quaternion).invert()
    invBody.copy(body.quaternion).invert()
    for(const leg of legs){
       const f=o[leg.side<0?'leftFoot':'rightFoot']
       footwork(leg,cycle,moveX,moveZ,period,run,crouch,jump,leap,forward,lunge,o.leadLeft,dt)
       // The shooting knee drives up on a one-foot lay-up. The opposite
       // shoe rolls through its toe and trails the hip until the player
       // gathers both feet for landing. Preserve the unmodified stride
       // and the common leg solver for other shots and racket sports.
       if(kit.shot&&o.plant){
          const planted=abs(o.plant),drive=abs(o.drive)
          const front=leg.side*o.plant>0
          const pitch=front?-.07-.776*drive:-.056-.826*drive
          const depth=front?.135-.456*drive:-.118+.387*drive
          const lift=drive*(front?.231:.021)
          leg.pitch+=(pitch-leg.pitch)*planted
          leg.yaw+=(-leg.side*.129-leg.yaw)*planted
          leg.splay*=1-.89*planted
          leg.foot.lerp(to.set(leg.side*(front?.14:.116),soleHeight(pitch)+jump+lift,depth),planted)
       }
       if(f)leg.foot.copy(f)
       from.copy(leg.thigh.position).applyQuaternion(hips.quaternion)
       const dx=leg.foot.x-x-from.x,dz=leg.foot.z-z-from.z
       const maxHip=leg.foot.y-from.y+sqrt(max(.079,.8039**2-dx*dx-dz*dz))
       pelvis.position.y=min(pelvis.position.y,maxHip)
    }
    for(const leg of legs){
       leg.goal.copy(leg.foot)
       leg.foot.sub(pelvis.position).applyQuaternion(invHips)
       bendLeg(leg)
       leg.foot.copy(leg.goal)
    }
    for(const arm of arms){
       const side=arm.side<0?'left':'right'
       const f=o[side]
       if(f)target.copy(f)
       else target.set(arm.side*.273,h+.262,-.433)
       target.sub(pelvis.position).applyQuaternion(invBody)
       arm.pole=o[side+'Pole']
       arm.limiter=arm.side<0&&o.limiter!=null?(o.leftLimiter??1):o.limiter
       elbowTarget(arm,target,o[side+'Q'],o[side+'Clavicle'],dt)
    }
    skin.face(t+(away?2.24:0),clamp(run*.71+crouch*.194+(o.effort||0),0,1),lookY,0)
 }
 pose()
 return {root,pelvis,hips,body,head,arms,legs,pose,mesh:skin.shell}
}
