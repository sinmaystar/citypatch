import * as T from 'three'
import {gait,gaitFoot,footprint,rollSole,groundPatch} from '../../../src/models/actors/rig-gait.js'
import {umbrellaArm} from './people-canopy.js'
import {twill} from '../../../src/models/actors/gear-weave.js'
import {complexion} from '../../../src/models/actors/rig-portrait-atlas.js'
import {hotelPose,teaPose} from './people-raffles-pose.js'
import {squarePose} from './people-square-pose.js'
import {phoneScreen} from '../../../src/models/people/visitors.js'
import {identity,relief,cheeks} from '../../../src/models/people/expression.js'
import {closeShadows} from '../../../src/models/actors/gear-dermis.js'
import {lawnGuest} from './people-lawn.js'
import {deskPose,kitchenPose} from './people-inn.js'
import {readingPose} from '../../../src/models/people/reading.js'
import {walkMesh} from '../../../src/models/people/model.js'
import {skinFrame} from '../../../src/models/people/arms.js'

const {max,min,sin,cos,PI:pi}=Math,{smoothstep,clamp}=T.MathUtils
const tau=pi*2,boneCount=14,woundSlot=4*boneCount+9,stride=woundSlot+2
const rgb=new T.Color(),part=new T.Matrix4(),root=new T.Object3D()
const bones=Array.from({length:boneCount},()=>new T.Matrix4()),angles=new T.Euler()
const axis=new T.Vector3()
const shoulder=new T.Vector3(),elbowPoint=new T.Vector3(),aim=new T.Vector3(),rest=new T.Vector3()
const down=new T.Vector3(0,-1,0),jointRotation=new T.Quaternion()
function anchor(m,base,tip){
  jointRotation.setFromUnitVectors(down,axis.subVectors(tip,base).normalize())
  m.makeRotationFromQuaternion(jointRotation).setPosition(base)
}
const handPos=new T.Vector3(),toolPos=new T.Vector3(),mouth=new T.Vector3(),dish=new T.Vector3()
function workingArm(i,torso,fitted,target,lower=.291){
  const s=i?1:-1
  shoulder.set((fitted?.159:.179)*s,.472,0).applyMatrix4(torso)
  aim.subVectors(target,shoulder)
  const d=aim.length(),len=min(.58,d)
  aim.normalize()
  axis.set(s*.49,-1,.295)
  axis.addScaledVector(aim,-axis.dot(aim)).normalize()
  const root=(.292**2-lower**2+len*len)/(2*len)
  elbowPoint.copy(shoulder).addScaledVector(aim,root).addScaledVector(axis,Math.sqrt(max(.001,.292**2-root**2)))
  anchor(bones[8+i],shoulder,elbowPoint)
  anchor(bones[10+i],elbowPoint,target)
  handPos.set(0,-.301,0).applyMatrix4(bones[10+i])
}
// Seated river travellers share the ferry's bank and pitch. Keep their
// pelvis fixed on the seat while the head and shoulders absorb shorter
// motions. The skipper grips the moving wheel instead of a fixed pose.
const anklePoint=new T.Vector3(),wristX=new T.Vector3(),wristY=new T.Vector3(),wristZ=new T.Vector3()
const woundRow=new Float32Array(stride*4),inverse=new T.Matrix4()
const woundJoints={'head':1,'left-arm':8,'right-arm':9,'left-leg':2,'right-leg':3,'legs':2}

function responseRoot(p){
 const {fall,fallAngle,rise}=p.response
 if(!fall){root.position.y+=rise;return}
 axis.set(-cos(fallAngle),0,-sin(fallAngle))
 root.quaternion.multiply(jointRotation.setFromAxisAngle(axis,1.54*fall))
 const reference=(joint,x,y,z,radius)=>{
    axis.set(x,y,z).applyMatrix4(bones[joint]).multiply(root.scale).applyQuaternion(root.quaternion)
    return radius-axis.y
 }
 const lift=max(0,reference(0,0,.28,0,.121),reference(1,0,.024,-.04,.133),
   reference(6,0,-.071,-.08,.019),reference(7,0,-.071,-.08,.019),
   reference(10,0,-.295,0,.041),reference(11,0,-.295,0,.041))
 root.position.y+=lift*fall+rise
}

