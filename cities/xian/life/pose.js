import {Euler,MathUtils,Matrix4,Quaternion,Vector3} from 'three'
import {screenFrame} from './grasp.js'
import {cadence,walkingFeet} from './footwork.js'

const {abs,cos,sin,sqrt,min,max,PI,atan2,hypot,asin}=Math
const {clamp,smoothstep}=MathUtils
const angles=new Euler(0,0,0,'YXZ'),rotation=new Quaternion(),rest=new Quaternion()
const down=new Vector3(0,-1,0),axis=new Vector3(),bend=new Vector3(),mid=new Vector3()
const base=new Vector3(),tip=new Vector3(),joint=new Matrix4()
const bones=Array.from({length:14},()=>new Matrix4())
const display=new Vector3().setFromMatrixColumn(screenFrame(false),0)
const tilt=asin(display.y)

function aim(bone,from,to,mix){
  rotation.setFromUnitVectors(down,axis.subVectors(to,from).normalize())
  if(mix<1)rotation.slerp(rest.setFromRotationMatrix(bone),1-mix)
  bone.makeRotationFromQuaternion(rotation).setPosition(from)
}

// Aim at the wrist when a palm turns around an independent rail or umbrella.
// Free gestures target the centre of the hand instead.
function limb(i,span,side,end=span,mix=1,guide=false){
  axis.subVectors(tip,base)
  const distance=min(axis.length(),span+end)
  axis.normalize()
  if(guide)bend.set(-.169*side,-1,.309)
  else if(i>=8)bend.set(side*.28,-1,.43)
  else bend.set(side*.07,0,-1)
  bend.addScaledVector(axis,-axis.dot(bend)).normalize()
  const reach=(span*span-end*end+distance*distance)/(2*distance)
  mid.copy(base).addScaledVector(axis,reach).addScaledVector(bend,sqrt(max(0,span*span-reach*reach)))
  aim(bones[i],base,mid,mix)
  aim(bones[i+2],mid,tip,mix)
  if(mix<1)bones[i+2].setPosition(mid.set(0,-span,0).applyMatrix4(bones[i]))
}

// The left wrist uses the free bag joint. Pronation aligns the
// forearm, then the palm tilts about the cuff to meet the line of sight.
function phoneGrip(body,photo){
  const arm=bones[10],hand=bones[12]
  axis.set(0,.641,-.105).applyMatrix4(body).sub(tip).normalize()
  axis.lerp(base.set(0,0,1),photo).normalize()
  const x=axis.dot(mid.setFromMatrixColumn(arm,0))
  const y=axis.dot(mid.setFromMatrixColumn(arm,1))
  const z=axis.dot(mid.setFromMatrixColumn(arm,2))
  arm.multiply(joint.makeRotationY(atan2(-z,x)))
  hand.multiplyMatrices(arm,joint.makeRotationZ(clamp(asin(clamp(y,-1,1))-tilt,-.43,.43)))
  hand.multiply(joint.makeRotationAxis(display,.169+.052*photo))
  base.set(0,-.229,0).applyMatrix4(arm)
  hand.setPosition(base.addScaledVector(mid.setFromMatrixColumn(hand,1),.229))
}

export function guideHand(rows,start,target,side,weight,child){
  const i=side>0?9:8
  const offset=start+i*16
  bones[i].fromArray(rows,offset)
  bones[i+2].fromArray(rows,offset+32)
  base.setFromMatrixPosition(bones[i])
  tip.copy(target)
  limb(i,.292,side,.292,weight,true)
  const arm=bones[i+2]
  // Turn the palms towards opposite sides of the clasp. Leave the
  // thumbs over the index fingers as the wrists approach.
  const face=child?side:-side
  const turn=atan2(arm.elements[10],-face*arm.elements[2])
  arm.multiply(joint.makeRotationY(face*(turn-.96)*weight))
  bones[i].toArray(rows,offset)
  bones[i+2].toArray(rows,offset+32)
}

