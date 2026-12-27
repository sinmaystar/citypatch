// Anatomical targets in the ball handler's frame. Positive Z runs
// towards the player's heels. Hands and feet have independent IK.
import * as T from 'three'
import {courtPlayer,sportPalm} from '../../src/models/actors/rig-racket.js'
import {footShadows} from '../../src/models/courts/shadows.js'
import {stance} from './match.js'
const {sin,cos,abs,max,min,hypot,PI,atan2,exp}=Math
const {clamp,smoothstep:S}=T.MathUtils
const V=(...p)=>new T.Vector3(...p)
const mix=(a,b,t)=>a+(b-a)*t
// Standing and running targets are also the final frame of follow-through.
const recovered=basketballPose()
const guide=V(),offset=V(),fingers=V(),inward=V(),normal=V(),local=V(),q=new T.Quaternion()
function twoHands(o,p,age,set,snap,a){
 const release=a?.pressed==null?0:S(age-a.pressed,0,.09)
 // The loaded palm faces up and forward. The wrist rotates around the
 // horizontal tangent over the last contact, then rolls towards the rim.
 // Interpolate in that frame, so finger and palm axes cannot become
 // parallel and cause a sudden half turn at the top of the jump.
 const theta=.714+.387*release
 const side=mix(.914,.191,set)-.073*release
 offset.set(side,mix(-.173,-cos(theta),set),mix(.366,sin(theta),set)).normalize()
 guide.set(-.918,-.223+.298*set-.34*release,.369-.291*set+.108*release).normalize()
 // These distances seat the actual skinned palm surface on the
 // 119.4 mm ball. The guide hand first peels away perpendicular to
 // the ball. Dropping it vertically pushed fingers through the sphere.
 o.right.copy(p).addScaledVector(offset,.14425)
 o.left.copy(p).addScaledVector(guide,.14425)
 o.left.x-=.073*release+.014*S(release,0,.301)
 o.left.y-=.132*release
 // A lay-up travels very little toward the basket in the first
 // 25 ms. Let the fingers stay under it before the wrist rolls over.
 const roll=a?.lay?.051:0
 const bend=theta+2.19*S(snap,.003+roll,.281+.923*roll)-.414*S(snap,.345,.723)
 const flex=S(snap,0,.15)
 const f=mix(-.886,cos(bend),set)
 fingers.set(.011,mix(.217,sin(bend),set),f)
 if(snap<=0)inward.copy(offset).negate()
 else inward.set(-side-.08*flex,cos(bend),-sin(bend))
 sportPalm(1,inward,fingers,o.rightQ)
 sportPalm(-1,inward.copy(guide).negate(),fingers.set(-.062,.473+.441*set,-.794+.412*set),o.leftQ)
 if(snap>0){
    const settle=S(snap,.273,.722)
    const flick=S(snap,roll,.193+.773*roll)
    const follow=S(snap,.063,.405)
    o.right.x+=.057*flick+.121*settle;o.right.y-=.017*flick+.199*settle;o.right.z-=.284*flick-.106*settle
    o.left.x-=.184*follow;o.left.y-=.318*follow+.093*settle
 }
}
function mirrorLayup(o,x){
  // Reflection in the sagittal plane swaps arm roles as well as X.
  // The local palm frame also flips X. The two reflections preserve a
  // proper rotation, so the wrist stays attached without negative scale.
  offset.copy(o.left)
  o.left.copy(o.right);o.right.copy(offset)
  o.left.x=2*x-o.left.x;o.right.x=2*x-o.right.x
  q.copy(o.leftQ);o.leftQ.copy(o.rightQ);o.rightQ.copy(q)
  o.leftQ.y*=-1;o.leftQ.z*=-1
  o.rightQ.y*=-1;o.rightQ.z*=-1
}
function running(o,p,v,defence){
 const h=p.jump,reach=defence?.393:0
 const swing=o.swing||0
 const t=.714-p.block,leap=p.block?S(t,.017,.171)*(1-S(t,.453,.713)):0
 const steal=p.pry?S(.357-p.pry,0,.131)*(1-S(.357-p.pry,.147,.354)):0
 const press=defence?S(2.134-hypot(p.x-v.owner.x,p.z-v.owner.z),.136,1.547):0
 for(const side of [-1,1]){
    const hand=side<0?o.left:o.right,Q=side<0?o.leftQ:o.rightQ
    const guard=side>0?.123:.063
    const lift=leap*(side>0?1:.929)
    const contest=defence?S(v.owner.shot?.age||0,.056,.292):0
    const ready=defence?S(press+.174,0,.986):0
    const ballHand=defence?-side*v.owner.handX:0
    const screen=ready*(.438+.553*max(0,-ballHand))
    const guardLift=.297*screen+contest*.371
    hand.set(side*(.331+reach*.789)-side*(.09*guardLift+.052*press),.963+reach*.368+guard*press+guardLift,-.231-.166*ready-side*swing*(1-reach*1.818))
    hand.lerp(offset.set(.355*side,1.967,-.237),lift)
    hand.y+=h
    if(steal>0&&side>0)hand.lerp(offset.set(.064,.843+h,-.588),steal)
    if(defence){
       // Palms face the ball with the outside arm higher. The poking
       // hand flattens over the ball and recovers into its guard.
       normal.set(-side*(.351-.233*lift),.106-.241*screen-.918*steal,-.973+.548*steal)
       fingers.set(side*(.828-.546*screen-.744*lift),.238+.774*screen+.71*lift-.72*steal,-.29-.534*steal)
    }else{
       normal.set(-side*(.886-.533*lift),-.24*(1-lift),-.339-.58*lift)
       fingers.set(side*reach,-.751+1.754*lift,-.601)
    }
    sportPalm(side,normal,fingers,Q)
 }
}
export function handlePose(o,p,v){
 const {jump,shot:a}=p,hold=p===v.owner,flight=a?.released
 const active=a&&a.age>=0
 const speed=hypot(p.vx,p.vz),moving=min(1,speed/4.916)
 const ease=o.dt>0?1-exp(-19.2*o.dt):1
 const targetTwist=clamp(p.turn*.042,-.218,.218)
 const twist=o.twist=mix(o.twist??targetTwist,targetTwist,ease)
 // Preserve momentum when the player stops abruptly on the baseline.
 // Keep these values on each actor. They are never used by the ball solver.
 const flow=sin(p.walk*3.057)*min(.227,speed*.056)
 o.swing=mix(o.swing??flow,flow,ease)
 const lunge=hold&&!active
 const prep=active?S(a.age,0,.149):0
 const sink=stance(p)
 const finish=a?.finish??1
 const takeoff=active&&a.lay?a.age-(a.ideal+.09-.289):-1
 o.plant=finish*S(takeoff,-.184,-.034)*(1-S(takeoff,.408,.612))
 o.drive=finish*S(takeoff,-.074,.207)*(1-S(takeoff,.323,.604))
 const dribbleHand=active?a.hand:p.handX
 const lean=-.192-.135*moving,torque=-.238*dribbleHand+twist*.415
 o.crouch=sink
 o.pitch=active?mix(lean,-.138+.166*S(a.age,.062,.299),prep):lunge?lean:-.144-.049*moving
 o.turn=active?mix(torque,finish*(-.081+.042*prep),prep)+.146*o.drive:lunge?torque:twist
 o.roll=active?mix(-.115*dribbleHand,-.031*finish,prep)+.061*o.drive:lunge?-.115*p.handX:-.038*twist
 o.jump=jump;o.t=v.time;o.speed=speed
 o.moveX=p.vx*cos(p.yaw)-p.vz*sin(p.yaw)
 o.moveZ=p.vz*cos(p.yaw)+p.vx*sin(p.yaw)
 o.roll-=clamp(o.moveX*.024,-.112,.112)*(1-prep)
 const target=v.owner?hold?null:v.owner:v.ball.p
 const vertical=target?(target.y??1.6):3.05
 const dx=(target?.x||0)-p.x,dz=(target?.z||0)-p.z
 const look=-atan2(dx*cos(p.yaw)-dz*sin(p.yaw),-dz*cos(p.yaw)-dx*sin(p.yaw))
 o.lookX=clamp(atan2(vertical-1.57-jump,hypot(dx,dz)+.386)*.711,-.366,.574)
 o.lookY=clamp(look,-.741,.741)*.626
 o.effort=.625*(1-p.energy)
 o.night=v.night||0;o.limiter=0
 // On a crossover, the left palm is the pick-up hand. Do not rate-limit
 // the hand that is already in physical contact with the rising ball.
 o.leftLimiter=active&&finish<0?0:active&&a.hand<0?S(a.age,.119,.203):lunge&&(p.swap||p.hand<0)?0:1
 if(active){
   const set=S(a.age,.129,.371),post=flight?max(0,a.age-a.pressed-.09):0
   // A late shot only has 295 ms between release and returning to
   // running. Finish recovery before the game clears the shot object.
   const falling=flight?S(post,.095,clamp(.814-a.pressed,.279,.386)):0
   // Follow-through comes off the jump, retaining the wrist arc after
   // the ball is independent. Avoid locking it in space above the head.
   local.copy(p.pos)
   if(flight)local.y=2.037-.024*a.lay+jump
   twoHands(o,local,a.age,set,post*2,a)
   if(finish<0)mirrorLayup(o,local.x)
   if(falling){
      recovered.swing=o.swing
      running(recovered,p,v,false)
      o.left.lerp(recovered.left,falling);o.right.lerp(recovered.right,falling)
      o.leftQ.slerp(recovered.leftQ,falling);o.rightQ.slerp(recovered.rightQ,falling)
      o.pitch=mix(o.pitch,-.144-.049*moving,falling)
      o.turn=mix(o.turn,twist,falling)
      o.roll=mix(o.roll,-.038*twist-clamp(o.moveX*.024,-.112,.112),falling)
      o.crouch=mix(sink,.371+.143*min(1,speed/4),falling)
   }
   const side=a.hand
   const lift=S(a.age,0,.116)
   const first=side<0?o.left:o.right
   if(lift<1){
      offset.subVectors(first,local).normalize()
      offset.lerp(guide.set(side*.215,.965,.132),1-lift).normalize()
      first.copy(local).addScaledVector(offset,.14425)
      const wrist=side<0?o.leftQ:o.rightQ
      sportPalm(side,normal.set(-side*.204,-.942,-.127),fingers.set(-side*.147,.018,-1),q)
      wrist.slerp(q,1-lift)
      // The dribbling hand rolls from the crown into the loaded
      // tangent. Interpolate finger direction, but do not interpolate
      // the normal independently of the moving point of contact.
      sportPalm(side,normal.copy(offset).negate(),fingers.set(0,-1,0).applyQuaternion(wrist),wrist)
      const second=side<0?o.right:o.left
      second.lerp(guide.set(-side*(.394+.046*sin(p.walk*4)),1.012+.072*sin(p.walk*3)*moving,-.464),1-lift)
      const other=side<0?o.rightQ:o.leftQ
      sportPalm(-side,normal.set(side*.878,-.117,-.212),fingers.set(side*.146,.136,-.961),q)
      other.slerp(q,1-lift)
   }
   return
 }
 const check=v.phase==='reset'&&!v.finished&&p===v.next&&v.transition
 const arrival=check?check.pass-check.elapsed:v.phase==='return'&&!p.away?v.reset:1
 const preparing=!v.owner&&arrival>0&&arrival<.243
 if(lunge||preparing){
   const tick=p.cycle,reach=sin(PI*tick)
   const side=p.swap?p.swapFrom:p.hand
   const handing=p.swap?S(tick,.057,.815):0
   for(const s of [-1,1]){
     const hand=s===1?o.right:o.left,Q=s===1?o.rightQ:o.leftQ
     const duty=s===side?1-handing:handing
     const bridge=(1-S(tick,.023,.302))+S(tick,.691,.99)
     const push=1-S(tick,.13,.326)
     const rise=S(tick,.346,.792)
     const drive=max(.671,p.pos.y+.147)
     hand.set(s*(.394+.046*sin(p.walk*4)),1.012+.072*sin(p.walk*3)*moving+.051*reach,-.464-.034*reach)
     offset.set(p.pos.x+s*.024,drive+.043*rise,-.312-.135*reach)
     offset.y+=.139*rise*(1-bridge)+.061*(1-push)
     const crown=Math.sqrt(.14425**2-.024**2-(offset.z-p.pos.z)**2)
     offset.y=mix(offset.y,p.pos.y+crown,bridge)
     hand.lerp(offset,duty)
     const d=inward.subVectors(p.pos,hand).length()
     inward.normalize()
     if(d<.14425)hand.copy(p.pos).addScaledVector(inward,-.14425)
     normal.set(-s*(.878-.722*duty),-.117-.851*duty,-.212)
     normal.lerp(inward,(1-S(d,.147,.197))*duty)
     sportPalm(s,normal,fingers.set(-s*.146,.136-.13*duty,-.961),Q)
   }
   if(preparing){
      const weight=S(arrival,.033,.243)
      recovered.swing=o.swing
      running(recovered,p,v,false)
      o.left.lerp(recovered.left,weight);o.right.lerp(recovered.right,weight)
      o.leftQ.slerp(recovered.leftQ,weight);o.rightQ.slerp(recovered.rightQ,weight)
      o.pitch=mix(lean,o.pitch,weight)
      o.turn=mix(torque,o.turn,weight)
      o.roll=mix(-.115*dribbleHand-clamp(o.moveX*.024,-.112,.112),o.roll,weight)
   }
   return
 }
 running(o,p,v,!!v.owner&&v.owner!==p)
 if(!v.owner&&v.phase==='flight'&&p.block<=0&&v.ball.p.y<2.18&&v.ball.v.y<-.266&&v.mode===1){
    const t=S(1.52-hypot(dx,dz),.081,.766)
    o.crouch+=.294*t
    o.right.lerp(offset.set(.281,clamp(vertical,.536,1.766),-.448),t)
    o.left.lerp(offset.set(-.246,clamp(vertical,.536,1.766),-.446),t)
 }
}
export function basketballPose(){
 return {left:V(),right:V(),leftQ:new T.Quaternion(),rightQ:new T.Quaternion(),leftPole:V(-.468,-.972,.216),rightPole:V(.518,-.982,.226)}
}
// Guard changes, rebounds and catches belong to the simulation on
// a single tick. Start receiving the check pass as it approaches, then
// carry the outgoing pose into the next possession at joint speed.
// No delay is applied to a shot, crossover or established dribble.
function recoverHands(previous,o,p,v,dt){
 const shooting=p.shot&&p.shot.age>=0
 const caught=v.owner===p&&v.caught?v.time-v.caught.at:.14
 if(caught<.136)previous.catching=.143
 else previous.catching=max(0,(previous.catching||0)-dt)
 const free=!shooting&&(p!==v.owner||previous.catching>0)
 if(free&&previous.ready&&dt>0){
    const rate=dt*min(7.38,4.84+.91*(p.block>0)+2.54*(previous.catching>0))
    for(const side of ['left','right']){
       const target=o[side],from=previous[side]
       const gap=target.distanceTo(from)
       if(gap>rate)target.lerp(from,1-rate/gap)
       const wrist=side+'Q'
       o[wrist].copy(previous[wrist].rotateTowards(o[wrist],dt*17.6))
    }
    for(const key of ['pitch','turn','roll','crouch']){
       o[key]=clamp(o[key],previous[key]-dt*3.84,previous[key]+dt*3.84)
    }
 }
 previous.ready=true
 previous.left.copy(o.left);previous.right.copy(o.right)
 previous.leftQ.copy(o.leftQ);previous.rightQ.copy(o.rightQ)
 previous.pitch=o.pitch;previous.turn=o.turn;previous.roll=o.roll;previous.crouch=o.crouch
}
export function hoopPlayer(root,away){
 const avatar=courtPlayer({sport:'basketball',away})
 const o=basketballPose(),previous=basketballPose()
 root.add(avatar.root)
 const shade=footShadows(avatar.root)
 function draw(p,v,dt){
   avatar.root.visible=!away||v.mode===1
   if(!avatar.root.visible){previous.ready=false;return}
   avatar.root.position.set(p.x,0,p.z);avatar.root.rotation.y=p.yaw
   o.dt=dt;handlePose(o,p,v)
   recoverHands(previous,o,p,v,dt)
   avatar.pose(o);shade(avatar)
 }
 return {draw,avatar,o}
}