export function woundAt(p,event,t,lens,radius,damage){
 pose(woundRow,0,p,t,lens)
 root.position.set(p.x,p.y,p.z)
 root.rotation.set(0,-p.yaw,0,'YXZ')
 root.scale.set(p.width,p.height,.5*(p.height+p.width))
 if(p.response)responseRoot(p)
 root.updateMatrix()
 inverse.copy(root.matrix).invert()
 const point=new T.Vector3().copy(event.position).applyMatrix4(inverse)
 let joint=woundJoints[event.part]??0
 if((joint===2||joint===3)&&point.y<.49*p.height)joint+=2
 if((joint===8||joint===9)&&point.y<1.105*p.height)joint+=2
 inverse.premultiply(part.copy(bones[joint]).invert())
 const normal=new T.Vector3().copy(event.normal).transformDirection(inverse)
 point.applyMatrix4(part)
 return {point,normal,joint,radius,damage,part:event.part}
}
function ferryPose(w,t){
 const driver=w.role==='driver',captain=w.role==='captain'||driver,fitted=w.fitted||w.style===3||w.style===16
 const a=t*(.891+.233*w.variation)+w.rhythm
 const depth=.5*(w.width+w.height),breathe=sin(a*1.822),lean=sin(a*.63)
 const h=(w.seatHeight+.091)/w.height
 const train=w.role==='seated'
 const motion=w.seatMotion
 const turn=motion?motion.turn(w,lean):captain?-.086*w.steer:(train?.059:.129)*lean+.046*w.lookSide
 const posture=(motion?motion.posture(w,lean):w.cafe?-.125+.071*lean:driver?.014:captain?-.075:train?-.089+.04*lean:.065+.054*lean-.141*w.variation)-.386*w.pitch
 const body=bones[0].makeRotationFromEuler(angles.set(posture,turn,.016*breathe-w.bank*.413,'YXZ')).setPosition(0,h,0)
 const look=motion?motion.look(w):w.bench&&w.companion?w.lookSide*(.403+.271*sin(a*.697)):w.cafe?w.lookSide*(.176*sin(a*.746)+.403*smoothstep(sin(a*.61),.337,.961)):driver?.118*sin(a*1.04)-w.steer*.342+.171*smoothstep(cos(a*.878),.63,.959)*sin(a*.676):captain?.134*sin(a*.923)-w.steer*.262:w.lookSide*(train?.279*sin(a*.673):.394+.486*sin(a*.673))+.197*sin(a*.939)
 const scan=sin(a*1.5+.81)+(w.cafe?.88*w.listen*sin(a*6.14):0)
 part.makeRotationFromEuler(angles.set(motion?motion.pitch(w,breathe,posture):.034*breathe+.077*scan-posture*.68,look-turn,-.048*lean-w.bank*.366,'YXZ'))
 bones[1].multiplyMatrices(body,part.setPosition(0,.697,-.022))
 bones[12].identity();bones[13].identity()
 for(let i=0;i<2;i++){
   const s=i?1:-1,x=s*.084
   // On a high cushioned bench the heel lifts while the forefoot
   // still bears some weight. Keep the knees above the seat lip.
   const ankle=w.highSeat?.149/w.height:.089
   const k=w.highSeat?min(ankle+.411,.566/w.height):min(ankle+.416,.483+.023*w.variation+s*.012)
   const hip=Math.acos(clamp((h-k)/.418,-1,1))
   const shin=-Math.acos(clamp((k-ankle)/.418,-1,1))
   const z=-.418*sin(hip)
   bones[2+i].makeRotationX(hip).setPosition(x,h,0)
   bones[4+i].makeRotationX(shin).setPosition(x,k,z)
   bones[6+i].makeRotationY(-s*.12).setPosition(x,ankle,z-.418*sin(shin))
   motion?.legs(w,i,bones,{s,x,z,h,k,hip,shin,ankle})
   if(w.highSeat)bones[6+i].makeRotationFromEuler(angles.set(-.323,-s*.12,0,'YXZ')).setPosition(x,ankle,z-.418*sin(shin))
   if(driver){
      const reach=min(.622,max(.395,.908-.981*w.seatHeight))+(i?.019:-.016)
      hipsPoint.set(x,h,0);anklePoint.set(x,.087,-reach/depth)
      aim.subVectors(anklePoint,hipsPoint)
      const len=aim.length()
      aim.normalize()
      axis.set(s*.107,-aim.z,aim.y).normalize()
      knee.copy(hipsPoint).lerp(anklePoint,.5).addScaledVector(axis,Math.sqrt(max(.00001,.418**2-len*len*.25)))
      anchor(bones[2+i],hipsPoint,knee);anchor(bones[4+i],knee,anklePoint)
      bones[6+i].makeRotationX(.25).setPosition(anklePoint)
   }
   if(captain){
      const angle=w.steer+s*.237,r=w.wheelR??.203,tilt=w.wheelTilt??0
      rest.set(s*r*cos(angle)/w.width,(w.seatHeight+(w.wheelY??.414)+s*r*sin(angle)*cos(tilt))/w.height,((w.wheelZ??-.468)-s*r*sin(angle)*sin(tilt))/depth)
   }else{
      const lookAt=s===w.lookSide?smoothstep(sin(.767*a),.764,.976):0
      const crossed=w.variation>.615
      rest.set(s*(crossed?.051:.118+.026*lean),.605+.014*breathe+(crossed&&i?.052:0),-.274+.037*scan)
      mouth.set(s*.062,-.04,-.12).applyMatrix4(bones[1])
      if(motion){
        motion.arm(w,h,s,lean,breathe,rest)
      }else if(w.highSeat){
        rest.set(s*(.113+.009*lean),h+.087+.003*breathe-.023*i,-.237+.019*scan)
        rest.lerp(mouth,.832*lookAt)
      }else if(w.cafe){
        const primary=s===w.lookSide
        const talk=w.chat*(primary?.49+.51*sin(3.72*a):.29*smoothstep(scan,.02,.83))
        // Let an off hand rest on a thigh. Bring it round the edge of
        // the tabletop before reaching to it, never through the wood.
        const low=!primary&&w.variation<.81
        if(low)rest.set(s*(.122+.026*lean),h+.102+.014*breathe,-.239+.029*scan)
        else{
          const rim=.817+.009*breathe-.007*lean
          rest.set(s*(.203+.029*scan-.037*talk),(rim+.171*talk)/w.height,-(.387+.026*lean-.091*talk)/depth)
          if(primary&&w.variation>.629)rest.lerp(mouth,w.listen*(.766+.034*lean))
        }
      }else rest.lerp(mouth,lookAt)
   }
   workingArm(i,body,fitted,rest)
   if(w.detail&&motion?.fingers(w))motion.palm(w,i,bones,workingArm,body,fitted,rest)
   if(driver){
      const ang=w.steer+s*.237,tilt=w.wheelTilt??0
      wristZ.set(sin(ang)/w.width,-cos(ang)*cos(tilt)/w.height,cos(ang)*sin(tilt)/depth).normalize()
      wristY.subVectors(elbowPoint,rest).normalize()
      wristX.crossVectors(wristY,wristZ).normalize()
      wristY.crossVectors(wristZ,wristX)
      bones[12+i].makeBasis(wristX,wristY,wristZ).setPosition(rest)
   }
   if(w.style===3&&i===0)bones[12].makeRotationY(.104*lean).setPosition(-.199,.394,-.243)
 }
}
function marketPose(w,t){
 if(w.role==='tea'){
    ferryPose(w,t)
    teaPose(w,t,bones,workingArm)
    return
 }
 if(w.role==='voyager'||w.role==='captain'||w.role==='driver'||w.role==='seated')return ferryPose(w,t)
 const {style,rhythm,attention,variation}=w
 const seated=w.role==='diner',fitted=style===8||style===10||style===11||style===14
 const vendor=w.role==='vendor'||w.role==='host'
 const a=t*(1.104+variation*.48)+rhythm,breath=sin(a*1.821),pulse=sin(a*.649)
 const lift=smoothstep(sin(.88*a),.197,.959)*(1-attention)
 const waist=seated?.455/w.height:.901+.004*breath
 const turn=(seated?.054:vendor?.143:.093)*sin(a*.569)
 const tilt=seated?-.085-.093*lift:vendor?-.076-.043*lift:-.039-.086*lift
 const torso=bones[0].makeRotationFromEuler(angles.set(tilt,turn,.012*breath,'YXZ'))
    .setPosition(seated?0:.023*pulse,waist,0)
 const nod=.031*sin(3.944*a)+.027*breath
 const pitch=(seated?-.229+.118*lift:vendor?-.277*lift:-.193-.139*lift)*(1-attention)
 part.makeRotationFromEuler(angles.set(nod+pitch,.157*sin(a*.88)+attention*w.glance,-.034*pulse,'YXZ'))
 bones[1].multiplyMatrices(torso,part.setPosition(0,.697,-.022))
 for(let i=0;i<2;i++){
   const s=i?1:-1
   const k=seated?.47+.018*variation:.494
   const ankle=.087/w.height
   const x=s*.084,z=s*(.041+.091*variation)
   const swing=seated?0:Math.atan2(-z,waist-ankle)
   const knee=seated?Math.acos((waist-k)/.418):swing+Math.acos(clamp(Math.hypot(waist-ankle,z)/.836,0,1))
   const calf=seated?-Math.acos(clamp((k-ankle)/.418,0,1)):2*swing-knee
   const offset=seated?0:.023*pulse
   bones[2+i].makeRotationX(knee).setPosition(x+offset,waist,0)
   const py=waist-.418*cos(knee),pz=-.418*sin(knee)
   bones[4+i].makeRotationX(calf).setPosition(x+offset,py,pz)
   bones[6+i].makeRotationY(-s*.117).setPosition(x+offset,py-.418*cos(calf),pz-.418*sin(calf))
   if(seated){
     const eating=s!==w.chair
     if(eating){
       const depthScale=w.width*.5+w.height*.5
       mouth.set(0,-.065,-.118).applyMatrix4(bones[1])
       dish.set(s*.061/w.width,.725/w.height,-.403/depthScale)
       bones[13].identity().setPosition(dish)
       toolPos.copy(dish).add(aim.set(.018*sin(a*3),.088,.027*pulse)).lerp(mouth,lift)
       rest.set(s*(.082+.043*(1-lift)),.084-.108*lift,-.016+.021*breath).add(toolPos)
       rest.z-=lift*.103
     }else rest.set(s*.238/w.width,.832/w.height,-.354/(w.width*.5+w.height*.5)+.012*breath)
     workingArm(i,torso,fitted,rest)
     if(eating){
        anchor(bones[12],handPos,toolPos)
        const tip=clamp(handPos.distanceTo(toolPos)/.142,.91,1.12)
        bones[12].scale(aim.set(1,tip,1))
     }
   }else if(vendor){
     const act=(s>0?lift:smoothstep(sin(.88*a+.52),.166,.95))*(1-attention*.644)
     const reach=w.sorting?.127*act:0
     rest.set(s*(.197-.083*act),1.058+.157*act+reach+.038*breath,-.233-.156*act)
     workingArm(i,torso,fitted,rest)
     if(i)bones[12].makeRotationFromEuler(angles.set(.092*breath,.118*pulse,-.157)).setPosition(handPos)
   }else{
     rest.set(s>0?.173-.05*lift:-.271,s>0?.979+.143*lift:.817+.016*breath,s>0?-.272-.17*lift:-.077)
     workingArm(i,torso,fitted,rest)
     if(!i)bones[12].makeRotationFromEuler(angles.set(.044*pulse,.184*breath,.041*pulse)).setPosition(handPos)
   }
 }
}
const clothes=[
 [0xe3e3da,0xc7dae1,0xa8bdc8,0xa4b0aa,0xc3bec6,0xe8e7e1,0x374757],
 [0xd4b6a7,0xe7d6bd,0xdbdada,0xb07d72,0x8a9b8d,0xb5c5d5,0x8f6d68],
 [0x4a7076,0x567190,0x386399,0x924f44,0xd68439,0x919992,0x394345],
 [0xb8c7d3,0xa3aa9d,0xdfd6c9,0xd0d9d7,0x914f43,0xc8b1a7,0xece9e3],
 [0x496275,0x524a51,0x455040,0x7b725c,0xa55340,0x897069,0xd7d0bf]
]
const tones=[0xc28a68,0xd39877,0xe1ab8b,0xb07451,0xb77d60,0x965a41,0x864f34,0xd2a181,0x70422d,0xe0b096,0x65402f,0xc39779]
const hair=[0x211d1d,0x342823,0x211b1a,0x32251e,0x231d1b,0x42342a,0x251f1e,0x261d1a,0x191718,0x261d1d,0x5e5a55,0x583a30,0x80766a]
const fabrics=[0x374653,0x3c393c,0x444346,0x293340,0x263443,0x605b4d,0x4c5a65,0x82725f,0x47564e]
const trainers=[0xb9b9ad,0xd8d5c9,0x403f3e,0xb2af9f,0x39383a,0xf3f0e6,0x52616e,0x98513e]
const loafers=[0x392d25,0x362928,0x211e20,0x181b20,0x3f3935]
const straps=[0x44372d,0x363336,0x293239,0x624333,0x6c6154,0x344654,0x202628]
const accents=[0x587691,0x62584f,0x376574,0x875249,0x263545,0xc4b89c,0x35454e]

export function swatches(style,rand){
 const choose=a=>a[(rand()*a.length)|0]
 const palette=new Float32Array(8*4)
 const swatch=[0xffffff,choose(tones),choose(hair),choose(clothes[style]||clothes[[0,0,0,0,0,0,4,0,1,2,3,1,4,4,1,0,1,3,1,4,3,1,2,4][style]??0]),choose(fabrics),choose(style===0||style===3?loafers:trainers),choose(straps),choose(accents)]
 for(let i=0;i<swatch.length;i++)rgb.setHex(swatch[i]).toArray(palette,i*4)
 return palette
}

