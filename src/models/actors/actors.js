import {poseBuffer} from './pose-buffer.js'
import {renderBranch} from '../transform-link.js'
import {cityWalker,swingArm,walkingSole} from './rig-walkwear.js'
import {stepTurn,turnFoot,gait,gaitFoot,footprint,groundPatch,rollSole,standOnStep,stairGait} from './rig-gait.js'
import {flightMaterial} from './rig-surfaces.js'
import * as T from 'three'
import { piece, joint, distant, paint, glow, p, v, sides, pi, lowest } from './actors-model.js'

const { sin, cos, abs, min, max } = Math
const clamp = T.MathUtils.clamp
const smooth = T.MathUtils.smoothstep
const UP = v(0,-1,0)
function makeLeg(rig,mat,side,appearance){
  const thigh=joint(rig,side*(appearance?.hipOffset??.098),0,0), shin=joint(thigh,0,-.398,0), boot=joint(shin,0,-.406,0)
  const soleMesh=appearance?.leg({thigh,shin,boot,side},mat)
  const soleGeometry=soleMesh?.geometry
  if(soleGeometry&&!soleGeometry.boundingBox)soleGeometry.computeBoundingBox()
  return {thigh,shin,boot,side,soleMesh,target:v(),sole:soleGeometry?-soleGeometry.boundingBox.min.y:.1195}
}
function makeArm(body,mat,side,appearance){
  const shoulder=joint(body,side*(appearance?.shoulderOffset??.206),.511,0)
  const elbow=joint(body)
  appearance?.arm({shoulder,elbow,side},mat)
  return {shoulder,elbow,side}
}

// Orient both arm bones around the desired grip, with the elbow bending
// down and outward. The arm can extend slightly through a long reach.
const axis=v(), bend=v(), origin=v()
function reach({shoulder,elbow,side},hand,up=null,bias=0,flare=0,pad=0,tuck=0) {
  origin.copy(shoulder.position)
  axis.subVectors(hand,origin)
  const d=axis.length()
  axis.normalize()
  bend.set(side*(.48+.66*flare-tuck),-1+.995*flare,.24-.305*flare)
  if(up)bend.addScaledVector(up,bias)
  bend.addScaledVector(axis,-bend.dot(axis)).normalize()
  // Contact can sit beyond the grip. Include its offset in the triangle.
  const forearm=.319+pad
  const length=clamp(d,.094+pad,.749+pad)
  const upper=max(.308,(length-pad)*.493)
  const lower=max(forearm,(length-pad)*.512+pad)
  const mid=(upper*upper-lower*lower+length*length)/(2*length)
  elbow.position.copy(origin).addScaledVector(axis,mid).addScaledVector(bend,Math.sqrt(max(0,upper*upper-mid*mid)))
  shoulder.scale.y=upper/.308
  shoulder.quaternion.setFromUnitVectors(UP,bend.subVectors(elbow.position,origin).normalize())
  elbow.scale.y=lower/forearm
  elbow.quaternion.setFromUnitVectors(UP,bend.copy(origin).addScaledVector(axis,length).sub(elbow.position).normalize())
}

