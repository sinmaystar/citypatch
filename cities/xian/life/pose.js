import {Euler,Matrix4,Quaternion,Vector3} from 'three'
import {gait,gaitFoot,footprint,groundPatch,rollSole} from '../../../src/models/actors/rig-gait.js'

const {abs,cos,sin,sqrt,min,max,PI}=Math
const angles=new Euler(0,0,0,'YXZ'),rotation=new Quaternion(),rest=new Quaternion()
const down=new Vector3(0,-1,0),axis=new Vector3(),bend=new Vector3(),mid=new Vector3()
const base=new Vector3(),tip=new Vector3(),joint=new Matrix4()
const bones=Array.from({length:14},()=>new Matrix4())

function aim(bone,from,to,mix){
  rotation.setFromUnitVectors(down,axis.subVectors(to,from).normalize())
  if(mix<1)rotation.slerp(rest.setFromRotationMatrix(bone),1-mix)
  bone.makeRotationFromQuaternion(rotation).setPosition(from)
}

// Aim at the wrist when a palm turns around an independent rail or umbrella.
// Free gestures target the centre of the hand instead.
function limb(i,span,side,end=span,mix=1){
  axis.subVectors(tip,base)
  const distance=min(axis.length(),span+end)
  axis.normalize()
  if(i>=8)bend.set(side*.28,-1,.43)
  else bend.set(side*.07,0,-1)
  bend.addScaledVector(axis,-axis.dot(bend)).normalize()
  const reach=(span*span-end*end+distance*distance)/(2*distance)
  mid.copy(base).addScaledVector(axis,reach).addScaledVector(bend,sqrt(max(0,span*span-reach*reach)))
  aim(bones[i],base,mid,mix)
  aim(bones[i+2],mid,tip,mix)
  if(mix<1)bones[i+2].setPosition(mid.set(0,-span,0).applyMatrix4(bones[i]))
}

function walkingFeet(person,state,height,width,sway,step,phase,waist,twist){
  let limit=Infinity
  const stagger=.027+.035*cos(state.rhythm)
  for(const foot of state.feet){
    const side=foot.side
    gaitFoot(foot,step,phase)
    footprint(foot,side*(.092-.024*step.pulse),-foot.reach+side*stagger*(1-step.pulse),
      -side*(.115-.065*step.pulse),person.x,person.z,-person.yaw,width,width,step.pulse>.24)
    groundPatch(foot,.065*width,-.187*width,person.y,person.floorAt)
    foot.grade*=width/height
    foot.height/=height
    rollSole(foot,.089,.065,-.187)
    foot.hipX=sway+side*.084*cos(twist)
    foot.hipZ=-side*.084*sin(twist)
    const d2=(foot.hipX-foot.x)**2+(foot.hipZ-foot.z)**2
    limit=min(limit,foot.y+sqrt(max(.05,.835**2-d2)))
  }
  // Soften the transition to full leg extension as the heel takes weight.
  const radius=.009+.011*step.pulse
  return min(waist,limit)-max(0,radius-abs(waist-limit))**2/(4*radius)
}

function arms(person,body,state,stride,t,seated){
  const {style,role,umbrella,grip}=person
  const phone=style===1||style===4,bag=style===11||style===12||style===3
  const {fitted,rhythm,height,width,step,chat,order,photo}=state
  const beat=sin(t*2.4+rhythm),wave=cos(t*4.6+rhythm)
  const run=role==='runner'?step.pulse:0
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
    }else if(!i&&phone)tip.set(-.113+.014*beat+.045*photo,seated?.847:1.283+.254*photo,-.369+.016*beat-.022*photo)
    else if(seated){
      const along=.061*sin(rhythm+.6)+side*.068*cos(rhythm*3)
      tip.set(.009*side,-.313+along,-.106+.004*beat).applyMatrix4(bones[2+i])
    }else if(!i&&bag)tip.set(-.268+.008*beat,.806+.026*stride*stride,-.048+.112*stride)
    else{
      // Rotate the upper arm and forearm in sequence. Solving the relaxed
      // hand as a fixed point made the elbow flare every time the hips fell.
      const swing=side*stride*(.269+.061*cos(rhythm)+.182*run)
      const drop=.118+.044*run+.014*beat
      const angle=-.142+.046*step.pulse-.316*run+swing
      const elbow=.304+.082*sin(rhythm)+.896*run+.257*swing
      joint.makeRotationFromEuler(angles.set(angle,.048*side,drop*side)).setPosition(x,.472,0)
      bones[8+i].multiplyMatrices(body,joint)
      joint.makeRotationFromEuler(angles.set(elbow,side*(.129+.234*run),-.091*side)).setPosition(0,-.292,0)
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
    if(!i&&phone&&!seated)bones[10].multiply(joint.makeRotationY(.398-.431*photo))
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
  const seated=role==='seated',bike=role==='courier'
  const elapsed=state.at===undefined?1:abs(t-state.at)
  const change=min(1,elapsed*7)
  state.at=t
  const chat=state.chat=max(0,min(1,(state.chat??0)+(person.chatUntil>t?change:-change)))
  const photo=state.photo=max(0,min(1,(state.photo??0)+(person.photo?1:-1)*elapsed*2.08))
  const order=state.order=max(0,min(1,(state.order??0)+(person.ordering?change:-change)))
  const step=gait(state.step,person.carried||bike?0:person.speed??0,0,width,true)
  // Shorter legs turn over faster for a companion matching an adult's pace.
  let phase=person.phase??0
  if(state.child)phase=state.phase=state.phase===undefined?phase:(state.phase+step.hz*elapsed)%1
  const wave=phase*2*PI
  const stride=step.pulse*cos(wave-.291)
  const shift=step.pulse*sin(wave-.318)
  const breath=sin(t*2.37+rhythm)
  const idle=sin(t*.849+rhythm*1.72)*(1-step.pulse)
  const sway=seated||bike?0:-.019*shift+.017*idle
  let waist
  if(seated||bike)waist=((bike?.749:person.seatHeight)+.083)/height
  else{
    const rise=-cos(2*wave-.63)
    waist=walkingFeet(person,state,height,width,sway,step,phase,
      .916-.024*step.pulse-.063*step.run+step.amplitude*rise+.003*breath,-.112*stride)
  }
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
  const torso=bones[0].makeRotationFromEuler(angles.set(lean+.012*breath,yaw,roll)).setPosition(sway,waist,0)
  const glance=.157*sin(t*.82+rhythm)+.093*idle+.079*sin(.53*t+2.57*rhythm)
  const friend=(person.glance??0)*max(0,sin(t*.874+rhythm))
  state.turn=(state.turn??0)*(1-change)+friend*change
  const look=chat*.061*sin(t*5.74+rhythm)-(1-chat)*(glance*(1-.78*photo)+state.turn-.142*photo)
  const pitch=style===1||style===4?-.516+.485*photo:role==='vendor'?-.206-.091*breath:order*(-.176-.093*breath)
  const nod=chat*.067*sin(t*6.41+rhythm)+(1-chat)*pitch*(1-abs(state.turn))
  joint.makeRotationFromEuler(angles.set(nod-.63*lean+.021*breath,look-.82*yaw,-.74*roll))
  bones[1].multiplyMatrices(torso,joint.setPosition(0,.697,-.022))
  bones[12].identity()
  bones[13].identity()
  arms(person,torso,state,stride,t,seated)
  for(let i=0;i<bones.length;i++)bones[i].toArray(rows,start+16*i)
}