const hipsPoint=new T.Vector3(),knee=new T.Vector3(),ankle=new T.Vector3()
// Both feet share the moving hip centre. Rotate the femur around the
// fixed ankle, instead of translating the entire leg with the torso.
function walkerFeet(p,g,waist,pivot,twist){
  const feet=p.feet??=[{side:-1},{side:1}]
  const scale=.5*(p.width+p.height)
  const c=cos(p.yaw),s=sin(p.yaw)
  const gradeX=(p.slopeX*c+p.slopeZ*s)*p.width/p.height
  const gradeZ=(-p.slopeX*s+p.slopeZ*c)*scale/p.height
  // Release the trailing heel earlier uphill so the pelvis is not
  // yanked down between two different pavement levels.
  const hill=smoothstep(-gradeZ,.026,.154)
  g.street*=1-.877*hill
  waist-=.0165*g.pulse*hill
  let limit=1.35
  for(const f of feet){
    gaitFoot(f,g,p.phase)
    const side=f.side
    const x=side*(.102-.038*g.pulse)
    const stagger=side*(1-g.pulse)*(.014+.034*cos(p.rhythm*1.142))
    footprint(f,x,stagger-f.reach,-side*(.122-.072*g.pulse),p.x,p.z,-p.yaw,
         p.width,scale,p.locked&&g.pulse>.23)
    const sy=sin(f.yaw),cy=cos(f.yaw)
    if(p.detail&&p.floorAt){
       groundPatch(f,.065*scale,-.187*scale,p.y,p.floorAt)
       f.height/=p.height;f.grade*=scale/p.height
    }else{
       f.grade=gradeZ*cy+gradeX*sy
       f.height=f.z*gradeZ+f.x*gradeX
    }
    // The walker already measured the cross slope for this stretch of path.
    f.crossGrade=gradeX*cy-gradeZ*sy
    rollSole(f,.089,.065,-.187)
    f.hipX=pivot+side*.084*cos(twist)
    f.hipZ=-side*.084*sin(twist)
    const free=.16*smoothstep(min(f.flying,1-f.flying),0,.136)
    const reach=Math.sqrt(max(.04,.834**2-(f.hipX-f.x)**2-(f.hipZ-f.z)**2))
    f.ceiling=reach
    limit=min(limit,f.y+reach+free)
  }
  const radius=.005+(.014+.016*g.run)*g.pulse
  const soft=max(0,radius-Math.abs(limit-waist))
  waist=min(waist,limit)-soft*soft/(4*radius)
  for(let i=0;i<2;i++){
    const f=feet[i]
    hipsPoint.set(f.hipX,waist,f.hipZ)
    ankle.set(f.x,max(f.y,waist-f.ceiling),f.z)
    aim.subVectors(ankle,hipsPoint)
    const distance=aim.length()
    aim.normalize()
    axis.set(f.side*.058,0,-1)
    axis.addScaledVector(aim,-axis.dot(aim)).normalize()
    knee.copy(hipsPoint).lerp(ankle,.5).addScaledVector(axis,Math.sqrt(max(0,.418**2-.25*distance**2)))
    anchor(bones[2+i],hipsPoint,knee)
    anchor(bones[4+i],knee,ankle)
    bones[6+i].makeRotationFromEuler(angles.set(f.angle,f.yaw,f.bank,'YXZ')).setPosition(ankle)
  }
  return waist
}
// Use exactly the moving pedals and grips from the playable bicycle.
// These hands, hips and ankles share the frame transform with the wheels.
function riderPose(w,t){
 const {seat:attachment,pedalling}=w.bicycle
 const {position:seat,userData:{rider:{contacts}}}=attachment
 const effort=pedalling.effort,lean=-pedalling.lean-.103
 const torso=bones[0].makeRotationFromEuler(angles.set(lean,-pedalling.corner*.137,.087*effort,'YXZ'))
 torso.setPosition(effort*.026,1.017+.007*Math.abs(effort),seat.z-.004)
 part.makeRotationFromEuler(angles.set(-lean*.873,.084*sin(1.742*t)+w.attention*w.glance*.69,-.041*effort,'YXZ'))
 bones[1].multiplyMatrices(torso,part.setPosition(0,.697,-.04))
 for(let i=0;i<2;i++){
    const s=i?1:-1
    hipsPoint.set(.084*s+.026*effort,1.017,seat.z-.004)
    ankle.copy(contacts.feet[i]).add(seat)
    aim.subVectors(ankle,hipsPoint)
    const length=aim.length()
    aim.normalize()
    axis.set(.092*s,0,-1)
    axis.addScaledVector(aim,-axis.dot(aim)).normalize()
    knee.copy(hipsPoint).lerp(ankle,.5).addScaledVector(axis,Math.sqrt(max(.002,.418**2-.25*length**2)))
    anchor(bones[2+i],hipsPoint,knee)
    anchor(bones[4+i],knee,ankle)
    bones[6+i].makeRotationX(contacts.angles[i]).setPosition(ankle)
    rest.copy(contacts.hands[i]).add(seat)
    workingArm(i,torso,false,rest,.301)
 }
}
export function pose(row,offset,p,t,lens){
 t=p.response?.settledAt??t
 const {phase,speed,style,panic,attention,check}=p
 // Vertex-level blink and face shape controls share unused palette
 // alpha slots. Bones and their texture rows remain independent.
 const beat=t*(.196+.043*sin(p.rhythm*2))+p.rhythm+(p.activity==='portrait'&&!p.fitted?.128:0)
 const cycle=beat%1
 p.palette[3]=p.dead?1:smoothstep(cycle,.226,.241)*(1-smoothstep(cycle,.244,.265))
 // The pair keep their eyes open for the photographer's cue. Preserve
 // each person's own blink rhythm while talking and between requests.
 if(p.activity==='portrait')p.palette[3]*=1-smoothstep(p.gesture||0,.095,.613)
 p.palette[7]=sin(p.rhythm*4.071)
 p.palette[11]=sin(p.rhythm*12.03)
 p.palette[15]=p.rhythm/pi-.913
 const read=p.check||0
 const glance=(p.glance||0)*(p.attention||0)
 // Tiny independent eye movements lead the slower head turn. The same
 // offsets drive both eyes. Never offset the whites, lids or dark lashes.
 const dart=smoothstep(sin(beat*14.18),.43,.76)-smoothstep(sin(beat*11.3),.54,.72)
 p.palette[19]=.00131*dart-.00201*glance-.00121*read
 p.palette[23]=.00049*cos(beat*10.31)-.00105*read
 p.palette[27]=.495*sin(p.phase*tau-.73)*min(1,p.speed)+.137*sin(t*2.82+p.rhythm)
 if(p.role==='picnic')p.chat=smoothstep(sin(t*.897+p.murmur),.196,.921)
 const talking=clamp(+p.chat||0,0,1)
 p.palette[31]=talking*(.271+.412*sin(t*19.63+p.rhythm)+.307*cos(t*24.2))+.046*sin(t*2.16+p.rhythm)
 row[offset+boneCount*16+32]=p.occupancy??1
 row[offset+boneCount*16+33]=p.response?-.17:p.smile??(.101+.086*sin(beat*3.61)+.114*talking+.137*(p.attention||0))
 row[offset+boneCount*16+34]=clamp(p.age??(.18+.615*sin(4.121*p.rhythm)**2),0,.99997)
 row[offset+boneCount*16+35]=p.fitted||style===1||style===3||style===8||style===10||style===11||style===14||style===16||style===18||style===20||style===22?1:0
 // Negative values share the zero (menswear) variant. Only this right
 // hand closes for the Pagoda Street photograph.
 if(p.stance===2&&p.activity==='portrait'&&!p.fitted)row[offset+boneCount*16+35]=-smoothstep(p.gesture||0,.17,.857)
 const wound=p.wound,j=offset+woundSlot*4
 if(wound){
   wound.point.toArray(row,j);row[j+3]=wound.radius
   wound.normal.toArray(row,j+4);row[j+7]=wound.joint+1
 }else row.fill(0,j,j+8)
 if(!p.response&&(p.guestPose||p.role==='picnic'||p.activity||p.role==='tea'||style>=7&&style<24&&style!==22&&p.role!=='shopper'||p.role==='voyager'||p.role==='captain'||p.role==='driver'||p.role==='seated')){
   if(p.gait)p.gait.armPhase=null
   if(p.guestPose)p.guestPose(p,t,bones,workingArm,anchor,elbowPoint)
   else if(p.role==='picnic')lawnGuest(p,t,bones,workingArm,anchor)
   else if(p.bicycle)riderPose(p,t)
   else if(p.activity)squarePose(p,t,bones,workingArm,handPos,lens)
   else marketPose(p,t)
   if(p.kitchen)kitchenPose(p,t,bones,workingArm)
   if(p.merchantPose)p.merchantPose(p,t,bones,workingArm,handPos,anchor)
   for(let i=0;i<boneCount;i++)bones[i].toArray(row,offset+i*16)
   row.set(p.palette,offset+boneCount*16)
   return
 }
 const u=phase*tau
 const g=gait(p.gait??={},p.groundSpeed??speed,0,.5*(p.width+p.height),true)
 const {pulse,run,contact}=g,idle=1-pulse
 const character=sin(1.37*p.rhythm)
 const breath=sin((2.37+.27*character)*t+p.rhythm)
 // Braking can remove the run lead faster than the feet advance.
 // After a whole stride out of view, the wrapped phase is ambiguous.
 const moving=pulse>=.01
 if(moving&&g.armPhase!=null&&t>=g.armTime&&(t-g.armTime)*g.hz<1){
    const advance=(phase-g.armPhase+1)%1*tau
    const limit=.7*advance
    g.armLead+=clamp(run-g.armLead,-limit,limit)
 }else g.armLead=run
 g.armPhase=moving?phase:null
 g.armTime=t
 const swing=u+g.armLead
 const arm=sin(swing-.25)*pulse
 const load=cos(u-pi*contact)*pulse
 const shift=idle*sin((.74+.11*character)*t+p.rhythm)
 const mid=.981*contact-.53*(1-run)
 const bounce=-cos(2*u-tau*mid)
 const response=p.response,flinch=response?.flinch??0,fold=response?.fall??0
 const sitting=response?.sitting??0
 const side=response?.side??0,high=response?.high??0
 const h=.897-.066*run+idle*.028+.0027*breath+g.amplitude*bounce-.123*flinch-.145*fold-sitting*.273
 const tilt=-(p.forwardLean??.027)-.107*run-.075*panic-.043*check+.023*breath*idle-.294*flinch*(response?.front??0)+.249*fold
 const lean=.033*load-.033*shift-.39*flinch*side+.117*fold
 const pivotX=-(.024+.004*character-.013*run)*load+.027*shift
 const strideYaw=(.109+.052*run)*cos(swing-.235)*pulse+.028*shift
 const twist=-(.126-.061*run)*cos(swing-.586)*pulse
 const waist=walkerFeet(p,g,h,pivotX,twist)
 if(fold>0||sitting>0){
    for(let i=0;i<2;i++){
       const s=i?1:-1
       bones[2+i].makeRotationFromEuler(angles.set((i?.36:.91)*fold+.99*sitting,0,s*.19*fold))
          .setPosition(s*.086,h,0)
       part.makeRotationX((i?-.61:-1.29)*fold-1.09*sitting).setPosition(0,-.418,0)
       bones[4+i].multiplyMatrices(bones[2+i],part)
       part.makeRotationFromEuler(angles.set(.33*fold,s*.2*fold,0)).setPosition(0,-.418,0)
       bones[6+i].multiplyMatrices(bones[4+i],part)
    }
 }
 const torso=bones[0].makeRotationFromEuler(angles.set(tilt,strideYaw,lean,'YXZ')).setPosition(pivotX,waist,0)
 const headTurn=(.148+.218*idle)*sin(t*.84+p.rhythm)+.08*sin(t*1.13+p.rhythm*3.4)
 part.makeRotationFromEuler(angles.set(.057*run-.533*check-.102*panic+.032*breath+(p.react||0)-flinch*high*.32+.29*fold,headTurn*(1-check)*(p.bookTalk?.287:1)+p.glance*attention-strideYaw*.82,-lean*.72-.16*fold))
 bones[1].multiplyMatrices(torso,part.setPosition(0,.697,-.022))
 for(let i=0;i<2;i++){
    const s=i?1:-1
    if(response&&(flinch>.015||fold>0)){
       const close=s*(side||1)<0
       const reach=fold>0?s*(.426+.123*fold):s*(close?.136:.445)
       rest.set(reach,waist+.16+flinch*(close?.23+.145*high:.074)-.195*fold,
          -.079-.24*flinch+(i?.215:-.16)*fold)
       workingArm(i,torso,p.fitted||style===1||style===3,rest)
       bones[12+i].makeRotationFromEuler(angles.set(fold*.21,0,s*.31*fold)).setPosition(handPos)
       continue
    }
    // The walking arm follows the opposite foot. Runners hold the elbow
    // bent. The commuter's bag stays plumb while the wrist swings freely.
    if(!i&&p.role==='shopper'){
       // Decouple the paper carrier's swing from forearm rotation.
       // Its two loops meet the curled palm at a single attachment.
       const wave=pulse*cos(u-.394)
       rest.set(-.278-.012*breath,.792+.026*breath+.038*wave*wave,-.049+.129*wave)
       workingArm(i,torso,p.fitted,rest)
       bones[12].makeRotationFromEuler(angles.set(.161*pulse*cos(u-.97),.038*breath,-.061)).setPosition(handPos)
       continue
    }
    if(p.bookTalk===s){
       const point=p.bookWrist||0
       const flourish=.186*sin(5.72*t+p.rhythm)*point
       rest.set(s*(.246-.063*point+.267*flourish),.804+.016*breath+.464*point+.214*flourish,-.067-.372*point+.257*flourish)
       workingArm(i,torso,false,rest,.301)
       continue
    }
    if(i&&p.bag){
       rest.set(p.bag.x,p.bag.y,p.bag.z)
       const slim=style===1||style===3||style===22
       workingArm(1,torso,slim,rest,p.detail?.319:.3)
       if(p.detail){
          // The grip axis is the horizontal pull bar. Aim the wrist
          // at the elbow in the perpendicular plane, not at the floor.
          wristZ.set(1,0,0)
          wristY.subVectors(elbowPoint,rest);wristY.x=0;wristY.normalize()
          wristX.crossVectors(wristY,wristZ)
          bones[13].makeBasis(wristX,wristY,wristZ).setPosition(rest)
       }
       continue
    }
    if(i&&p.dog){
       rest.set(.291+.023*arm,.964+.039*breath,-.236+.041*arm)
       workingArm(1,torso,false,rest,.301)
       continue
    }
    if(i&&p.role==='commuter'&&p.grip){
       const depth=.5*(p.width+p.height)
       rest.set(.245/p.width,1.34/p.height,-.37/depth)
       if(p.detail){
         bones[13].makeScale(1/p.width,1/p.height,1/depth).setPosition(rest)
         rest.set(.26/p.width,1.323/p.height,-.305/depth)
         workingArm(i,torso,style===1||style===3,rest,.229)
       }else workingArm(i,torso,style===1||style===3,rest)
       continue
    }
    if(p.armPose){
       p.armPose(i,t+p.rhythm,breath,torso,bones,anchor)
       continue
    }
    const hand=i===0&&style===3,phone=i===0?check:0
    const scope=1+.096*character+.041*s
    const swingArm=s*pulse*cos(swing-.087)*(hand?.127:.315+.088*run)*scope*(1-.98*phone)
    const bias=(.206-.262*run)*pulse*(1-phone)*(hand?.38:1)
    const forward=swingArm-.152-.218*run+.954*phone+bias
    const drop=hand?.164:.134+.091*run+.091*panic+.016*breath
    const shoulderX=(p.fitted||style===1||style===3||style===22?.159:.179)*s
    part.makeRotationFromEuler(angles.set(forward,s*.063,s*drop,"YXZ")).setPosition(shoulderX,.472+s*.004*arm,-s*.013*arm)
    const armRoot=bones[8+i].multiplyMatrices(torso,part)
    const elbow=.303+(hand?.013:1.313*run)+1.114*phone+.022*breath*idle+.169*panic+
      s*pulse*cos(swing-.276)*(.217-.166*run)*(1-.98*phone)*(hand?.318:1)
    // Tuck a runner's forearm across the chest only after the hand
    // has passed the waist. In the back swing it clears the belt.
    const lead=smoothstep(swingArm,-.084,.386)
    const turn=.109+run*(-.113+.309*lead)+.221*phone
    const roll=-.141+run*(.116-.087*lead)
    part.makeRotationFromEuler(angles.set(elbow,s*turn,roll*s,"YXZ")).setPosition(0,-.292,0)
    const fore=bones[10+i].multiplyMatrices(armRoot,part)
    if(i&&p.parasol?.carry)umbrellaArm(p,t,torso,waist,bones,workingArm)
    if(hand){
      axis.set(-.013,-.323,.012).applyMatrix4(fore)
      bones[12].makeRotationX(.092*arm+.034*breath).setPosition(axis)
    }
 }
 if(p.role==='desk')deskPose(p,t,bones,workingArm)
 else if(!response&&style===31)readingPose(p,t,bones,workingArm)
 else if(!response&&style>=24)hotelPose(p,t,bones,workingArm)
 if(p.merchantPose)p.merchantPose(p,t,bones,workingArm,handPos,anchor)
 for(let i=0;i<boneCount;i++)bones[i].toArray(row,offset+i*16)
 row.set(p.palette,offset+boneCount*16)
}