// During stance the sole tracks backwards at the local ground velocity.
// During swing the knee folds and the heel lifts before the foot passes
// underneath the pilot. This also works for strafe and reverse motion.
const foottip=v(), kneePos=v(), ankleQ=new T.Quaternion(), kneeQ=new T.Quaternion()
const footDir=new T.Euler()
function footTargets(legs,gaitState,root,pelvis,hips,heading,phase,dx,dz,brace,floorAt,tread,dt) {
  const {sneak,pulse}=gaitState
  const h=hips.rotation.y,cs=cos(h),sn=sin(h)
  const c=cos(heading),s=sin(heading)
  const forward=dx*s*(-1)-dz*c
  if(forward<0){
    const shorter=1+.166*forward
    gaitState.span*=shorter;gaitState.contact*=shorter
  }
  const heel=.071768,toe=-.22184
  const angle=root.rotation.y,C=cos(angle),S=sin(angle)
  let reach=1.32,lower=0
  for(const leg of legs){
     const {side,thigh,target}=leg
     const oldRoll=leg.roll,turnHold=leg.locked||leg.closing?gaitState.pivot:0
     gaitFoot(leg,gaitState,phase,clamp(forward*1.21,-.32,1))
     const across=(.125+.074*brace+.047*sneak-.042*pulse)*side
     const behind=-side*(.185*brace+.137*sneak*(1-.77*pulse))-.021*sneak
     let x=across*c+behind*s+dx*leg.reach
     let z=behind*c-across*s+dz*leg.reach
     let yaw=heading-side*(.068+.156*sneak-.044*pulse)
     // A planted shoe can end up behind the new line of travel after
     // a pivot. Transfer its load before the leg reaches full extension.
     if(!gaitState.settle)leg.closing=0
     if(gaitState.settle&&!gaitState.turn&&dt>0&&(leg.closing||leg.locked)){
        const X=leg.wx-root.position.x,Z=leg.wz-root.position.z
        const ox=X*C-Z*S,oz=X*S+Z*C
        if(!leg.closing&&leg.lastLift<=.002&&leg.flying<.25){
           const displaced=gaitState.run<.5&&leg.previous<.46&&oz>.19&&Math.hypot(ox-x,oz-z)>.14
           // During braking a toe can still be pinned after its swing starts.
           // Transfer it from the real contact before the lift clears 2 mm.
           const trailing=oz>.344&&(pulse<.72||pulse<1&&leg.flying>0)
           if((trailing||displaced)&&Math.hypot(X,Z)<.76)leg.closing=.226
        }
        if(leg.closing){
           const prior=leg.closing
           leg.closing=max(0,prior-dt)
           // Advance from the last world contact, even if a turn
           // redirects the step before the shoe has come down.
           const carry=smooth(leg.closing,0,.226)/smooth(prior,0,.226)
           x+=(ox-x)*carry
           z+=(oz-z)*carry
           const turn=leg.wy-angle-yaw
           yaw+=Math.atan2(sin(turn),cos(turn))*carry
           const u=1-leg.closing/.226
           // Keep the loaded shoe close to the ground while its
           // partner is still recovering on the opposite half-cycle.
           const height=.008+.037*smooth(leg.previous,.5,.65)
           leg.lift=max(leg.lift,height*sin(pi*u));leg.flying=u
           leg.dx=null
        }
     }
     if(turnHold)leg.roll+=(oldRoll-leg.roll)*turnHold
     if(gaitState.turn)turnFoot(leg,root,gaitState)
     else footprint(leg,x,z,yaw,root.position.x,root.position.z,root.rotation.y,1,1,!!floorAt&&!leg.closing,gaitState.walk>.5,gaitState.pivot)
     if(leg.departure){
        // The leading shoe did not go through the preceding backswing.
        // Ease it out of the real resting footprint. The heel can lift
        // before the weight-bearing toe starts moving forwards.
        leg.departure=max(0,leg.departure-dt)
        if(leg.flying>0&&leg.departure){
           const blend=1-smooth(leg.departure,0,.158)
           const dx=leg.startX-root.position.x,dz=leg.startZ-root.position.z
           const ox=dx*C-dz*S,oz=dx*S+dz*C
           leg.x=ox+(leg.x-ox)*blend
           leg.z=oz+(leg.z-oz)*blend
           leg.wx=leg.startX+(leg.wx-leg.startX)*blend
           leg.wz=leg.startZ+(leg.wz-leg.startZ)*blend
           leg.wy+=Math.atan2(sin(leg.startYaw-leg.wy),cos(leg.startYaw-leg.wy))*(1-blend)
           leg.yaw=leg.wy-angle
           leg.roll*=blend;leg.lift*=Math.sqrt(blend)
        }
     }
     if(tread||leg.boardTime)standOnStep(leg,gaitState,root,tread,dt,heel,toe)
     groundPatch(leg,heel,toe,root.position.y,floorAt,tread?0:.055,gaitState.riser||abs(gaitState.steps)>.01)
     if(!leg.grade&&leg.flying){
        lower=min(lower,leg.height,leg.drop)
        if(leg.swingFloor!=null&&leg.height+root.position.y<leg.swingFloor&&dt>0)
           leg.height+=max(0,leg.swingFloor-root.position.y-leg.height-2.4*dt)*(1-smooth(leg.flying,.59,.87))
     }
     leg.swingFloor=floorAt&&leg.flying?root.position.y+leg.height:null
     rollSole(leg,leg.sole,heel,toe)
     const a=leg.x-pelvis.position.x,b=leg.z-pelvis.position.z
     target.set(a*cs-b*sn-thigh.position.x,leg.y,a*sn+b*cs)
     const span2=target.x*target.x+target.z*target.z
     const free=leg.closing?0:(.15-.128*gaitState.walk)*smooth(min(leg.flying,1-leg.flying),0,.132)
     reach=min(reach,target.y+free+Math.sqrt(max(.04,.803**2-span2)))
  }
  if(gaitState.lastY!=null&&dt>0){
     const rise=root.position.y-gaitState.floorY
     // Start lowering onto the next tread when its edge passes under
     // the swinging shoe. The collision root can change levels in one tick.
     const step=floorAt&&!tread&&abs(rise)<.236&&gaitState.fast<.5
     const prior=gaitState.lastY-(step?rise:0)
     const rate=1.43+1.32*gaitState.run*abs(gaitState.steps)
     const dy=min(.18,(rate+5.9*abs(sneak-gaitState.lastCrouch)/max(.18,dt))*dt)
     const descent=min(0,gaitState.steps)*pulse
     const target=pelvis.position.y+(step?.65*lower+.103*descent:0)
     // A fast climb must never leave the hips a whole tread behind.
     const eased=clamp(target,prior-dy,prior+dy)
     pelvis.position.y=step?clamp(eased,pelvis.position.y-.18,pelvis.position.y+.18):eased
  }
  // Ease into the kinematic ceiling. A hard min kicks the hip upwards at
  // the first frame with a straight leg, especially on a downhill stride.
  const h0=pelvis.position.y
  const width=.034-.013*gaitState.walk
  const k=max(0,width-abs(reach-h0))
  pelvis.position.y=min(h0,reach)-k*k/(4*width)
}
function placeFoot({thigh,shin,boot,side},x,targetY,z,ankleAngle,yaw,chamber=0,splay=.093,cross=0,bank=0) {
  const y=max(targetY,-Math.sqrt(max(.001,.8038**2-x*x-z*z)))
  foottip.set(x,y,z)
  const dist=foottip.length()
  axis.copy(foottip).normalize()
  bend.set(side*(splay+.17*chamber),-axis.z*chamber,-1+(1+axis.y)*chamber)
  bend.addScaledVector(axis,-bend.dot(axis)).normalize()
  if(cross>0){
    const lateral=origin.set(side,1.286,.097)
    lateral.addScaledVector(axis,-lateral.dot(axis)).normalize()
    bend.lerp(lateral,cross).normalize()
  }
  const adj=(.398**2-.406**2+dist*dist)/(2*dist)
  kneePos.copy(axis).multiplyScalar(adj).addScaledVector(bend,Math.sqrt(max(0,.398**2-adj*adj)))
  thigh.quaternion.setFromUnitVectors(UP,axis.copy(kneePos).normalize())
  kneeQ.setFromUnitVectors(UP,axis.subVectors(foottip,kneePos).normalize())
  shin.quaternion.copy(thigh.quaternion).invert().multiply(kneeQ)
  ankleQ.setFromEuler(footDir.set(ankleAngle,yaw??-side*.065,bank,yaw==null?'XYZ':'YXZ'))
  boot.quaternion.copy(kneeQ).invert().multiply(ankleQ)
}

// Settle the rig on its actual contact patch throughout a shoulder roll.
// Resolve support in the pilot's parent frame. With only one player doing
// this on 32 ticks, sampling the meshes avoids a per-pose bounding-box proxy.
function rollContact(pelvis,floorAt,shell){
 pelvis.updateWorldMatrix(true,true)
 const e=pelvis.parent.matrixWorld.elements
 const base=e[13],scale=Math.hypot(e[4],e[5],e[6])
 const X=e[12],Z=e[14]
 let dx=0,dz=0
 if(floorAt&&Math.abs(floorAt(X,Z)-base)<.08){
   dx=floorAt(X+.5,Z)-floorAt(X-.5,Z)
   dz=floorAt(X,Z+.5)-floorAt(X,Z-.5)
   if(Math.hypot(dx,dz)>.67)dx=dz=0
 }
 let low=Infinity
 function check(m){
  if(!m.geometry||!m.name)return
  const a=m.geometry.attributes.position.array,b=m.matrixWorld.elements
  const project=j=>b[j+1]-dx*b[j]-dz*b[j+2]
  const x=project(0),y=project(4),z=project(8),h=project(12)-base+dx*X+dz*Z
  let foot=Infinity
  for(let i=0;i<a.length;i+=3){
   if(m.isSkinnedMesh)m.getVertexPosition(i/3,foottip)
   else foottip.fromArray(a,i)
   const q=x*foottip.x+y*foottip.y+z*foottip.z
   if(q<foot){foot=q;contact.copy(foottip)}
  }
  let gap=foot+h
  if(floorAt&&gap<low+.13){
   const coord=j=>b[j]*contact.x+b[j+4]*contact.y+b[j+8]*contact.z+b[j+12]
   const actual=coord(1)-floorAt(coord(0),coord(2))
   if(Math.abs(actual-gap)<.13)gap=actual
  }
  low=min(low,gap)
 }
 const contact=new T.Vector3()
 pelvis.traverseVisible(check)
 if(shell.visible){
    shell.updateWorldMatrix(true,false)
    shell.skeleton.update()
    check(shell)
 }
 if(Number.isFinite(low))pelvis.position.y+=(.005-low)/scale
}