function arms(person,body,state,stride,t,seated){
  const {style,role,umbrella,grip}=person
  const phone=style===1||style===4,bag=style===11||style===12||style===3
  const {fitted,rhythm,height,width,step,chat,order}=state
  const photo=smoothstep(state.photo,0,1)
  const beat=sin(t*2.4+rhythm),wave=cos(t*4.6+rhythm)
  // A quilted cuff takes about twice the room of a cotton sleeve.
  // Give the bag its own clearance over the flared skirt.
  const ease=state.season?.099:style===11?.07:style===0||style===3?.021:.042
  const run=role==='runner'||person.responding?step.pulse:0
  for(let i=0;i<2;i++){
    const side=i?1:-1
    const x=(fitted?.159:.179)*side
    base.set(x,.472,0).applyMatrix4(body)
    if(role==='courier')tip.set(.244*side/width,1.098/height,-.47/width)
    else if(i&&(umbrella||grip)){
      if(umbrella)bones[13].makeRotationFromEuler(angles.set(.243,0,.118)).setPosition(.182,1.207,-.292)
      else bones[13].makeScale(1/width,1/height,1/width).setPosition(.245/width,1.34/height,-.37/width)
      tip.set(.014,-.024,.061).applyMatrix4(bones[13])
      limb(9,.292,1,.23)
      continue
    }else if(role==='vendor'){
      const prep=.5+.5*sin(2.84*t+rhythm+i)
      tip.set((.165-.057*prep)*side+.049*beat,1.026+.118*prep,-.283-.131*prep)
      if(i)tip.y+=chat*(.067+.039*beat)
    }else if(!i&&phone){
      const hand=mid.set(0,.38,-.017).applyMatrix4(body)
      const carry=.612*(1-photo)
      const lift=seated?hand.y+.031:1.267+.239*photo-.137*chat+carry*(hand.y-1.283)
      tip.set(-.102+.013*beat+.067*photo+carry*hand.x,lift+.008*wave,-.395+.014*beat-.064*photo+.077*chat)
    }else if(seated){
      const along=.061*sin(rhythm+.6)+side*.068*cos(rhythm*3)
      tip.set(.009*side,-.313+along,-.106+.004*beat).applyMatrix4(bones[2+i])
    }else if(!i&&bag)tip.set(-.268-(style===11?.059:ease*.346)+.008*beat,.806+.026*stride*stride,-.048+.112*stride)
    else{
      // Rotate the upper arm and forearm in sequence. Solving the relaxed
      // hand as a fixed point made the elbow flare every time the hips fell.
      const swing=side*stride*(.269+.061*cos(rhythm)+.182*run)
      const drop=.118+ease+.044*run+.014*beat
      const angle=-.142+.046*step.pulse-.316*run+swing
      const elbow=.304+.082*sin(rhythm)+.896*run+.257*swing
      joint.makeRotationFromEuler(angles.set(angle,.048*side,drop*side)).setPosition(x,.472,0)
      bones[8+i].multiplyMatrices(body,joint)
      joint.makeRotationFromEuler(angles.set(elbow,side*(.129-.072*run),(-.091+ease*.55)*side)).setPosition(0,-.292,0)
      bones[10+i].multiplyMatrices(bones[8+i],joint)
      if(i&&chat+order>.001){
        const reach=.5+.5*cos(t*1.03+rhythm)
        tip.set(.198+.053*beat,1.082+.106*reach,-.251-.236*reach)
        tip.lerp(mid.set(.196+.076*wave,1.141+.082*beat,-.381+.057*wave),chat/(chat+order))
        limb(9,.292,side,.292,min(1,chat+order))
      }
      continue
    }
    limb(8+i,.292,side,role==='courier'?.302:.292)
    if(!i&&phone)phoneGrip(body,photo)
    if(role==='courier'){
      bones[10+i].multiply(joint.makeRotationY(PI*.5*side))
      bones[12+i].copy(bones[10+i]).setPosition(tip)
    }
    if(seated&&(i||!phone))bones[10+i].multiply(joint.makeRotationY(1.16*side))
    if(!i&&(bag||role==='vendor')){
      if(seated)bones[12].makeRotationY(.096).setPosition(-.235,.379/height,-.41)
      else{
        base.set(.004,-.303,-.003).applyMatrix4(bones[10])
        bones[12].makeRotationFromEuler(angles.set(.123*stride,.035*beat,.029*wave)).setPosition(base)
      }
    }
  }
}