const loadRig=`
uniform highp sampler2D districtRigs;
attribute vec2 jointID;
attribute vec4 link;
attribute float swatch;
mat4 jointAt(float j) {
  int i=int(j)*4;
  return mat4(texelFetch(districtRigs,ivec2(i,gl_InstanceID),0),
    texelFetch(districtRigs,ivec2(i+1,gl_InstanceID),0),
    texelFetch(districtRigs,ivec2(i+2,gl_InstanceID),0),
    texelFetch(districtRigs,ivec2(i+3,gl_InstanceID),0));
}
${skinFrame}
`
function citizenBatch(scene,style,limit,middle=false,metro=false,pole=false,{spectra,stageCue}={},wardrobe){
 const detail=style!==5&&!middle
 const data=new Float32Array(limit*stride*4)
 const texture=new T.DataTexture(data,stride,limit,T.RGBAFormat,T.FloatType),clock={value:0}
 texture.needsUpdate=true;texture.name='Street walkers • bones & wardrobe'
 const cloth=new T.MeshPhongMaterial({vertexColors:true,shininess:11,specular:0x11100f})
 if(style!==5)cloth.defines={...cloth.defines,DISTRICT_CLOTH:1}
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 if(style===21)cloth.defines.MARINA_STAGE=1
 if(detail&&(style===18||style===19))cloth.defines.PHONE_VIEW=1
 if(style===30){
   cloth.defines.RAFFLES_TEA=1
   depth.defines={...depth.defines,RAFFLES_TEA:1}
 }
 if(detail){
    cloth.defines.DISTRICT_PORTRAIT=1
    depth.defines={...depth.defines,DISTRICT_PORTRAIT:1}
 }
 for(const material of [cloth,depth]){
   if(style<5&&style!==2)material.defines={...material.defines,STREET_WEAR:1}
   material.onBeforeCompile=shader=>{
     shader.uniforms.districtRigs={value:texture}
     shader.uniforms.visitorClock=clock
     shader.vertexShader=(detail?'attribute vec2 comb; uniform float visitorClock;\n':'')+loadRig+shader.vertexShader
       .replace('void main() {','void main() {\n  mat4 rig=skinFrame();')
       .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=mat3(rig)*objectNormal;')
       .replace('#include <begin_vertex>',`#include <begin_vertex>
       #ifdef RAFFLES_TEA
       if(jointID.x==12.&&swatch==6.){
         // Keep the drink level and cap it at the lower edge of the rim.
         float slope=rig[1].z/max(.63,rig[1].y);
         float drop=max(0.,.042*abs(slope)-.0072);
         float width=clamp(1.+(transformed.z*slope-drop)*6.8,.763,1.029);
         transformed.xz*=width;
         transformed.y+=transformed.z*slope-drop;
       }
       #endif
       if(jointID.x==1.){
         int paletteOffset=${boneCount*4};
         float closeEye=texelFetch(districtRigs,ivec2(paletteOffset,gl_InstanceID),0).a;
         float jaw=texelFetch(districtRigs,ivec2(paletteOffset+1,gl_InstanceID),0).a;
         float brow=texelFetch(districtRigs,ivec2(paletteOffset+2,gl_InstanceID),0).a;
         float face=1.-smoothstep(.09,.116,abs(position.y));
         float temple=smoothstep(.012,.079,-position.y);
         transformed.x*=1.+(.053+.036*temple)*jaw*face;
         transformed.z-=.004*jaw*temple*face;
         transformed.y*=1.+.046*brow*face;
         #ifdef STREET_WEAR
         if(swatch==2.){
            float crown=smoothstep(.054,.137,position.y);
            transformed.x+=.012*jaw*crown;
            transformed.y+=crown*(.007+.009*brow+.074*position.x*jaw);
         }
         #endif
         #ifdef DISTRICT_PORTRAIT
         ${identity}
         if((swatch==1.||comb.x< -1.5&&comb.x> -2.1)&&position.y>0.&&position.z<-.071){
            float iris=1.-smoothstep(.004,.014,position.y);
            float follow=texelFetch(districtRigs,ivec2(paletteOffset+5,gl_InstanceID),0).a;
            transformed.y-=iris*(1.-smoothstep(.008,.015,abs(abs(position.x)-.033)))*(.00022-.523*follow);
         }
         if(swatch==2.&&comb.y>=5.){
           float tint=texelFetch(districtRigs,ivec2(paletteOffset+7,gl_InstanceID),0).a;
           float freeEnd=smoothstep(.441,.996,comb.y-5.);
           vec3 gravity=-vec3(rig[0].y,rig[1].y,rig[2].y);
           transformed+=(gravity+vec3(0.,1.,0.))*(.078*freeEnd);
           transformed.x+=freeEnd*(.0034*clamp(tint,-.35,.63)+.0017*sin(2.83*visitorClock+4.*brow+17.*comb.x));
           transformed.y+=freeEnd*(.0062*jaw+.0043*brow);
           transformed.z+=freeEnd*(.0036*brow+.0014*sin(3.12*visitorClock+32.*comb.x));
         }else if(swatch==2.&&comb.y>=3.){
           float arc=texelFetch(districtRigs,ivec2(paletteOffset+6,gl_InstanceID),0).a;
           arc=arc< -1.?0.:arc;
           float tip=comb.y-3.;
           vec3 gravity=-vec3(rig[0].y,rig[1].y,rig[2].y);
           transformed+=(gravity+vec3(0.,1.,0.))*(.189*tip*tip);
           transformed.x+=tip*tip*.052*arc;
           transformed.z+=tip*.023*abs(arc);
         }
         if(comb.x< -3.4&&comb.x> -3.7){
           float laugh=texelFetch(districtRigs,ivec2(paletteOffset+8,gl_InstanceID),0).g;
           float voice=texelFetch(districtRigs,ivec2(paletteOffset+7,gl_InstanceID),0).a;
           transformed.z+=.016*(1.-smoothstep(.23,.689,laugh+.423*max(voice,0.)));
           transformed.y+=.00024*laugh;
         }
         if(swatch==1.||comb.x< -2.104&&comb.x> -3.2){
           float voice=texelFetch(districtRigs,ivec2(paletteOffset+7,gl_InstanceID),0).a;
           float lower=smoothstep(.066,.092,-position.y)*(1.-smoothstep(-.084,-.027,position.z));
           float speech=smoothstep(.066,.073,-position.y)*smoothstep(.062,.097,-position.z);
           transformed.y-=lower*.00253*(.237+voice)+speech*.00311*max(voice,0.);
           vec4 expression=texelFetch(districtRigs,ivec2(paletteOffset+8,gl_InstanceID),0);
           expression.a=max(expression.a,0.);
           float smile=expression.g;
           float lips=(1.-smoothstep(.008,.024,abs(position.y+.069)))*smoothstep(.063,.084,-position.z);
           float corner=smoothstep(.003,.021,abs(position.x))*(1.-smoothstep(.024,.048,abs(position.x)));
           float xLip=abs(position.x);
           float seam=position.y+mix(.0714,.0677,expression.a)-.00083*sin(149.*xLip);
           transformed.y+=.00043*sin(251.*xLip-.431)*lips*(1.-smoothstep(.012,.029,xLip));
           float rolling=smoothstep(-.0011,.0016,seam)-.5;
           transformed.y-=rolling*.00132*lips*(1.-smoothstep(.096,.587,voice));
           float amount=mix(smile,smoothstep(.051,.961,smile),.286);
           float smileSide=.951+.049*sign(position.x)*jaw;
           float cheeks=smoothstep(.006,.028,xLip)*(1.-smoothstep(.029,.053,xLip));
           float chin=smoothstep(.068,.096,-position.y)*smoothstep(.044,.087,-position.z);
           float part=(1.-smoothstep(.005,.021,xLip))*amount;
           float lipCurl=1.-smoothstep(.006,.017,abs(position.y+mix(.071,.067,expression.a)));
           // Lift the cheeks and upper lip while relaxing the lower jaw.
           // Keep the resting opening small even during conversation.
           transformed.y+=lips*amount*(smileSide*(.00491*cheeks+.00181*corner)+.00141*(1.-smoothstep(.002,.016,xLip)));
           transformed.y+=lipCurl*part*(.00453*rolling+.00119)*smoothstep(.081,.1,-position.z);
           transformed.y-=.00088*chin*amount;
           transformed.z+=.00244*cheeks*lips*amount;
           transformed.y+=.00297*amount*cheeks*(1.-smoothstep(.014,.037,abs(position.y+.038)));
           transformed.z-=smile*.0026*(1.-smoothstep(.008,.024,abs(position.y+.032)))*corner;
           float squint=(1.-smoothstep(.005,.014,abs(position.y+.005)))*smoothstep(.016,.029,xLip)*(1.-smoothstep(.042,.061,xLip));
           transformed.y+=smile*.00143*squint;
           transformed.x*=1.+.117*amount*lips;
           transformed.y+=smile*.00134*(1.-smoothstep(.009,.021,abs(position.y-.019)))*corner;
         }
         #endif
         if(closeEye>0.){
           float eyelid=1.-smoothstep(.005,.0116,abs(position.y));
           eyelid*=smoothstep(.066,.08,-position.z)*(1.-smoothstep(.011,.02,abs(abs(position.x)-.033)));
           float seam=-.00138+.00073*abs(abs(position.x)-.033)*20.;
           #ifdef DISTRICT_PORTRAIT
           if(comb.x< -2.104)eyelid=0.;
           float crossLid=clamp((abs(position.x)-.033)*84.,-1.,1.);
           seam=-.00234+.00139*crossLid*crossLid+.000317*crossLid;
           if(comb.x< -1.5&&comb.x> -2.104){
              // Carry the lashes onto the seam instead of crushing
              // each lash to a subpixel point at the end of a blink.
              bool lash=comb.x< -1.995,edge=comb.x< -1.975;
              if(edge){
                seam+=lash?.00018-.00146*comb.y:-.00031+.000886*comb.y;
                transformed.z-=closeEye*(.00091+.00029*comb.y);
              }else if(comb.x> -1.791){
                seam+=.00531*comb.y;
              }else if(comb.x< -1.811&&comb.x> -1.843){
                seam-=.00381*comb.y;
              }
           }
           #endif
           transformed.y=mix(transformed.y,seam,.967*closeEye*eyelid);
           #ifdef DISTRICT_PORTRAIT
           if(swatch==0.&&comb.x> -1.5)transformed.z+=.014*closeEye*eyelid;
           #endif
         }
       }
       #ifdef DISTRICT_PORTRAIT
       if((jointID.x==10.||jointID.x==11.)&&swatch==1.&&comb.x>2.31&&comb.x<2.55){
          // Let the fingers close in succession on the way down. Keep
          // the thumb and the web out of the phalange rotation and
          // leave the two-finger souvenir pose intact.
          float finger=comb.x-2.43;
          float longAxis=comb.y;
          float thumb=smoothstep(.025,.038,finger-.31*longAxis);
          float curl=smoothstep(.064,.151,longAxis)*(1.-thumb);
          float rise=1.-smoothstep(-.81,.41,rig[1].y);
          float phase=visitorClock*7.634-71.*finger+jointID.x;
          float angle=mix(.414+.081*cos(.64*phase),.079+.078*sin(phase),rise);
          float side=jointID.x>10.5?1.:-1.;
          // Fold the four outer fingers toward the palm in three
          // stages. Only the Pagoda visitor signals with a raised thumb.
          float approval=jointID.x==11.?max(0.,-texelFetch(districtRigs,ivec2(${boneCount*4+8},gl_InstanceID),0).a):0.;
          if(approval>0.){
             float web=1.-smoothstep(.044,.056,finger-.38*max(0.,longAxis-.075))*smoothstep(.046,.069,longAxis);
             float k=finger<-.027?0.:finger<.001?1.:finger<.027?2.:3.;
             float start=k==0.?.091:k==1.?.098:k==2.?.102:.101;
             float end=k==0.?.16:k==1.?.186:k==2.?.194:.18;
             float turn=approval*(1.243-.02*k)*web;
             for(int digit=0;digit<3;++digit){
               float u=digit==0?.811:digit==1?.453:0.;
               float joint=mix(start,end,u);
               float bend=-turn*(digit==0?.686:digit==1?1.186:1.034)*smoothstep(-.014,.013,longAxis-joint);
               vec2 pivot=vec2(-.0054,-.229-.877*joint);
               float c=cos(bend),b=sin(bend);
               transformed.xy=pivot+mat2(c,b,-b,c)*(transformed.xy-pivot);
             }
             transformed.z+=approval*web*finger*smoothstep(.087,.154,longAxis)*.407;
             float ext=approval*(1.-web)*smoothstep(.032,.088,longAxis);
             float radius=1.-smoothstep(.078,.109,longAxis);
             transformed.x+=.249*(transformed.x+.022+.242*(longAxis-.077))*ext;
             transformed.y+=(.00535-.0021*radius)*ext;
             float u=.516*ext;
             vec2 thenar=vec2(-.277,-.042);
             float t=sin(u),co=cos(u);
             transformed.yz=thenar+mat2(co,t,-t,co)*(transformed.yz-thenar);
             transformed.x+=.0021*ext;
             angle*=1.-approval;
          }
          float bend=-side*curl*angle;
          vec2 base=vec2(-side*.0054,-.3064);
          float b=sin(bend),c=cos(bend);
          transformed.xy=base+mat2(c,b,-b,c)*(transformed.xy-base);
          transformed.z+=curl*(.0021*rise*sin(phase)+finger*(1.-rise)*.219);
       }
       if(jointID.x>=12.&&swatch==1.&&comb.x>=4.&&comb.x<7.5){
          // Lift neighbouring fingers while one rests on a key. The
          // weight falls off along the phalanges and reaches zero at
          // the knuckle. The same formula drives the depth pass.
          float beat=texelFetch(districtRigs,ivec2(${4*boneCount+6},gl_InstanceID),0).a;
          float pulse=.5+.5*sin(beat+comb.x*1.794+jointID.x*2.63);
          float height=.00591*comb.y*pulse*pulse;
          transformed.x+=jointID.x>12.5?height:-height;
       }
       if((jointID.x==8.||jointID.x==9.)&&link.w>0.&&comb.x!=1.75){
          // Preserve deltoid and elbow volume across the two-bone
          // blend. A straight matrix blend flattens both on a raised arm.
          // Shoulder vertices already use the shoulder as their origin.
          // The 472 mm torso attachment is a translation, not a radius.
          bool atElbow=link.y<.37;
          vec3 radial=position+vec3(0.,atElbow?link.y:0.,0.);
          float len=length(radial);
          float loss=len/max(.0001,length(mat3(rig)*radial))-1.;
          float recovery=(atElbow?.622:.817)*min(.438,max(loss,0.));
          transformed+=radial*recovery;
       }
       #endif
       transformed=(rig*vec4(transformed,1.)).xyz;`)
       .replace('#include <color_vertex>','#include <color_vertex>\n vColor.rgb*=texelFetch(districtRigs,ivec2('+4*boneCount+'+int(swatch),gl_InstanceID),0).rgb;'+(detail?`
         if(swatch==2.&&comb.y>=1.28&&comb.y<2.29&&jointID.x==1.){
           vec3 skin=texelFetch(districtRigs,ivec2(${4*boneCount+1},gl_InstanceID),0).rgb;
           float root=smoothstep(1.931,2.214,comb.y);
           float shortSide=smoothstep(.038,.079,abs(position.x))*(1.-smoothstep(.005,.052,position.y));
           float back=smoothstep(.016,.088,position.z);
           float mask=max(shortSide,back);
           vColor.rgb=mix(vColor.rgb,skin*.914,root*(.241+.734*mask));
         }
         if(comb.x< -2.104&&comb.x> -3.2){
           vec3 flesh=texelFetch(districtRigs,ivec2(${4*boneCount+1},gl_InstanceID),0).rgb;
           vec3 hair=texelFetch(districtRigs,ivec2(${4*boneCount+2},gl_InstanceID),0).rgb;
           float f=abs(2.*comb.y-1.),end=abs((comb.x+2.625)*2.);
           float edge=comb.y>1.?.024:.426*f*f+.156*end*end;
           vColor.rgb*=mix(.438*hair+vec3(.017,.012,.01),flesh*.642,edge);
         }
       `:''))
     if(material===cloth){
       const wound='varying vec4 woundPatch;\n'
       shader.vertexShader=wound+shader.vertexShader.replace('void main() {',`void main() {
          vec4 mark=texelFetch(districtRigs,ivec2(${woundSlot},gl_InstanceID),0);
          vec4 facing=texelFetch(districtRigs,ivec2(${woundSlot+1},gl_InstanceID),0);
          vec3 offset=position-mark.xyz;
          offset-=.76*dot(offset,facing.xyz)*facing.xyz;
          woundPatch=vec4(offset/max(.001,mark.w),float(mark.w>0.&&abs(jointID.x+1.-facing.w)<.1&&swatch!=2.));
       `)
       shader.fragmentShader=wound+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          if(woundPatch.w>.995){
             vec3 p=woundPatch.xyz;
             float edge=1.+.143*sin(12.3*p.x+9.6*p.z)*cos(10.7*p.y-5.3*p.z);
             float mark=(1.-smoothstep(.19,edge,length(p)))*.874;
             diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.177,.014,.013),mark);
          }
       `)
       // Camera near changes with chase distance and can exceed a metre.
       // Fade the complete pedestrian before crossing it, including heads
       // near a screen corner. The coverage pattern stays fixed by pixel.
       const cover='varying float personCover,localBounce;\n'
       shader.vertexShader=cover+shader.vertexShader.replace('void main() {',`void main() {
          vec3 center=(modelViewMatrix*instanceMatrix*vec4(0.,.91,0.,1.)).xyz;
          float nearCut=projectionMatrix[3][2]/(projectionMatrix[2][2]-1.);
          float margin=.351+.74*abs(viewMatrix[1][2]);
          vec4 visitor=texelFetch(districtRigs,ivec2(${boneCount*4+8},gl_InstanceID),0);
          float presence=visitor.r;
          localBounce=floor(visitor.b)*.00392156863;
          float gap=distance((modelMatrix*instanceMatrix*vec4(0.,.91,0.,1.)).xz,cameraPosition.xz);
          personCover=presence*(nearCut<.137?smoothstep(.249,.407,gap):smoothstep(nearCut+margin,nearCut+margin+.436,-center.z));
       `)
       shader.fragmentShader=cover+shader.fragmentShader.replace('#include <alphatest_fragment>',`
          #include <alphatest_fragment>
          if(personCover<.999){
             vec2 q=mod(floor(gl_FragCoord.xy),4.),l=mod(q,2.),h=floor(q*.5);
             float v=4.*(mod(l.x+l.y,2.)*2.+l.y)+mod(h.x+h.y,2.)*2.+h.y;
             if(personCover*16.<v+.5)discard;
          }
       `)
       // Soft warm illumination from a shop light. Preserve light
       // falloff on downward-facing fabric and the underside of the jaw.
       shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          if(localBounce>.001){
             vec3 n=inverseTransformDirection(normal,viewMatrix);
             float top=.386+.527*smoothstep(-.691,.831,n.y);
             float side=.15*max(0.,dot(n,normalize(vec3(.744,.451,-.623))));
             outgoingLight+=diffuseColor.rgb*localBounce*(top+side)*vec3(.659,.529,.39);
          }
          #include <opaque_fragment>`)
     }
     if(material===cloth&&style!==5){
       const vary='varying vec3 rawGarment; varying float textile,printChoice;\n'+(detail?'varying vec2 flow; varying float surfaceKind;\n':'')
       shader.uniforms.threadMap={value:twill()}
       if(detail)shader.uniforms.follicles={value:complexion()}
       shader.vertexShader=vary+shader.vertexShader.replace('void main() {',`void main() {
          rawGarment=position;
          #ifdef DISTRICT_PORTRAIT
          flow=comb;
          if(comb.y>=5.)flow.y-=5.;
          else if(comb.y>=3.)flow.y-=3.;
          else if(comb.y>=1.28&&swatch==2.)flow.x+=4.;
          surfaceKind=comb.x>=8.?5.:comb.x< -4.?4.:abs(comb.x+1.)<.02?3.:swatch==1.?1.:swatch==2.&&jointID.x==1.?2.:0.;
          if(swatch==1.||surfaceKind==2.&&comb.y==0.){
             vec2 person=texelFetch(districtRigs,ivec2(${boneCount*4+8},gl_InstanceID),0).zw;
             if(jointID.x==1.&&swatch==1.)flow=vec2(fract(person.x),max(0.,person.y));
             else if(swatch==1.)flow=vec2(-1.);
          }
          if(surfaceKind>2.5&&surfaceKind<3.5){
             vec2 gaze=vec2(texelFetch(districtRigs,ivec2(${boneCount*4+4},gl_InstanceID),0).a,
                            texelFetch(districtRigs,ivec2(${boneCount*4+5},gl_InstanceID),0).a);
             float focus=texelFetch(districtRigs,ivec2(${boneCount*4+6},gl_InstanceID),0).a;
             if(focus< -1.){
               gaze.x+=sign(comb.y)*.01194*(focus+2.);
               gaze/=vec2(1.+.053*texelFetch(districtRigs,ivec2(${boneCount*4+1},gl_InstanceID),0).a,
                         1.+.046*texelFetch(districtRigs,ivec2(${boneCount*4+2},gl_InstanceID),0).a);
             }else{
               gaze.x-=sign(comb.y)*.243*max(0.,-gaze.y);
               gaze.y-=.00048;
             }
             flow=position.xy-vec2(comb.y,0.);
             rawGarment.xy=flow-gaze;
             rawGarment.z=position.z*sign(comb.y);
          }
          #endif
          textile=swatch==3.?1.:swatch==4.||swatch==6.||swatch==7.?.54:0.;
          printChoice=texelFetch(districtRigs,ivec2(${boneCount*4+3},gl_InstanceID),0).a;
       `)
       shader.fragmentShader=(detail?'uniform sampler2D follicles;\n':'')+vary+'uniform sampler2D threadMap;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 uv=vec2(rawGarment.x+.38*rawGarment.z,rawGarment.y+.71*rawGarment.z);
          vec4 thread=texture2D(threadMap,uv*7.34)-.502;
          diffuseColor.rgb*=1.+textile*(.516*thread.b+.294*thread.a);
          #ifdef DISTRICT_PORTRAIT
          float skinHeight=0.;
          if(surfaceKind>4.5){
            float weave=mix(.243,.623,step(8.5,flow.x));
            diffuseColor.rgb*=1.+weave*(thread.b+.386*thread.a);
          }else if(surfaceKind>2.5&&surfaceKind<3.5){
            // Project onto the rotating iris plane. The occlusion is
            // measured against the eyelid, independent of iris motion.
            vec2 pupilAxis=(flow-rawGarment.xy)*1000.;
            vec3 axis=normalize(vec3(pupilAxis,-sqrt(max(4.,144.96-dot(pupilAxis,pupilAxis)))));
            vec3 globe=vec3(flow*1000.,72.-abs(rawGarment.z)*1000.);
            vec3 up=normalize(vec3(0.,-axis.z,axis.y));
            vec3 right=cross(axis,up);
            vec2 p=vec2(dot(globe,right),dot(globe,up));
            float r=length(p);
            float edge=clamp(fwidth(r),.11,1.99);
            float iri=1.-smoothstep(5.812-edge,5.842+edge,r);
            float ring=1.-smoothstep(4.904-edge,5.103+edge,r);
            float pupil=1.-smoothstep(2.463-edge,2.545+edge,r);
            float side=-sign(rawGarment.z);
            float x=globe.x*side;
            float lid=3.02-.0221*x*x+.038*x;
            float lower=-4.7+.0216*x*x+.029*x;
            float occlusion=.431+.569*smoothstep(.103,3.94,lid-globe.y);
            occlusion*=.678+.322*smoothstep(.161,2.76,globe.y-lower);
            float corners=smoothstep(5.89,11.4,abs(x));
            vec3 sclera=mix(vec3(.438,.407,.387),vec3(.246,.152,.136),corners);
            float angle=atan(p.x,p.y);
            float grain=.54*sin(63.*angle+1.73*sin(r*1.88))+.46*sin(131.*angle+.892*cos(r*1.51));
            grain*=1.-smoothstep(.04,.41,edge);
            float spoke=.61+.39*cos(angle*31.+1.3*sin(r)+grain);
            vec3 irisTint=vec3(.094,.044,.021)*(.82+.392*grain-.094*p.y+.195*spoke);
            float honey=1.-smoothstep(.416,.846,abs(r-3.13));
            irisTint+=vec3(.029,.017,.013)*honey;
            vec3 colour=mix(sclera,mix(vec3(.012,.007,.005),irisTint,ring),iri);
            diffuseColor.rgb=occlusion*mix(colour,vec3(.0023,.0018,.0015),pupil);
          }else if(surfaceKind>1.5&&surfaceKind<2.5){
            float undercut=step(2.,flow.x);
            vec2 section=flow-undercut*vec2(4.,1.28);
            float lock=section.x*1589.+4.11*sin(9.68*section.y+section.x*99.);
            float strand=sin(lock)+.734*sin(lock*1.828+3.07);
            float gain=1.-smoothstep(.57,4.9,fwidth(lock));
            float ripple=1.-smoothstep(.71,5.11,fwidth(section.x)*409.);
            float sweep=.163*sin(section.x*123.+3.43*section.y)+.174*ripple*sin(409.*section.x+5.1*section.y);
            float band=undercut*smoothstep(.674,.986,section.y);
            float grain=texture2D(follicles,vec2(section.x*6.37,section.y*1.483)).r;
            diffuseColor.rgb*=1.108+gain*(strand*.278)+sweep+.218*thread.a;
            diffuseColor.rgb*=1.+band*(.489*thread.a-.673*grain+.072);
          }else if(surfaceKind>.5){
            // Microvariation stays in bind space. The noise automatically
            // fades out as the face drops below portrait resolution.
            float pores=thread.a*.127+thread.b*.092;
            diffuseColor.rgb*=1.+pores;
            if(flow.x>=0.&&rawGarment.z<-.032){
              // Local millimetre-space shading survives head and facial
              // animation. Match orbital creases, eyelid rim and chin to
              // their actual mesh positions, without stamping on the neck.
              float age=flow.x;
              float fitted=flow.y;
              vec2 uvSkin=vec2(.091*atan(rawGarment.x,.015-rawGarment.z),rawGarment.y);
              vec4 dermis=texture2D(follicles,uvSkin*10.86957+vec2(.71*age,.37*age));
              diffuseColor.rgb*=1.+.23*(dermis.g-.47)-vec3(.204,.26,.281)*dermis.a;
              vec3 q=rawGarment*1000.;
              float x=abs(q.x);
              float y=q.y;
              float fore=smoothstep(37.,72.,-q.z);
              float cheek=exp(-pow(abs(y+27.)/17.,2.)-pow(abs(x-43.)/19.,2.));
              float pouch=exp(-pow(abs(y+10.5-.014*(x-32.)*(x-32.))/2.4,2.)
                               -pow(abs(x-34.)/14.,2.));
              float arch=exp(-pow(abs(y-6.1+.013*(x-31.)*(x-31.))/1.8,2.)
                              -pow(abs(x-32.)/12.7,2.));
              float cheekLine=x-13.8+min(0.,y+44.)*.368;
              float line=exp(-pow(abs(cheekLine)/2.98,2.)-pow(abs(y+57.)/14.3,2.));
              float ridge=exp(-pow(abs(cheekLine-3.5)/3.64,2.)-pow(abs(y+58.)/12.6,2.));
              float cleft=exp(-pow(abs(y+51.)/7.,2.)-pow(x/3.47,2.));
              float lip=exp(-pow(abs(y+69.8)/6.03,2.)-pow(x/19.,2.));
              float base=exp(-pow(abs(y+82.)/4.36,2.)-pow(x/14.83,2.));
              float blush=exp(-pow(abs(y+65.2)/5.33,2.)-pow(x/16.27,2.));
              float lipLine=exp(-pow(abs(y+mix(71.2,68.4,fitted)+1.18*sin(x*.329))/1.24,2.)-pow(x/20.2,2.));
              float ageLine=sin(.789*y-.00132*x*x+.26*thread.b+.0018*x*y);
              float crease=smoothstep(.536,.982,ageLine)*exp(-pow(abs(y-39.)/12.73,2.))*(1.-smoothstep(23.,51.,x));
              float sharp=1.-smoothstep(1.95,5.,length(fwidth(q)));
              float shadow=(.106+.172*age)*pouch+.298*arch+(.084+.219*age)*line-.132*ridge+.083*cleft+.142*base;
              diffuseColor.rgb*=1.-fore*(shadow*(.561+.439*sharp)+.086*crease*age*sharp+.271*lipLine*sharp);
              diffuseColor.rgb*=1.+fore*(vec3(.042,-.032,-.029)*cheek+vec3(.164,-.112,-.021)*lip-vec3(.056,.071,.042)*blush);
              ${cheeks}
              float beard=(1.-fitted)*smoothstep(.24,.626,age)*(1.-smoothstep(72.,79.,x));
              if(beard>.001){
                float jaw=smoothstep(68.-.44*x,82.-.47*x,-y)*smoothstep(14.,26.,x);
                float moustache=exp(-pow(abs(y+59.-.092*x)/4.93,2.)-pow(x/21.,2.));
                float whisker=max(moustache+.652*jaw,smoothstep(82.,96.,-y));
                float fleck=.521+dermis.r*1.113+sharp*(thread.b+.573*thread.a);
                diffuseColor.rgb*=1.-vec3(.542,.435,.327)*fore*beard*whisker*fleck;
              }
            }
          }
          #endif
          float line=sin(rawGarment.y*351.+.127*sin(rawGarment.x*34.));
          float fade=1.-smoothstep(.004,.012,length(fwidth(rawGarment)));
          if(textile>.94){
             diffuseColor.rgb*=1.-.134*step(.45,printChoice)*fade*smoothstep(.04,.76,line);
             #ifdef STREET_WEAR
             vec2 weave=smoothstep(vec2(.68),vec2(.94),cos(rawGarment.xy*137.));
             float check=(weave.x+weave.y)*.119*(1.-step(-.34,printChoice));
             diffuseColor.rgb*=1.-check*(1.-smoothstep(.009,.023,length(fwidth(rawGarment))));
             #endif
          }
       `)
       if(detail)shader.fragmentShader=shader.fragmentShader
       .replace('#include <shadowmap_pars_fragment>',()=>closeShadows(T.ShaderChunk.shadowmap_pars_fragment,true))
       .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n'+relief)
       .replace('#include <opaque_fragment>',`
          vec3 viewer=normalize(vViewPosition);
          float rim=1.-max(0.,dot(viewer,normal));
          if(surfaceKind>4.5){
             vec3 reflection=inverseTransformDirection(reflect(-viewer,normal),viewMatrix);
             float polish=1.-step(8.5,flow.x);
             float glow=smoothstep(.047,.327,reflection.y);
             float curve=pow(max(0.,dot(reflection,normalize(vec3(.312,.941,.149)))),8.);
             float level=clamp(.41+dot(outgoingLight,vec3(9.)),.16,1.);
             outgoingLight+=level*polish*vec3(.018,.019,.021)*(.461*glow+1.44*curve+.637*rim);
          }else if(surfaceKind>3.5){
             vec3 sky=inverseTransformDirection(reflect(-viewer,normal),viewMatrix);
             float roof=sin(23.4*sky.x+.42*sky.z)+.46*cos(13.6*sky.z);
             float horizon=smoothstep(.058+.03*roof,.124+.033*roof,sky.y);
             float sun=pow(max(dot(sky,normalize(vec3(.372,.671,.641))),0.),42.);
             vec3 glint=mix(vec3(.159,.137,.112),vec3(.057,.161,.194),flow.y);
             float light=clamp(dot(outgoingLight,vec3(8.,14.,6.)),.012,1.06);
             outgoingLight+=light*(.058+.636*horizon+.463*rim)*glint+light*.41*sun;
          }else if(surfaceKind>2.5){
             vec2 p=rawGarment.xy*1000.;
             vec3 sky=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
             float ceiling=smoothstep(.177,.392,sky.y)*(1.-smoothstep(1.08,3.76,p.y));
             float d=length(p-vec2(-1.69,1.27));
             float flux=dot(outgoingLight,vec3(.254,.617,.129))/max(.018,dot(diffuseColor.rgb,vec3(.254,.617,.129)));
             float wet=sqrt(clamp(flux,.007,1.193));
             float fall=1.06*(1.-smoothstep(.38,.94,d))+.16*(1.-smoothstep(.32,1.24,length(p-vec2(1.12,-1.26))));
             float size=clamp(fwidth(d),.047,4.);
             outgoingLight+=wet*fall*vec3(.69,.749,.81)*(1.-smoothstep(.474,2.13,size));
             float shimmer=1.-smoothstep(.173,1.276+.44*size,d);
             float iris=1.-smoothstep(3.5,6.19,length(p));
             outgoingLight+=wet*vec3(.148,.185,.229)*shimmer/(1.+.12*size*size);
             outgoingLight+=wet*(vec3(.003,.003,.003)*iris+.008*(1.-iris));
             outgoingLight+=wet*vec3(.013,.017,.022)*ceiling;
          }else if(surfaceKind>1.5){
             vec2 combed=flow-step(2.,flow.x)*vec2(4.,1.28);
             float wave=.506+.193*sin(combed.x*105.+2.1*combed.y);
             float hot=(combed.y-wave)/.203;
             float highlight=exp(-hot*hot)*smoothstep(.008,.29,combed.y);
             float fibre=.727+.273*sin(186.*combed.x+2.8*combed.y);
             float sheen=.02+.221*sqrt(clamp(dot(outgoingLight,vec3(.22,.57,.21)),0.,1.));
             // Tangent along the combed fibre, recovered from the
             // same two varyings as the pigment. Mask singular UVs.
             vec3 axis=dFdx(vViewPosition)*dFdy(combed.x)-dFdy(vViewPosition)*dFdx(combed.x);
             float len=length(axis);
             vec3 tangent=axis/max(1.e-10,len);
             vec3 key=normalize(mat3(viewMatrix)*vec3(-.459,.728,-.503));
             vec3 h=normalize(key+viewer+vec3(.0001));
             float along=abs(dot(tangent,h));
             float primary=exp(-47.*along*along);
             float scatter=exp(-13.*along*along);
             float coverage=smoothstep(1.e-10,1.e-8,len);
             float light=clamp(dot(normal,key)*.59+.52,.11,1.);
             float strength=coverage*light*fibre;
             outgoingLight+=vec3(.864,.839,.797)*sheen*fibre*(.184*highlight*(1.-rim)+.127*rim*rim);
             outgoingLight+=vec3(.946,.877,.846)*strength*sheen*(.248*primary+.144*scatter);
          }else if(surfaceKind>.5){
             float influx=dot(outgoingLight,vec3(.271,.491,.238));
             vec3 scattering=diffuseColor.rgb*vec3(.172,.094,.071)*(.426+.574*rim);
             outgoingLight+=scattering*smoothstep(.0,.187,influx);
             if(flow.x>=0.){
                float tzone=exp(-pow(abs(rawGarment.x)*29.2,2.));
                vec3 rv=inverseTransformDirection(reflect(-viewer,normal),viewMatrix);
                float glint=pow(max(0.,dot(rv,normalize(vec3(-.412,.731,-.66)))),18.);
                vec3 q=rawGarment*1000.;
                float nose=exp(-pow(q.x*.056,2.)-pow(abs(q.y+34.)*.072,2.));
                float lip=exp(-pow(q.x*.052,2.)-pow(abs(q.y+74.)*.298,2.));
                float brow=exp(-pow(abs(q.x)*.019,2.)-pow(abs(q.y-39.)*.051,2.));
                float cheek=exp(-pow(abs(abs(q.x)-43.)*.061,2.)-pow(abs(q.y+22.)*.061,2.));
                float gloss=.82*nose+.67*lip+.49*brow+.411*cheek;
                float sky=smoothstep(.116,.67,rv.y);
                float wet=pow(max(dot(rv,normalize(vec3(.24,.791,.551))),0.),29.);
                float daylight=min(influx,.553);
                outgoingLight+=daylight*(.008+.078*glint)*tzone;
                outgoingLight+=daylight*gloss*(.093*sky+.174*wet+.143*glint+.053*rim)*vec3(.943,.931,1.);
                outgoingLight+=diffuseColor.rgb*vec3(.191,.029,.011)*rim*rim*smoothstep(.001,.166,influx);
             }
          }else if(textile>.09){
             outgoingLight+=diffuseColor.rgb*(.057*rim*rim);
          }
          #include <opaque_fragment>
       `)
       if(detail&&(style===18||style===19))phoneScreen(shader,spectra)
       if(style===21){
         // Only the performer standing on the Esplanade stage receives
         // the moving key. Other users of the same cut wear ordinary cloth.
         shader.uniforms.marinaLX={value:stageCue??new T.Vector4()}
         shader.vertexShader='varying float onStage;\n'+shader.vertexShader.replace('void main() {',`void main() {
           vec2 positionOnStage=(modelMatrix*instanceMatrix[3]).xz+vec2(2892.44,1527.917);
           onStage=1.-smoothstep(.006,.122,dot(positionOnStage,positionOnStage));
         `)
         shader.fragmentShader='uniform vec4 marinaLX; varying float onStage;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
           if(onStage>.5){
             vec3 coloured=marinaLX.x<1.5?vec3(.182,.71,1.02):
                  marinaLX.x<2.5?vec3(.976,.422,.241):vec3(.876,.41,1.131);
             vec3 n=inverseTransformDirection(normal,viewMatrix);
             float edge=max(dot(n,normalize(vec3(-.614,.821,.72))),0.);
             float front=max(dot(n,normalize(vec3(.472,.641,-.756))),0.);
             float key=(.223+.796*front)*(.57*marinaLX.w+.324*marinaLX.y);
             outgoingLight+=diffuseColor.rgb*key*vec3(1.211,.996,.845)+
               sqrt(diffuseColor.rgb)*coloured*marinaLX.y*edge*(.34+.137*cos(marinaLX.z*1.144));
           }
           #include <opaque_fragment>`)
       }
     }
   }
 }
 const mesh=new T.InstancedMesh(walkMesh(style,middle,pole,wardrobe),cloth,limit)
 mesh.name=style===5?'Foot traffic • silhouettes':'Foot traffic • '+(middle?'street ':'portrait ')+style
 if(metro)mesh.layers.enable(5)
 mesh.count=0;mesh.visible=false;mesh.castShadow=style!==5;mesh.receiveShadow=true
 mesh.frustumCulled=false;mesh.customDepthMaterial=depth
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 return {mesh,data,texture,clock}
}