const pivotQ=new T.Quaternion()

// Use one stable screen-space fade for camera overlaps and close views.
function screenTransition(shader){
      shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>', `
        #include <alphatest_fragment>
        if(opacity<.999){
          vec2 cell=mod(floor(gl_FragCoord.xy),4.);
          vec2 lo=mod(cell,2.),hi=floor(cell*.5);
          float threshold=4.*(mod(lo.x+lo.y,2.)*2.+lo.y)
                            + mod(hi.x+hi.y,2.)*2.+hi.y;
          if(16.*opacity<threshold+.5)discard;
        }`)
}
export function makeActor(appearance){
  const hero=!appearance
  const mat=hero?flightMaterial():paint()
  const root=new T.Group()
  if(!hero){
    // A nearby actor between the camera and the avatar can fade by pixel.
    // A fixed mask (not a per-frame random hash) avoids speckle shimmer.
    // Its shadow and the depth order of non-faded pixels stay intact.
    root.userData.screenCover=mat
    mat.userData.pilotFinish=true
    mat.onBeforeCompile=shader=>{
      appearance.finish?.(shader)
      screenTransition(shader)
    }
  }else{
    const finish=mat.onBeforeCompile
    root.userData.eyeCover=mat
    mat.onBeforeCompile=shader=>{
      finish(shader)
      screenTransition(shader)
    }
  }
  root.name=appearance?.name??'hero'
  if(appearance?.scale)root.scale.fromArray(appearance.scale)
  const scale=root.scale.z
  const rig=joint(root), pelvis=joint(rig,0,.923), body=joint(pelvis), head=joint(body,0,appearance?.headHeight??.78,0)
  appearance?.body(body,head,mat)
  const hips=joint(pelvis)
  const legs=sides.map(s=>makeLeg(hips,mat,s,appearance))
  const arms=sides.map(s=>makeArm(body,mat,s,appearance))
  const tool=joint(body), tip=joint(tool)
  if(hero){root.userData.headJoint=head;root.userData.paddles=[arms[0].elbow,arms[1].elbow,legs[0].boot,legs[1].boot]}
  let heldObject,releaseHeld,previousLayer
  function hold(object){
    if(heldObject===object)return
    releaseHeld?.()
    heldObject=object
    releaseHeld=object?renderBranch(tool,object):undefined
  }
  if(hero)root.userData.hold=hold
  const layers=new Set(),attachments=new Set()
  const sockets={root,head,back:body,torso:body,'tool-frame':tool,'tool-tip':tip}
  for(const [i,edge] of ['left','right'].entries()){
    const {thigh,shin,boot}=legs[i],{shoulder,elbow}=arms[i]
    Object.assign(sockets,{
      [edge+'-thigh']:thigh,[edge+'-shin']:shin,[edge+'-foot']:boot,
      [edge+'-shoulder']:shoulder,[edge+'-forearm']:elbow
    })
  }
  const landmarks={...sockets,'left-forearm':arms[0].elbow,
    'right-forearm':arms[1].elbow,'left-foot':legs[0].boot,'right-foot':legs[1].boot}
  const {bind:jointChannels,edit}=poseBuffer()
  const armChannels=Object.freeze(arms.map(({side,shoulder,elbow})=>Object.freeze({
    side,shoulder:jointChannels(shoulder),elbow:jointChannels(elbow)
  })))
  const bodyPose=jointChannels(body),headPose=jointChannels(head),toolPose=jointChannels(tool)
  const pelvisPose=jointChannels(pelvis),toolFrame=new T.Matrix4()
  const skeleton=Object.freeze({pelvis:pelvisPose,body:bodyPose,head:headPose,hips:jointChannels(hips),
    arms:armChannels,legs:Object.freeze(legs.map(({side,thigh,shin,boot})=>Object.freeze({
      side,thigh:jointChannels(thigh),shin:jointChannels(shin),boot:jointChannels(boot)
    })))})
  const tipPose=jointChannels(tip)
  const armPairs=armChannels.map(({shoulder,elbow})=>[shoulder,elbow])
  const shoulders=armChannels.map(({shoulder})=>shoulder)
  const torso=[pelvisPose,bodyPose,headPose]
  const upperBody=[...torso,...shoulders]
  const ready=[...armPairs.flat(),toolPose]
  const joints=[...torso,skeleton.hips,...armPairs.flat(),...skeleton.legs.flatMap(({thigh,shin,boot})=>[thigh,shin,boot])]
  const toTorso=(point,result)=>body.worldToLocal(result.copy(point))
  root.userData.anchor=(name,offset)=>Object.hasOwn(landmarks,name)?landmarks[name]?.localToWorld(offset):undefined
  const walker=hero?cityWalker(root,mat,body,hips,head,arms,legs):null
  const wardrobe=new Map()
  let worn
  function wear(token){
    const outfit=wardrobe.get(token)
    if(worn===outfit)return
    outfit?.show(true)
    worn?.show(false)
    worn=outfit
    walker.shell.visible=!worn
    walker.features.visible=!worn?.parts.head
  }
  root.userData.outfit=build=>{
    if(!hero||typeof build!=='function')throw TypeError('An avatar outfit requires a mesh factory')
    const token=Symbol('avatar outfit')
    const outfit={
      show(visible){
        if(!this.parts){
          this.parts=Object.fromEntries(Object.entries(build()).map(([slot,part])=>{
            if(!Object.hasOwn(sockets,slot)||!part?.isMesh||part.parent)
              throw TypeError('Outfit needs a detached mesh for avatar joint '+slot)
            const mesh=new T.Mesh(part.geometry,mat)
            const {name,castShadow,receiveShadow}=part
            Object.assign(mesh,{name,castShadow,receiveShadow})
            mesh.position.copy(part.position)
            mesh.quaternion.copy(part.quaternion)
            mesh.scale.copy(part.scale)
            return [slot,mesh]
          }))
          this.release=Object.entries(this.parts).map(([slot,mesh])=>renderBranch(sockets[slot],mesh))
        }
        for(const part of Object.values(this.parts))part.visible=visible
      }
    }
    wardrobe.set(token,outfit)
    return Object.freeze({token,remove(){
      wardrobe.delete(token)
      if(worn===outfit)wear()
      for(const release of outfit.release??[])release()
    }})
  }
  root.userData.attach=(name,object,{material,pose}={})=>{
    const socket=Object.hasOwn(sockets,name)?sockets[name]:null
    if(!socket)throw Error('No attachment at '+name)
    if(pose&&typeof pose.frame!=='function')throw Error('Attachment pose requires a frame callback')
    const release=renderBranch(socket,object)
    // Tie the pose contribution to this mount, even if the callback is reused.
    const attachment=pose&&{pose}
    if(attachment)attachments.add(attachment)
    if(!hero&&material)object.traverse(node=>{if(node.material===material)node.material=mat})
    let mounted=true
    return ()=>{
      if(!mounted)return
      mounted=false
      if(attachment)attachments.delete(attachment)
      release()
      if(!hero&&material)object.traverse(node=>{if(node.material===mat)node.material=material})
    }
  }
  root.userData.attachmentMotion=()=>{
    const motion={suppressCasual:false,suppressCrossing:false,keepAirborne:false}
    for(const {pose} of attachments){
      const change=pose.motion?.()
      if(change?.suppressCasual)motion.suppressCasual=true
      if(change?.suppressCrossing)motion.suppressCrossing=true
      if(change?.keepAirborne)motion.keepAirborne=true
    }
    return motion
  }
  root.userData.articulation=(frame,owns=()=>true)=>{
    const layer={frame,owns}
    layers.add(layer)
    return ()=>{
      layers.delete(layer)
      if(previousLayer===layer)previousLayer=undefined
    }
  }
  if(appearance?.distant){
    const {build,range,keepDetail}=appearance.distant
    const low=piece(root,root.name+'-far',mat,build)
    distant(root,rig,low,range,()=>keepDetail?.(root))
  }
  let cycle=0,lastPose={},lastYaw=0,land=0,lastVy=0,airborne=false,lowReady=1
  const swingState={lead:0,turn:0}
  const gaitState={},lastGround=v()
  let tracking=false,heading=0
  const tuckHands=[v(),v()]
  let wasRolling=false
  const gripL=v(), gripR=v(), floorNormal=v(), handSpace=new T.Quaternion()
  const footPose={target:v(),pitch:0,yaw:0,chamber:0,splay:0,arc:0}
  function releaseFootprints(){
    gaitState.lastY=null;gaitState.steps=0
    for(const leg of legs){leg.stance=false;leg.locked=false;leg.dx=null;leg.boardTime=0;leg.previous=null;leg.departure=0;leg.closing=0;leg.swingFloor=null}
  }
  function pose(state={}) {
    lastPose=state
    let {t=0,dt=.016,speed=0,air=false,pitch=0,swim=false,rider,hit=0,moveX=0,moveZ=-speed,roll=0,vy=0}=state
    const seat=!!rider
    const gesture=hero?state.gesture:null
    const braced=gesture&&!gesture.relaxed
    hold(gesture?.object)
    const locomotion=hero&&!seat?state.locomotion:undefined
    const rolling=hero&&!seat&&!swim&&roll>0
    const active=seat||swim||air||rolling
    if(state.snapGround)releaseFootprints()
    const allowance=state.attachmentMotion??root.userData.attachmentMotion()
    const casual=!gesture&&(!!locomotion?.outfit||!!(hero&&state.casual&&(!seat||rider.apparel?.relaxed)&&!allowance.suppressCasual))
    const flash=Math.pow(hit,6)*(appearance?.flashIntensity??.16)
    mat.emissive.setRGB(flash*.97,flash*.289,flash*.157)
    let current
    for(const layer of layers){
      if(layer.owns()){current=layer;break}
    }
    const layer=current??previousLayer??layers.values().next().value
    if(current)previousLayer=current
    const action=current?state.animation:undefined
    const frame=layer?.frame({...action,hit,hitAngle:state.hitAngle,hitPower:state.hitPower,
      hitHigh:state.hitHigh,hitSide:state.hitSide},
      {dt,rolling,seat,swim,active,casual,foreground:layer===current,
        occupied:!!gesture,braced,transferring:!!state.crossing})
    const relaxed=casual&&!frame?.busy
    const {engaged,aiming,lockFeet,response,fullBody}=frame??{}
    if(frame?.begin)edit(ready,()=>frame.begin(armChannels,toolPose))
    const track=hero&&!active&&state.floorAt&&!lockFeet
    if(dt>0){
      // The World anchor of a loaded shoe moves with its escalator
      // tread. Only the pilot's own movement contributes to the stride.
      if(track&&tracking&&state.tread){
        const dx=state.tread.ridingX??root.position.x-lastGround.x
        const dz=state.tread.ridingZ??root.position.z-lastGround.z
        lastGround.x+=dx;lastGround.z+=dz
        for(const foot of legs)if(foot.locked){
           if(Math.hypot(foot.wx-root.position.x,foot.wz-root.position.z)>1.24){
              foot.boardTime=0;foot.locked=foot.stance=false;foot.dx=null
              continue
           }
           foot.wx+=dx;foot.wz+=dz
           if(foot.stance){foot.plantedX+=dx;foot.plantedZ+=dz}
        }
      }
      // The collision solver may reject forward motion or slide the pilot
      // along a wall. Count the distance that was actually traversed.
      if(track&&tracking&&speed>.026){
        const dx=(root.position.x-lastGround.x)/dt,dz=(root.position.z-lastGround.z)/dt
        const actual=Math.hypot(dx,dz)
        if(actual<speed+1.4){
          const s=sin(root.rotation.y),c=cos(root.rotation.y)
          moveX=dx*c-dz*s;moveZ=dx*s+dz*c
          speed=actual
        }
      }
      tracking=!!track
      lastGround.copy(root.position)
    }
    const hipsYaw=frame?.ground?.(speed),customStance=hipsYaw!=null
    const sprint=clamp((speed-2)/5.6,0,1)
    // Cadence changes more slowly than horizontal speed. Solve for the
    // time a foot stays planted rather than speeding up the whole stride.
    const crouch=hero&&!seat&&!swim&&!air&&!rolling&&!lockFeet&&!braced?clamp(state.crouch||0,0,1):0
    const {pulse:stride,contact,run,fast,amplitude}=gait(gaitState,speed,crouch,scale)
    const walking=relaxed&&!active&&!customStance&&!fullBody&&!lockFeet&&!aiming&&!engaged&&
      !state.crossing&&!locomotion&&!state.tread&&!response
    if(walking&&track)stairGait(gaitState,root,state.floorAt,dt)
    else{gaitState.steps=0;gaitState.riser=false}
    if(relaxed){
       for(const name of ['pulse','run','fast','contact']){
          const value=gaitState[name]
          swingState[name]=dt>0?T.MathUtils.damp(swingState[name]??value,value,18,dt):value
       }
    }
    const yawRate=hero&&!active&&dt>0?sin(root.rotation.y-lastYaw)/dt:0
    const turning=speed<.463?abs(yawRate):0
    const blend=walking?smooth(abs(yawRate),.37,1.317)*(1-smooth(speed,.08,1.53)):smooth(turning,.37,1.317)
    gaitState.pivot=walking&&dt>0?smooth(abs(yawRate),.3,3)*(1-run)*Math.exp(-19*dt):0
    if(blend>0){
       // Reposition one boot at a time when pivoting on the spot.
       gaitState.hz=max(gaitState.hz,min(1.641,.734+abs(yawRate)*.228)*blend)
       gaitState.contact=walking?contact+(.527-contact)*blend:.527
       gaitState.pulse=max(stride,.72*blend)
       gaitState.span*=1-blend
    }
    // Keep the normal walking roll out of shuffles, backpedals and stairs.
    const walk=gaitState.walk=walking?stride*(1-run)*(1-crouch)*smooth(-moveZ,.15,.87)*(1-abs(gaitState.steps)):0
    gaitState.settle=walking&&crouch<.1&&!gaitState.riser&&abs(gaitState.steps)<.01
    const jumping=relaxed&&air&&!seat&&!swim&&!rolling
    const pivot=gaitState.turn=stepTurn(gaitState,legs,lastYaw,state.turnTarget,dt,speed,cycle,jumping)
    swingState.walk=walk
    const hz=swim?0:gaitState.hz
    const advance=min(dt,.068)*2*pi*hz
    // A stationary shoe starts under the hips, already near the middle
    // of a load phase. Beginning at heel strike instead locks the rear
    // shoe for a complete step and pulls the pelvis down on departure.
    // Reset only the phase after stillness, preserving the next foot.
    if(hero&&dt>0){
      if(pivot||!relaxed||active||!track||state.tread||turning>.37||crouch>.1)gaitState.firstStep=false
      else if(speed<.018)gaitState.firstStep=true
      else if(gaitState.firstStep){
         gaitState.firstStep=false
         // Keep the supporting toe loaded even on a one-tick sprint start.
         const start=walking?max(0,min(.2635,contact*2/3,contact-.01-advance/(2*pi))):.2635
         cycle=(cycle>=pi?pi:0)+2*pi*start
         for(const leg of legs){
            leg.previous=null
            const free=leg.side===(cycle<pi?1:-1)
            leg.departure=free&&leg.locked&&Math.hypot(leg.wx-root.position.x,leg.wz-root.position.z)<.62?.158:0
            if(leg.departure){
               leg.startX=leg.wx;leg.startZ=leg.wz;leg.startYaw=leg.wy
            }
         }
      }
    }
    const prevCycle=cycle
    cycle=pivot?(pivot.cycle+pivot.advance*pivot.u)%(2*pi):(cycle+advance)%(2*pi)
    if(walking||jumping){
      // A runner's knee passes the hip earlier in the cycle. Advance the
      // opposing arm with it, without reversing the swing under braking.
      const lead=run+.48*fast
      const limit=.7*advance
      if(dt===0||swingState.pulse<.01)swingState.lead=lead
      else swingState.lead+=clamp(lead-swingState.lead,-limit,limit)
      swingState.turn=dt===0?0:T.MathUtils.damp(swingState.turn,clamp(yawRate/2.8,-1,1),13,dt)
    }else swingState.lead=swingState.turn=0
    const armPhase=cycle+swingState.lead
    const drive=walking?swingState.pulse*(pivot?1-.58*sin(pi*pivot.u):1):stride
    const step=(active?sin(cycle):cos(armPhase-.271))*drive
    const mid=.981*contact-.53*(1-run)
    const bounce=-cos(cycle*2-2*pi*mid), breath=sin(t*2.8)
    if(hero){
      root.userData.footfall=!active&&dt>0&&speed>1.08&&!lockFeet
        ? (cycle<prevCycle?-1:cycle>=pi&&prevCycle<pi?1:0) : 0
    }
    const restPose=hero&&!active&&!engaged&&!lockFeet&&!aiming&&!braced?(1-stride):0
    const rest=walking?1-drive:restPose
    const balance=walking?sin(.83*t-.281)*(1-crouch):0
    const turn=swingState.turn*(1-crouch)
    // Centre the weight transfer over the middle of the planted step.
    const load=walking?cos(cycle-pi*swingState.contact)*drive:sin(cycle+.15)*stride
    const bank=walking?(.032-.012*walk)*load+turn*drive*(.061+.065*swingState.run):.028*stride*sin(cycle+.128)
    lowReady=T.MathUtils.damp(lowReady,seat?1:restPose,12,min(dt,.12))
    const posedAttachments=[]
    for(const {pose} of attachments){
      const contribution=pose.frame({time:t,dt,speed,verticalSpeed:vy,yaw:root.rotation.y,
        airborne:air,swimming:swim,seat,rolling,relaxed,equipment:rider?.equipment,crossing:state.crossing?.progress})
      if(contribution)posedAttachments.push(contribution)
    }
    if(hero)wear(gesture?.outfit??rider?.outfit??frame?.outfit??posedAttachments.find(part=>part.outfit)?.outfit)
    if(dt>0){
      if(airborne&&!active)land=clamp((-lastVy-2)/8,0,1)
      land=T.MathUtils.damp(land,0,11,dt)
      if(active)land=0
      airborne=air
      if(!air||vy!==0||lastVy>=0)lastVy=vy
    }
    lastYaw=root.rotation.y

    pelvis.position.y=.918+(active?0:-.033*stride-.037*run+amplitude*bounce)+.004*breath
    // Let the supporting knee extend at midstance before taking weight
    // on the opposite heel. The reach limit still follows uneven ground.
    pelvis.position.y+=walk*(.020-.023*cos(cycle*2+.1)-amplitude*bounce-.003*breath)
    const pushOff=relaxed&&!active&&!state.crossing&&!customStance?(state.pushOff||0)*(1-crouch):0
    pelvis.position.y-=.104*land+.013*restPose+.037*max(0,-pushOff)
    // Keep the helmet at camera height as the hip folds under the jacket.
    // A compressed step trades stride length for a longer double support.
    pelvis.position.y+=crouch*((.494+.006*breath-.012*stride+.012*stride*bounce)-pelvis.position.y)
    const transit=state.crossing
    const contacts=rider?.contacts
    const lean=.081*drive-.036*walk+.106*(walking?swingState.fast:sprint)
    body.rotation.x=seat?.027:((aiming?pitch*.25:0)-lean-.148*land+(frame?.pitchOffset??0))
    body.rotation.x-=crouch*(.28+.041*stride)+pushOff*(pushOff>0?.133:.084)
    body.rotation.z=active?0:bank
    body.rotation.y=seat?0:frame?.twistScale===null?step*(.143+.059*run):step*(.081+.031*run)*(frame?.twistScale??1)
    body.rotation.y+=rest*(.108+.027*sin(t*1.71))+.068*turn
    body.rotation.z-=rest*(walking?.01+.036*balance:.035+.012*sin(t*1.423))
    body.rotation.x+=rest*(.017+.009*sin(t*2.8-.38))
    for(const contribution of posedAttachments){
      if(!seat&&!swim)body.rotation.x+=contribution.pitchOffset??0
      if(!seat)body.rotation.z+=contribution.rollOffset??0
    }
    if(frame?.posture)edit(torso,()=>frame.posture({pelvis:pelvisPose,body:bodyPose,breath,land}))
    if(response){
      body.rotation.x+=response.lean
      body.rotation.z+=response.roll
      body.rotation.y+=response.turn
      if(!active)pelvis.position.y-=response.drop
    }
    for(const contribution of posedAttachments)contribution.torso?.(body.rotation)
    if(gesture&&!swim){
      body.rotation.x+=gesture.lean?.x??0
      body.rotation.y+=gesture.lean?.y??0
      body.rotation.z+=gesture.lean?.z??0
      if(!active)pelvis.position.y-=gesture.dip??0
    }
    head.rotation.set((seat?0:(pitch-body.rotation.x)*.606)+breath*.018,-body.rotation.y*.85,-body.rotation.z*.57)
    if(hero&&!customStance&&!braced){
      // Eyes lead the slower, smaller chest turn while waiting.
      head.rotation.y+=.185*turn
      const glance=rest*(1-crouch)*(frame?.gazeWeight??1)*(1-abs(turn))
      head.rotation.y+=glance*(.046*sin(t*1.237)+.227*smooth(sin(t*.813),.415,.983)-.162*smooth(sin(t*.541),.768,.993))
      head.rotation.x+=glance*(.023*sin(t*.67+.413)-.036)
    }
    if(seat)head.rotation.x-=body.rotation.x*.82
    pelvis.rotation.set(0,0,0)
    const offset=frame?.pelvisOffset?.()
    pelvis.position.x=offset?.x??0
    pelvis.position.z=(offset?.z??0)+crouch*.093
    if(!customStance&&hero)pelvis.position.x+=rest*(1-crouch)*(walking?.008+.034*balance:.024+.012*sin(1.183*t-.281))
    if(!active&&!customStance)pelvis.position.x-=load*(.021-.011*run)
    if(!braced&&rider?.posture)edit(torso,()=>rider.posture({pelvis:pelvisPose,body:bodyPose,head:headPose,breath}))
    for(const contribution of posedAttachments)head.rotation.x+=contribution.neckTilt??0
    head.rotation.x+=frame?.neckTilt??0
    if(response){
      head.rotation.x+=response.face
      head.rotation.y+=response.glance
      head.rotation.z+=response.tilt
    }
    if(fullBody)edit(upperBody,()=>fullBody.torso({
      pelvis:pelvisPose,body:bodyPose,head:headPose,shoulders
    }))
    if(hero)head.position.set(0,.78,0)
    if(transit?.posture)edit(torso,()=>transit.posture(pelvisPose,bodyPose,headPose))
    let tuck=0
    if(rolling) {
      const portion=clamp(1-roll,0,1)
      tuck=T.MathUtils.smoothstep(Math.min(portion,1-portion),0,.218)
      const angle=-pi*2*T.MathUtils.smoothstep(portion,.01,.995)
      pelvis.rotation.x=angle
      pelvis.position.y+=tuck*(.702-.198*cos(angle)-.368*sin(angle)-pelvis.position.y)
      pelvis.position.z=tuck*(-.1-.09*sin(angle)+.145*cos(angle))
      body.rotation.set(-tuck*1.141,tuck*.14,tuck*.417)
      head.rotation.set(-tuck*.93,-tuck*.46,-tuck*.207)
      head.position.set(.076*tuck,.78-.093*tuck,-.089*tuck)
    }
    const movement=Math.hypot(moveX,moveZ)||1
    const x=moveX/movement,z=moveZ/movement
    const yawWish=active?0:-x*stride*1.16*(z>.12?-1:1)
    heading=T.MathUtils.damp(heading,yawWish,16,min(dt,.12))
    hips.rotation.x=hips.rotation.z=0
    hips.rotation.y=fullBody||seat||transit?0:hipsYaw??heading-(.106-.032*run)*cos(armPhase-.655)*drive*(active?0:1)
    if(pivot){
       // Lead with the head and shoulders without changing the controller yaw.
       const offset=pivot.yaw-root.rotation.y
       hips.rotation.y=offset+(hips.rotation.y-heading)*.72
       body.rotation.y+=offset+.1*pivot.lead
       head.rotation.y+=.12*pivot.lead
    }
    const cs=cos(hips.rotation.y), sn=sin(hips.rotation.y)
    if(customStance&&!fullBody){
      const targets=frame.feet({position:root.position.clone(),scale:root.scale.z,cs,sn,pelvis:pelvis.position.clone()})
      let gap=Infinity
      for(const leg of legs){
        const {target,yaw,angle,chamber}=targets(leg.side,leg.thigh.position.x)
        leg.target.copy(target)
        Object.assign(leg,{yaw,angle,chamber})
        const a=leg.target
        // Evaluate both the heel roll and toe pitch. The tread is not
        // symmetric. Keep one grounded boot even at the crossover sample
        // where control transfers from the leading leg to the trailing one.
        let sole=leg.sole
        if(leg.angle){
          ankleQ.setFromEuler(footDir.set(leg.angle,0,0))
          const foot=worn?.parts[leg.side<0?'left-foot':'right-foot']
          const mesh=hero?foot??(leg.shoe??=walkingSole(leg.side,mat)):leg.soleMesh
          sole=-lowest(mesh,floorNormal.set(0,1,0),ankleQ)
        }
        a.y+=leg.chamber?0:sole-.119
        gap=min(gap,a.y-sole)
      }
      for(const {target:a} of legs){
        a.y+=.0006-gap
        pelvis.position.y=min(pelvis.position.y,a.y+Math.sqrt(max(.001,.803**2-a.x*a.x-a.z*a.z)))
      }
    }
    if(!active&&!customStance&&!fullBody){
      footTargets(legs,gaitState,root,pelvis,hips,heading,cycle/(2*pi),x,z,(1-stride)*(gesture?.brace??0)+.492*restPose,hero?state.floorAt:null,state.tread,dt)
      gaitState.floorY=root.position.y
      gaitState.lastY=hero?pelvis.position.y:null;gaitState.lastCrouch=crouch
    }else releaseFootprints()
    for(const [i,leg] of legs.entries()){
      const {side,thigh,shin,boot}=leg
      if(transit?.foot){
        const i=side===-1?0:1
        Object.assign(footPose,{pitch:0,yaw:0,chamber:0,splay:0,arc:0})
        transit.foot({side,contact:contacts?.feet?.[i],pitch:contacts?.angles?.[i]??-.045,pelvis:pelvis.position.clone()},footPose)
        const {target,pitch,yaw,chamber,splay,arc}=footPose
        placeFoot(leg,target.x-thigh.position.x-pelvis.position.x,target.y-pelvis.position.y,
          target.z-pelvis.position.z,pitch,yaw,chamber,splay,arc)
        continue
      }
      if(contacts?.feet){
        const i=side===-1?0:1,foot=contacts.feet[i]
        const pitch=contacts.angles?.[i]??-.045
        placeFoot(leg,foot.x-thigh.position.x-pelvis.position.x,foot.y-pelvis.position.y,
           foot.z-pelvis.position.z,pitch,-side*.052,rider.kneeChamber??0,rider.legSplay??.137)
        continue
      }
      if(fullBody){
        const {thigh,shin,boot}=skeleton.legs[i]
        edit([thigh,shin,boot],()=>fullBody.leg({thigh,shin,boot,side}))
        continue
      }
      if(customStance){
        const a=leg.target
        placeFoot(leg,a.x,a.y-pelvis.position.y,a.z,leg.angle,leg.yaw-hips.rotation.y,leg.chamber)
        continue
      }
      let legPose=frame?.leg?.(side)
      for(const contribution of posedAttachments)legPose??=contribution.leg?.(side)
      if(!active&&!legPose){
        const a=leg.target
        placeFoot(leg,a.x,a.y-pelvis.position.y,a.z,leg.angle,leg.yaw-hips.rotation.y,0,.093+.269*crouch,0,leg.bank)
        continue
      }
      const stridePhase=sin(cycle+(side>0?pi:0))
      const fold=max(0,-cos(cycle+(side>0?pi:0)))
      let lift=.077+stride*(stridePhase*(.526+.24*sprint)+.17)
      let knee=-.143-stride*(.087+fold*(.838+.418*sprint))
      if(rolling){lift=.097+tuck*(1.882+side*.137);knee=-.152-tuck*(2.18+side*.131)}
      else if(seat){lift=1.451;knee=-1.104}
      else if(legPose){({lift,knee}=legPose)}
      else if(air){
        const apex=1-smooth(abs(vy),0,7)
        lift=.24+.49*apex+side*.353
        knee=-.48-.74*apex+side*.18
      }
      thigh.rotation.set(lift,0,side*(seat?.093:legPose?.splay??(active?.084:.042)))
      shin.rotation.set(knee,0,0)
      boot.rotation.set(seat?-.377:legPose?legPose.ankle:-.708*(lift+knee)-.125*fold*stride,0,0)
    }
    const driving=seat&&!gesture
    const hideHeld=posedAttachments.some(contribution=>contribution.hideHeld)
    if(heldObject)heldObject.visible=!driving&&!swim&&!hideHeld
    frame?.visibility?.(driving,hideHeld)
    if(driving&&contacts?.hands){
      handSpace.copy(body.quaternion).invert()
      gripL.copy(contacts.hands[0]).sub(pelvis.position).applyQuaternion(handSpace)
      gripR.copy(contacts.hands[1]).sub(pelvis.position).applyQuaternion(handSpace)
    } else if(driving){
      gripL.set(-.298,.073,-.394)
      gripR.set(.298,.073,-.394)
    } else if(relaxed){
      // Pendular arm swing with a delayed, soft elbow. The outside hand
      // passes the trouser seam; a jog raises it toward the lower ribs.
      const swing=cos(cycle-.163)*stride
      const push=smooth(speed,.094,3.68),runLift=smooth(speed,1.94,7.98)
      for(const side of sides){
        const u=side*swing,hand=side>0?gripR:gripL
        const curl=.019*breath*(1-stride)
        const x=side*(.296-.019*push+.036*runLift+.004*curl)
        const z=-.032+u*(.278+.115*runLift)-.132*runLift
        const y=-.088+.011*push+.213*runLift+u*u*(.068+.103*runLift)-.061*u*runLift
        hand.set(x,y+curl,z)
        if(air){hand.x+=side*.175;hand.y+=.163;hand.z-=.267}
      }
    } else if(gesture){
      tool.position.copy(gesture.position)
      const {x,y,z,order}=gesture.rotation
      tool.rotation.set(x,y,z,order)
      tip.position.copy(gesture.tip)
      gripR.copy(tool.position)
      gripL.copy(gesture.grip).applyQuaternion(tool.quaternion).add(tool.position)
    }
    const freeHands=!(driving||relaxed||gesture)
    const authored=frame?.hands&&edit([toolPose,tipPose,bodyPose,headPose],()=>frame.hands({tool:toolPose,tip:tipPose.position,body:bodyPose,head:headPose,
      gripL,gripR,pitch,crouch,breath,stride,cycle,step,fast,run,lowReady,freeHands}))
    if(freeHands&&!authored){
      gripL.set(-.32,.18,-.24)
      gripR.set(.32,.18,-.24)
    }
    if(!frame&&!gesture){
      tool.position.copy(gripR)
      tool.rotation.set(0,0,0)
      tip.position.set(0,0,0)
    }
    if(rolling&&relaxed){
      if(!wasRolling){
         for(let i=0;i<2;i++){
            const {elbow}=arms[i]
            tuckHands[i].set(0,-.319*elbow.scale.y,0).applyQuaternion(elbow.quaternion).add(elbow.position)
         }
      }
      gripL.copy(tuckHands[0]);gripR.copy(tuckHands[1])
    }
    wasRolling=rolling
    if(rolling){
      const across=smooth(tuck,0,.73)
      gripL.lerp(foottip.set(-.287,.643,-.358),across)
      gripR.lerp(foottip.set(.342,.296,-.246),across)
      if(frame?.roll)edit([toolPose,bodyPose],()=>frame.roll({tool:toolPose,body:bodyPose,gripL,gripR,tuck}))
      const plantHand=smooth(1-roll,.146,.28)*(1-smooth(1-roll,.36,.592))
      if(plantHand>0){
        // Free the left hand and catch the ground before transferring
        // weight from the bent forearm to the shoulder and the tanks.
        handSpace.multiplyQuaternions(pelvis.quaternion,body.quaternion).invert()
        floorNormal.set(0,-1,0).applyQuaternion(handSpace)
        foottip.set(-.243,.504,-.043).addScaledVector(floorNormal,.616-.12*tuck*smooth(1-roll,.32,.48))
        gripL.lerp(foottip,plantHand)
      }
    }
    const bendGuide=fullBody?edit([toolPose],()=>fullBody.hands({tool:toolPose,gripL,gripR})):null
    if(!fullBody&&!rolling&&!aiming&&!engaged&&!seat&&!swim){
      for(const contribution of posedAttachments)contribution.hands?.(gripL,gripR)
    }
    if(frame?.settleHands)edit([toolPose],()=>frame.settleHands({gripL,gripR,tool:toolPose,crossing:transit?.progress}))
    for(const [index,arm] of arms.entries()){
      const side=arm.side,hand=side<0?gripL:gripR
      const grip=transit?.hand?.(hand,side,contacts?.hands?.[index],pelvis.position.clone(),handSpace)??1
      arm.shoulder.position.y=.511
      arm.shoulder.position.z=0
      const extension=frame?.arm&&edit([...armPairs[index],toolPose],()=>frame.arm({
        arm:armChannels[index],hand,toTorso,tool:toolPose,breath,overridden:!!fullBody}))
      if(!active&&!customStance&&!extension?.fixedShoulder&&!gesture)arm.shoulder.position.z-=side*(.022-.014*walk)*step
      if(relaxed&&!active||jumping){
         swingArm(arm,armPhase,swingState,crouch,breath)
         if(extension?.relax)edit(armPairs[index],()=>extension.relax())
      }
      else {
         const tuck=(rider?.elbowTuck?.[index]??0)*grip+(transit?.elbowTuck?.(side)??0)
         reach(arm,hand,bendGuide?.direction,bendGuide?.weight,extension?.flare,extension?.pad,tuck)
      }
      arm.twist=0;arm.cock=0;arm.barRoll=0;arm.hold=false
      if(driving&&contacts?.axes){
        // Pronate about the forearm so the fingers follow the grip axis.
        const {elbow}=arm
        axis.copy(contacts.axes[index])
        axis.applyQuaternion(handSpace).applyQuaternion(pivotQ.copy(elbow.quaternion).invert())
        arm.twist=Math.atan2(axis.x,axis.z)*grip
        arm.cock=-Math.asin(clamp(axis.y,-1,1))*grip
        const hold=transit?.wrist&&edit(armPairs[index],()=>transit.wrist(side,armChannels[index].elbow.quaternion,handSpace,axis))
        if(hold){arm.hold=hold;arm.twist=arm.cock=0}
        elbow.rotateY(arm.twist)
        if(relaxed&&rider.wristRoll){
          const {rest,max}=rider.wristRoll
          axis.set(0,1,0).applyQuaternion(handSpace).applyQuaternion(pivotQ.copy(elbow.quaternion).invert())
          const a=Math.atan2(axis.y*cos(arm.cock)+axis.z*sin(arm.cock),axis.x*side)
          arm.barRoll=clamp(a-rest,-max,max)*side*grip
        }
      }
      if(extension?.correction){
        const {offset,flare}=extension.correction
        const {elbow}=arm
        foottip.copy(hand)
        for(let j=0;j<2;j++){
          hand.copy(offset).applyQuaternion(elbow.quaternion).add(foottip)
          reach(arm,hand,null,0,flare,extension.pad)
        }
      }
    }
    if(hero){
      if(frame?.effect){
        tool.updateWorldMatrix(true,false)
        toolFrame.copy(root.matrixWorld).invert().multiply(tool.matrixWorld)
        frame.effect(toolFrame)
      }
      if(locomotion)edit(joints,()=>locomotion.frame(skeleton,Object.freeze({time:t,dt,speed,swimming:swim})))
      const light=rider?.instrumentLight
      const spill=mat.userData.instrumentLight
      spill.instrumentPower.value=(light?.strength??0)*(transit?.controlWeight??1)
      if(light){
        spill.instrumentRange.value.fromArray(light.range)
        spill.instrumentDirection.value.fromArray(light.direction)
        spill.instrumentFill.value.fromArray(light.fill)
        spill.instrumentReflection.value.fromArray(light.reflection)
      }
      if(walker.shell.visible)walker.dress(t,walking?swingState.run:run,head.rotation.y,hit,rider,transit,armPhase,bounce,drive,dt,locomotion?.outfit)
      if(rolling)rollContact(pelvis,state.floorAt,walker.shell)
    }
  }
  root.userData.pose=pose
  root.userData.repose=(animation,replace=false)=>{
    pose({...replace?{}:lastPose,animation,dt:0})
  }
  if(hero)pose()
  return root
}