export function pose(person,state,t,rows,start){
  const {height,width,rhythm,feet}=state
  const {role,style}=person
  const fall=person.responding?.fall??0,flinch=person.responding?.flinch??0
  const seated=role==='seated',bike=role==='courier'
  const elapsed=state.at===undefined?1:abs(t-state.at)
  const change=min(1,elapsed*7)
  state.at=t
  if(person.dead&&fall===1)t=0
  const chat=state.chat=max(0,min(1,(state.chat??0)+(person.chatUntil>t?change:-change)))
  state.photo=max(0,min(1,(state.photo??0)+(person.photo?1:-1)*elapsed*2.08))
  const order=state.order=max(0,min(1,(state.order??0)+(person.ordering?change:-change)))
  const speed=person.carried||bike?0:person.speed??0,step=state.step
  const phase=state.phase=cadence(state,person,elapsed,speed)
  const wave=phase*2*PI
  const stride=state.stride=step.pulse*cos(wave-.291)
  const shift=step.pulse*sin(wave-.318)
  const breath=sin(t*2.37+rhythm)*(1-fall)
  const idle=sin(t*.849+rhythm*1.72)*(1-step.pulse)*(1-fall)
  const sway=seated||bike?0:-.019*shift+.017*idle
  let waist
  if(seated||bike)waist=((bike?.749:person.seatHeight)+.083)/height
  else{
    const rise=-cos(2*wave-.63)
    waist=walkingFeet(person,state,sway,
      .916-.024*step.pulse-.063*step.run+step.amplitude*rise+.003*breath,-.112*stride,elapsed)
  }
  // Let the knees buckle before the back reaches the pavement.
  waist-=.088*flinch+.161*sin(PI*fall)+.046*fall
  for(let i=0;i<2;i++){
    const f=feet[i],side=f.side
    if(seated||bike){
      base.set(.084*side,waist,0)
      tip.set((bike?.137:.101)*side/width,bike?.321/height:.089,(bike?-.151:-.458)/width)
    }else{
      base.set(f.hipX,waist,f.hipZ)
      tip.set(f.x,f.y,f.z)
    }
    limb(2+i,.418,side)
    bones[6+i].makeRotationFromEuler(angles.set(seated||bike?0:f.angle,seated||bike?-.071*side:f.yaw,0)).setPosition(tip)
  }
  const stoop=.049*(state.age??0)**2+.017*cos(rhythm)
  const lean=bike?-.16:seated?-.141+.095*sin(rhythm):role==='vendor'?-.112-.039*idle:-.031-.135*step.run-.027*order-stoop
  const roll=.034*shift+.024*idle
  const yaw=.103*stride+.043*idle
  const torso=bones[0].makeRotationFromEuler(angles.set(lean+.012*breath-.28*flinch-.071*fall,yaw,roll)).setPosition(sway,waist,0)
  bones[12].identity()
  bones[13].identity()
  arms(person,torso,state,stride,t,seated)
  const glance=.157*sin(t*.82+rhythm)+.093*idle+.079*sin(.53*t+2.57*rhythm)
  const friend=(person.glance??0)*max(0,sin(t*.874+rhythm))
  state.turn=(state.turn??0)*(1-change)+friend*change
  let look=chat*.061*sin(t*5.74+rhythm)-(1-chat)*(glance+state.turn)
  const pitch=role==='vendor'?-.206-.091*breath:order*(-.176-.093*breath)
  let nod=chat*.067*sin(t*6.41+rhythm)+(1-chat)*pitch*(1-abs(state.turn))
  nod+=(state.hand?.pitch??0)*abs(state.turn)*(1-chat)
  const phone=style===1||style===4
  const focus=phone?(1-chat)*max(0,1-1.61*abs(state.turn)):0
  if(phone){
    tip.setFromMatrixPosition(screenFrame(state.fitted)).applyMatrix4(bones[12])
    axis.subVectors(tip,base.set(0,.697,-.022).applyMatrix4(torso))
    look+=focus*(.78*atan2(-axis.x,-axis.z)-look)
    nod+=focus*(.78*atan2(axis.y,hypot(axis.x,axis.z))-nod)
  }
  joint.makeRotationFromEuler(angles.set(nod-.63*lean+.021*breath,look-.82*yaw,-.74*roll))
  bones[1].multiplyMatrices(torso,joint.setPosition(0,.697,-.022))
  if(phone){
    axis.subVectors(tip,base.set(0,0,-.092).applyMatrix4(bones[1])).normalize()
    const dx=axis.dot(mid.setFromMatrixColumn(bones[1],0))
    const dy=axis.dot(mid.setFromMatrixColumn(bones[1],1))
    state.gazeX=focus*clamp(.012*dx,-.0031,.0031)
    state.gazeY=focus*clamp(.012*dy,-.0033,.0019)-.00096*(1-focus)
  }
  if(fall){
    // One local transform keeps the clothes and carried items on the rig.
    joint.makeRotationX(PI*.5*fall).setPosition(0,.162*fall,-.62*fall)
    for(const bone of bones)bone.premultiply(joint)
  }
  for(let i=0;i<bones.length;i++)bones[i].toArray(rows,start+16*i)
}