function groundShade(scene,limit){
 const geometry=new T.PlaneGeometry(2,2).rotateX(-pi/2)
 const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1,
   vertexShader:`
      varying vec2 screen;
      varying float weight;
      void main(){
        screen=uv*2.-1.;
        weight=instanceMatrix[1][1];
        gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
      }`,
   fragmentShader:`
      varying vec2 screen;
      varying float weight;
      void main(){
        float a=max(0.,1.-dot(screen,screen));
        gl_FragColor=vec4(.012,.019,.028,weight*a*a);
        #include <colorspace_fragment>
      }`
 })
 const contact=new T.InstancedMesh(geometry,material,limit)
 contact.frustumCulled=false;contact.name='Walkway contact';contact.count=0
 scene.add(contact);return contact
}

// Only dissolve an incidental walker when both the shoulders and
// the head of the player are hidden. In particular, a friend waving at
// us must stay solid when we walk past. The lens can pass above them.
export function throughCrowd(eye,actor,p){
 if(!actor||p.spot)return 1
 const dx=actor.x-eye.x,dz=actor.z-eye.z
 const length=dx*dx+dz*dz
 if(length<2.1||length>43)return 1
 const x=p.x-eye.x,z=p.z-eye.z
 const fraction=(x*dx+z*dz)/length
 if(fraction<=0||fraction>=1)return 1
 const side=(x*dz-z*dx)
 if(side*side>length*.317)return 1
 const y=eye.y+(actor.y+1.425-eye.y)*fraction-p.y
 const crown=(p.seatHeight!=null?p.seatHeight+.857:1.762)*(p.height||1)
 if(y>crown+.21||y<-.286)return 1
 const d=Math.sqrt(length)
 const depth=(1-fraction)*d
 // Do not let a single shoulder or the top of a head be enough to
 // hide the whole person. At full overlap a normal stride still takes
 // about five frames to clear this transition at 60 Hz.
 const width=.186*(p.width||1)+.18*fraction
 const overlap=1-smoothstep(Math.abs(side)/d,width-.091,width+.106)
 const vertical=smoothstep(y,-.08,.21)*(1-smoothstep(y,crown-.054,crown+.044))
 const opacity=1-overlap*vertical*smoothstep(depth,.283,.579)
 // Match the fragment shader's fully covered threshold. Reports, shadow
 // casters and greeting tests should agree with the visible solid walker.
 return opacity>=.999?1:opacity
}
export function crowdRenderer(scene,limit,canopy=null,lighting){
 const batches=[],standard=new Map(),custom=new WeakMap()
 const contact=groundShade(scene,limit*3)
 return (crowd,t,camera,market=[],voyagers=[],subject=null)=>{
    for(const b of batches)b.mesh.count=0
    contact.count=0
    canopy?.begin()
    // Screen height is proportional to cot(fov/2). For a narrow
    // telephoto view a face 45 m away can fill the same pixels as one
    // 8 m from a chase camera.
    const eye=camera.position,vertical=Math.tan(camera.fov*pi/360)
    // Near the airfield, adding a 0.4 mm eyebrow offset to world X in
    // the vertex shader rounds it away. Keep instance translations in
    // a local 96 m grid. Three builds modelViewMatrix in double precision.
    const originX=Math.round(eye.x/96)*96,originZ=Math.round(eye.z/96)*96
    const horizontal=vertical*camera.aspect,zoom=clamp(.589/vertical,.86,6.1)
    const f=camera.matrixWorld.elements
    const land=crowd.length+market.length
    // Suppress figures crossing the lens. A longer near plane needs more
    // shoulder clearance to avoid an actor split across the camera.
    const cutRadius=clamp(camera.near+.041,.256,.455)
    for(let i=0;i<land+voyagers.length;i++){
       const afloat=i>=land
       const p=afloat?voyagers[i-land]:i<crowd.length?crowd[i]:market[i-crowd.length]
       const x=p.x-eye.x,y=p.y+.872-eye.y,z=p.z-eye.z
       const d=Math.hypot(x,y,z)
       if(d<cutRadius||d>151||!p.visible||p.responding||p.dead&&!p.response||p.occupancy<=.001||x*x+z*z<cutRadius*cutRadius&&Math.abs(y)<1.22)continue
       // Instanced meshes otherwise submit every person behind the lens.
       // Keep an enlarged frustum for shadows, moving arms and one tick of
       // camera motion. A telephoto lens also resolves faces across a lane.
       const depth=-(x*f[8]+y*f[9]+z*f[10])
       const across=Math.abs(x*f[0]+y*f[1]+z*f[2])-max(0,depth)*horizontal
       const above=Math.abs(x*f[4]+y*f[5]+z*f[6])-max(0,depth)*vertical
       const outside=max(across,above,-depth)-.123*d
       const cutoff=p.role?23:33
       const high=!!p.wardrobe||d<(p.high?cutoff+4:cutoff)*zoom
       const detail=high&&d<(p.seatMotion?p.seatMotion.range:p.detail?10.56:8.78)*zoom
       p.high=high;p.detail=detail
       if(outside>4.1&&!p.wardrobe)continue
       // Night is often frozen in photo mode. A probability between
       // zero and one must not leave a stationary, half-visible guest.
       // Resolve at the edge of the view and hold while the person is
       // on screen. Keep the separate near-plane safety fade in GLSL.
       const chance=p.occupancy??1
       const retained=p.lastCast!=null&&t>=p.lastCast&&t-p.lastCast<.513&&d<32
       if(!retained||chance>=.999)p.cast=chance>=.523
       p.lastCast=t
       if(!p.cast)continue
       const umbrella=p.parasol?.carry
       const pole=detail&&p.activity==='portrait'&&p.fitted&&p.stance===2?'peace':detail&&(p.activity==='portrait'||p.activity==='model')?'greet':detail&&(p.bag||p.gripDetail)?'luggage':high&&p.kitchen?'kitchen':high&&p.role==='desk'?'desk':detail&&(p.activity==='show'||p.role==='picnic'||p.seatMotion?.fingers(p))?'show':detail&&p.role==='driver'?'driver':detail&&(umbrella||p.metro&&p.role==='commuter'&&!!p.grip)
       const id=(high?p.style+(detail?0:32):5)+(pole==='peace'?416:pole==='greet'?384:pole==='luggage'?320:pole==='kitchen'?256:pole==='desk'?192:pole==='show'?160:pole==='driver'?128:pole?96:p.metro?64:0)
       let outfits=standard
       if(p.wardrobe){
          outfits=custom.get(p.wardrobe)
          if(!outfits){outfits=new Map();custom.set(p.wardrobe,outfits)}
       }
       let batch=outfits.get(id)
       if(!batch){
          batch=citizenBatch(scene,high?p.style:5,limit,high&&!detail,p.metro,pole,lighting,p.wardrobe)
          outfits.set(id,batch);batches.push(batch)
       }
       const {mesh,data,texture}=batch
       if(mesh.count>=limit)continue
       const slot=mesh.count++
       pose(data,slot*stride*4,p,t,eye)
       data[slot*stride*4+boneCount*16+32]=p.occlusion=d<6.58&&!afloat&&!umbrella&&!p.pet&&!p.response?.fall?throughCrowd(eye,subject,p):1
       // Age occupies the fraction of the blue component. Store this
       // instance's optional room bounce in its unused integer range.
       if(p.ember>0)data[slot*stride*4+boneCount*16+34]+=Math.round(min(1,p.ember)*255)
       root.position.set(p.x,p.y,p.z)
       root.rotation.set(afloat?p.pitch:0,-p.yaw,afloat?p.bank:0,'YXZ')
       root.scale.set(p.width,p.height,p.width*.5+p.height*.5)
       if(p.response)responseRoot(p)
       root.updateMatrix()
       root.matrix.elements[12]-=originX;root.matrix.elements[14]-=originZ
       mesh.setMatrixAt(slot,root.matrix)
       root.matrix.elements[12]=p.x;root.matrix.elements[14]=p.z
       if(umbrella)canopy?.put(p,root.matrix,bones[13])
       if(p.pet)p.pet.leash(rest.set(0,-.31,.001).applyMatrix4(bones[11]).applyMatrix4(root.matrix))
       const picnic=p.role==='picnic',lawn=picnic||p.groundedFeet
       if(d<55&&(!afloat||lawn)&&contact.count<=limit*3-3){
         // The broad body shadow stays soft. Two small moving lobes track
         // the loaded heel or toe as each sole rolls away from the kerb.
         // The plane has zero local height, so its unused Y basis encodes
         // opacity without another attribute or a second draw.
         const crisp=p.feet?1-smoothstep(d,8.43,15.43):0
         root.position.y=p.y+.017
         root.rotation.set(-p.slopeZ,0,p.slopeX)
         root.scale.set(p.role?.563:.464,.452-.172*crisp,p.role?.639:.539)
         const fall=p.response?.fall??0
         if(fall){
            const yaw=p.yaw+p.response.fallAngle
            root.position.x+=sin(yaw)*.75*p.height*fall
            root.position.z-=cos(yaw)*.75*p.height*fall
            root.rotation.y=-yaw
            root.scale.z+=.5*p.height*fall
            root.scale.y+=.19*fall
         }
         root.updateMatrix()
         if(picnic){
            root.position.y=p.y+(p.seatHeight??.02)+.006
            root.position.x+=.076*sin(p.yaw);root.position.z-=.076*cos(p.yaw)
            root.scale.set(.427,.667,.46)
            root.updateMatrix()
         }
         contact.setMatrixAt(contact.count++,root.matrix)
         if(lawn){
            for(const k of [6,7]){
               const m=bones[k].elements
               const x=m[12]*p.width,z=m[14]*(p.width+p.height)*.5
               const c=cos(p.yaw),s=sin(p.yaw)
               const angle=Math.atan2(m[8],m[10])-p.yaw
               root.position.set(p.x+c*x-s*z-.059*sin(angle),p.y+(picnic?p.seatHeight:.006)+.006,p.z+s*x+c*z-.059*cos(angle))
               root.rotation.set(0,angle,0)
               root.scale.set(.171,.532,.282)
               root.updateMatrix()
               contact.setMatrixAt(contact.count++,root.matrix)
            }
         }
         if(!lawn&&fall<.3&&crisp>.001)for(const f of p.feet){
            const flat=1-smoothstep(Math.abs(f.roll),.054,.423)
            const k=(1-flat)*(f.roll>0?.11:-.108)-.061
            const length=(.107+.127*flat)*.5*(p.width+p.height)
            const h=p.height*(f.height+k*f.grade)
            const fade=1-smoothstep(f.lift,.005,.155)
            if(fade<.001)continue
            const travel=.5*k*(p.width+p.height)
            root.position.set(f.wx+travel*sin(f.wy),p.y+h+.014,f.wz+travel*cos(f.wy))
            const grade=p.slopeX*cos(f.wy)-p.slopeZ*sin(f.wy)
            root.rotation.set(-Math.atan(f.grade),f.wy,Math.atan(grade),'YXZ')
            root.scale.set((.117+.063*f.lift)*p.width,crisp*fade*.735,length)
            root.updateMatrix()
            contact.setMatrixAt(contact.count++,root.matrix)
         }
       }
    }
    for(const b of batches){
       const {mesh,texture}=b
       b.clock.value=t
       mesh.visible=mesh.count>0
       if(!mesh.visible)continue
       mesh.position.set(originX,0,originZ)
       mesh.updateMatrixWorld()
       texture.needsUpdate=true;mesh.instanceMatrix.needsUpdate=true
    }
    canopy?.end()
    contact.visible=contact.count>0
    if(contact.visible)contact.instanceMatrix.needsUpdate=true
 }
}
