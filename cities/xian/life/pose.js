import {Euler,Matrix4,Quaternion,Vector3} from 'three'
import {gait,gaitFoot,footprint,groundPatch,rollSole} from '../../../src/models/actors/rig-gait.js'

const {cos,sin,sqrt,min,max,PI}=Math
const angles=new Euler(0,0,0,'YXZ'),rotation=new Quaternion()
const down=new Vector3(0,-1,0),axis=new Vector3(),bend=new Vector3(),mid=new Vector3()
const base=new Vector3(),tip=new Vector3(),joint=new Matrix4()
const bones=Array.from({length:14},()=>new Matrix4())

// Resolve a pair of equal-length bones. The bend direction places the knee in
// front of the ankle and the elbow behind the wrist, including on a seat.
function limb(i,span,side){
  const arm=i>=8
  axis.subVectors(tip,base)
  const distance=axis.length()
  axis.normalize()
  if(arm)bend.set(side*.38,-.77,.71)
  else bend.set(side*.07,0,-1)
  bend.addScaledVector(axis,-axis.dot(bend)).normalize()
  mid.copy(base).lerp(tip,.5).addScaledVector(bend,sqrt(max(0,span*span-distance*distance*.25)))
  bones[i].makeRotationFromQuaternion(rotation.setFromUnitVectors(down,axis.subVectors(mid,base).normalize())).setPosition(base)
  bones[i+2].makeRotationFromQuaternion(rotation.setFromUnitVectors(down,axis.subVectors(tip,mid).normalize())).setPosition(mid)
}

function walkingFeet(person,state,height,width,sway,step,waist){
  for(const foot of state.feet){
    const side=foot.side
    gaitFoot(foot,step,person.phase??0)
    footprint(foot,side*(.092-.024*step.pulse),-foot.reach+side*.022*(1-step.pulse),
      -.084*side,person.x,person.z,-person.yaw,width,width,step.pulse>.24)
    groundPatch(foot,.065*width,-.187*width,person.y,person.floorAt)
    foot.grade*=width/height
    foot.height/=height
    rollSole(foot,.089,.065,-.187)
    const across=sway+side*.084-foot.x
    waist=min(waist,foot.y+sqrt(max(.05,.835**2-across**2-foot.z**2)))
  }
  return waist
}

function arms(person,body,state,walk,t,chat,seated){
  const {style,role,umbrella}=person
  const phone=style===1||style===4,shopper=style===11||style===12||style===3
  const {fitted,rhythm,height,width}=state
  const beat=sin(t*2.4+rhythm),wave=cos(t*4.6+rhythm)
  for(let i=0;i<2;i++){
    const side=i?1:-1
    base.set((fitted?.159:.179)*side,.472,0).applyMatrix4(body)
    if(role==='courier')tip.set(.244*side/width,1.098/height,-.47/width)
    else if(i&&umbrella)tip.set(.195,1.207,-.289)
    else if(i&&chat)tip.set(.201+.095*wave,1.16+.067*beat,-.394+.069*wave)
    else if(i&&person.ordering){
      const reach=.5+.5*cos(t*1.03+rhythm)
      tip.set(.204+.057*beat,1.086+.095*reach,-.194-.284*reach)
    }
    else if(role==='vendor'){
      const prep=.5+.5*sin(3.1*t+rhythm+i)
      tip.set(.162*side+.076*beat,1.046+.065*prep,-.359-.073*prep)
    }else if(!i&&phone)tip.set(-.107,seated?.851:1.271,-.357+.013*beat)
    else if(seated)tip.set(.12*side,.652+.016*beat,-.303)
    else if(!i&&shopper)tip.set(-.274,.812+.021*beat,-.032-.12*walk)
    else if(role==='runner')tip.set(.183*side,1.148+side*.119*walk,-.271+side*.205*walk)
    else tip.set(.247*side,.827+.041*walk*walk+.009*beat,-.048+side*.183*walk)
    limb(8+i,.292,side)
    if(!i){
      if(seated&&shopper)bones[12].makeRotationY(.096).setPosition(-.235,.379/height,-.41)
      else if(shopper||role==='vendor'){
        base.set(0,-.299,0).applyMatrix4(bones[10])
        bones[12].makeRotationX(.131*walk).setPosition(base)
      }else bones[12].identity()
    }
    if(i&&umbrella)bones[13].makeRotationZ(.142).setPosition(tip)
    else if(i)bones[13].identity()
  }
}

export function pose(person,state,t,rows,start){
  const {height,width,rhythm,feet}=state
  const {role,style}=person
  const seated=role==='seated',bike=role==='courier',chat=person.chatUntil>t
  const step=gait(state.step,person.carried?0:person.speed??0,0,width,true)
  const wave=(person.phase??0)*2*PI
  const walk=-step.pulse*cos(wave-.38)
  const breath=sin(t*2.37+rhythm)
  const sway=seated||bike?0:.021*walk+.008*breath
  let waist
  if(seated||bike)waist=((bike?.749:person.seatHeight)+.083)/height
  else waist=walkingFeet(person,state,height,width,sway,step,
    .912-.026*step.pulse-.058*step.run+step.amplitude*sin(2*wave)+.003*breath)
  for(let i=0;i<2;i++){
    const f=feet[i],side=f.side
    base.set(sway+.084*side,waist,0)
    if(seated||bike)tip.set((bike?.137:.101)*side/width,(bike?.321:.089)/height,(bike?-.151:-.458)/width)
    else tip.set(f.x,f.y,f.z)
    limb(2+i,.418,side)
    bones[6+i].makeRotationFromEuler(angles.set(seated||bike?0:f.angle,seated||bike?-.071*side:f.yaw,0)).setPosition(tip)
  }
  const lean=bike?-.16:seated?-.103:role==='vendor'?-.098:-.022-.145*step.run
  const torso=bones[0].makeRotationFromEuler(angles.set(lean+.014*breath,-.091*walk,.028*walk+.012*breath)).setPosition(sway,waist,0)
  const look=chat?.074*sin(t*5.74+rhythm):-.178*sin(t*.87+rhythm)
  const pitch=chat?.062*sin(t*6.41+rhythm):style===1||style===4?-.384:
    person.ordering?-.159-.131*breath:role==='vendor'?-.157:0
  joint.makeRotationFromEuler(angles.set(pitch-.71*lean+.024*breath,look+.064*walk,-.026*walk))
  bones[1].multiplyMatrices(torso,joint.setPosition(0,.697,-.022))
  arms(person,torso,state,walk,t,chat,seated)
  for(let i=0;i<bones.length;i++)bones[i].toArray(rows,start+16*i)
}
