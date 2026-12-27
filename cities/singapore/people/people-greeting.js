// The portrait partners stand 628 mm apart. Solve a wrist, then pick a
// point on its elbow circle. On the inside of a pair the elbow should
// pass behind the ribs, never sideways through a partner's upper arm.
import * as T from 'three'
const {sin,cos,max,sqrt,PI}=Math
const {clamp,smoothstep,lerp}=T.MathUtils
const V=()=>new T.Vector3()
const shoulder=V(),elbow=V(),wrist=V(),axis=V(),centre=V(),lateral=V(),back=V()
const upper=V(),lower=V(),X=V(),Y=V(),Z=V(),fingertips=V(),palm=V(),down=V().set(0,-1,0)
const orient=new T.Quaternion(),hinge=new T.Quaternion(),twist=new T.Quaternion()
const goalFrame=new T.Matrix4(),fullPalm=new T.Quaternion()

export function portraitArm(w,i,bones,t,signal,breath,sway){
 const {bias,gesture:g,fitted,stance=0}=w
 const s=i?1:-1,outer=s===bias,torso=bones[0]
 shoulder.set(s*(fitted?.159:.179),.472,0).applyMatrix4(torso)
 const phase=t*(5.761+.37*w.variation)+w.anchor
 // One outside hand waves, the other friend chooses a relaxed pose.
 // The Quay pair flank the fountain. The Pagoda pair turn toward the
 // lanterns, with a two-finger sign and a thumb raised for the lens.
 const photo=stance===0?fitted:stance===1?!fitted:fitted
 const greet=w.greeting*(photo?.836:.732)*signal
 const approval=outer&&stance===2&&!fitted?smoothstep(g,0,.94):0
 const invite=outer?clamp(greet+(photo?g:0),0,1):0
 const lift=lerp(invite,smoothstep(invite,0,.974),.47)
 const secure=fitted&&s===-1
 const rest=g*(stance===2?.39:stance===1?.739:.27)
 const hold=outer&&!photo?rest:0
 const beside=!outer?g:0
 const tuck=beside*(stance===1&&fitted?.028:stance===2&&!fitted?.021:0)
 const x=secure?.154+hold*.014:(fitted?.179:.199)+hold*.032
 const y=(secure?.965:.889)+.008*sway+(secure?.061:.094)*hold+tuck
 const z=(secure?-.19:-.121)+.01*breath-hold*.033-tuck
 const air=sin(lift*PI)
 const pocket=outer&&!photo&&stance===0&&!fitted?g:0
 const strap=outer&&!photo&&stance===1&&fitted?g:0
 const reach=stance===1?.456:stance===2?.321:.399
 const height=stance===1?1.568:stance===2?1.497:1.462
 wrist.set(
   s*lerp(x,reach+.031*sin(phase),lift)+torso.elements[12]*.61,
   lerp(y,height+.017*cos(.828*phase),lift),
   lerp(z,-.221+.033*sin(phase*.63),lift)-air*.161)
 if(pocket){
    wrist.x-=.048*pocket;wrist.y+=.066*pocket;wrist.z+=.024*pocket
 }
 if(strap){
    // The Quay visitor rests her free hand across the diagonal strap.
    wrist.lerp(centre.set(.093,.283+.008*breath,-.179).applyMatrix4(torso),strap)
    wrist.z-=.068*sin(PI*strap)
 }
 if(approval){
    wrist.lerp(centre.set(.314+.012*sway,1.294+.012*breath,-.272),approval)
    wrist.z-=.053*sin(approval*PI)
 }
 axis.subVectors(wrist,shoulder)
 const a=.292,b=.229
 const d=clamp(axis.length(),.084,a+b-.003)
 axis.normalize()
 wrist.copy(shoulder).addScaledVector(axis,d)
 const u=(a*a-b*b+d*d)/(2*d)
 const r=sqrt(max(0,a*a-u*u))
 centre.copy(shoulder).addScaledVector(axis,u)
 if(!outer){
   lateral.set(1,0,0).addScaledVector(axis,-axis.x).normalize()
   back.crossVectors(axis,lateral)
   const limit=fitted?.198:.203
   const ratio=clamp((s*limit-centre.x)/max(.0001,r*lateral.x),-.922,.922)
   elbow.copy(centre).addScaledVector(lateral,r*ratio).addScaledVector(back,r*sqrt(1-ratio*ratio))
 }else{
   // Guide the upper arm up and out as the elbow unfolds. The wrist
   // itself moves in an arc, avoiding a straight-line IK singularity.
   lateral.set(s*(.503+.429*lift+.446*hold),-.162-1.241*lift,.891-.576*lift)
   lateral.y-=approval*1.171+strap*1.224
   lateral.x-=s*(approval*.248+strap*.431)
   lateral.z-=.327*approval+.277*strap
   lateral.addScaledVector(axis,-axis.dot(lateral)).normalize()
   elbow.copy(centre).addScaledVector(lateral,r)
 }
 upper.subVectors(elbow,shoulder).normalize()
 lower.subVectors(wrist,elbow).normalize()
 orient.setFromUnitVectors(down,upper)
 bones[8+i].makeRotationFromQuaternion(orient).setPosition(shoulder)
 // Parallel transport the forearm frame across the elbow. Re-aiming an
 // independent bone at the wrist used to flip it as the hand passed up.
 hinge.setFromUnitVectors(upper,lower)
 orient.premultiply(hinge)
 bones[10+i].makeRotationFromQuaternion(orient).setPosition(elbow)
 const frame=bones[12+i]
 // Keep the wrist correction continuous as the greeting begins.
 twist.setFromAxisAngle(X.set(1,0,0),-.091-.104*hold)
 orient.multiply(twist)
 if(outer&&lift>.00001){
   // Palm normal is -s X. Keep the heel planted while fingers flick.
   const wave=sin(phase-.613)
   fingertips.set(s*(.082+.316*wave),1,-.109+.051*breath).normalize()
   Y.copy(fingertips).negate()
   X.set(.207+.126*wave,.037,s)
   X.addScaledVector(Y,-X.dot(Y)).normalize()
   Z.crossVectors(X,Y)
   fullPalm.setFromRotationMatrix(goalFrame.makeBasis(X,Y,Z))
   orient.slerp(fullPalm,smoothstep(invite,.046,.869))
 }
 if(approval){
   // Inward-facing palm with the extended thumb leading upward.
   // The fingertip arc is measured separately in each bind-space digit.
   Z.set(.091,-1,-.087).normalize()
   Y.set(.894,-.236,.782).normalize()
   X.crossVectors(Y,Z).normalize()
   Y.crossVectors(Z,X)
   fullPalm.setFromRotationMatrix(goalFrame.makeBasis(X,Y,Z))
   orient.slerp(fullPalm,approval)
 }
 if(pocket||strap){
   // Keep the elbow from rolling the fingers back up toward the lens.
   Y.set(pocket?.312:.925,pocket?1:.489,pocket?.241:.073).normalize()
   X.set(.355,0,-1).addScaledVector(Y,-.355*Y.x+Y.z).normalize()
   Z.crossVectors(X,Y)
   fullPalm.setFromRotationMatrix(goalFrame.makeBasis(X,Y,Z))
   orient.slerp(fullPalm,pocket*.83+strap*.952)
 }
 frame.makeRotationFromQuaternion(orient)
 palm.set(0,b,0).applyQuaternion(orient).add(wrist)
 frame.setPosition(palm)
}
