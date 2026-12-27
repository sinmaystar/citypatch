import * as T from 'three'
import {distant,joint,sides,pi,half,v} from '../actors/actors-model.js'
import {finish,piece,steel,nickel,flank,bezel} from './coachwork.js'
import {roadTrim,roadSilhouette} from './coachwork-details.js'
import {panels,markings} from './coachwork-panels.js'
import {wheel} from './coachwork-wheel.js'
import {roadInstrumentLight,steeringPosture} from './rider-controls.js'

const {abs,min,sqrt,sin,cos}=Math,{clamp,damp}=T.MathUtils

// Closed-form damped spring. The exact solution stays stable across short
// frames on a fast machine as well as the longer frames at a dense junction.
function spring(frequency,drag=.73){
 let value=0,velocity=0
 const a=drag*frequency,b=frequency*sqrt(1-drag*drag)
 return (target,dt)=>{
   if(!dt){velocity=0;return value=target}
   const c=cos(b*dt),s=sin(b*dt)/b,k=Math.exp(-a*dt),delta=value-target
   value=target+k*(delta*c+(velocity+a*delta)*s)
   velocity=k*(velocity*c-(frequency*frequency*delta+a*velocity)*s)
   return value
 }
}

function cockpit(cab,mat){
 const seat=joint(cab,.432,.036,.221)
 const radius=.182,tilt=-.421
 const helm=piece(cab,'strait-helm',mat,({ring,tube,bar,box})=>{
   ring(flank,0,0,0,radius,.019,0,0,44)
   ring(0x795446,0,0,.011,radius,.003,0,0,44)
   for(const side of sides){
     box(0x282d30,side*.101,0,-.008,.151,.061,.038,.014,0,0,-side*.083)
     box(steel,side*.105,-.023,.007,.104,.008,.008,.003,0,0,-side*.112)
     for(const u of [.082,.106,.13])box(bezel,u*side,.004,.011,.015,.012,.004)
     bar(steel,[side*.045,-.047,0],[side*.018,-.176,.002],.014)
   }
   tube(0x282d30,0,0,0,.071,.055,half,0,.077,28)
   tube(flank,0,0,.031,.034,.015,half,0,.034,24)
   ring(nickel,0,0,.04,.019,.003,0,0,22)
 })
 helm.position.set(seat.position.x,1.235,-.169)
 helm.rotation.x=tilt
 const needles=[[.347,1.113,-.305,0,.046],[.517,1.113,-.305,0,.046]].map(([x,y,z,a,r],i)=>{
    const n=piece(cab,'road-dial'+i,mat,({bar})=>bar(0xce5b3e,[0,0,0],[0,r,0],.0024,6))
    n.position.set(x,y-.027*sin(a),z+.027*cos(a));n.rotation.x=a
    return n
 })
 // Endpoint targets are stored in the seat frame, not in world space.
 // Hence no arm movement lags behind a steep bank or a curb strike.
 const controls={
   hands:[v(),v()],axes:[v(),v()],feet:[v(),v()],angles:[0,0],
   bend:0,turn:0,force:0,brake:0,wave:0
 }
 const origin=helm.position.clone().sub(seat.position)
 seat.userData.rider={contacts:controls,posture:steeringPosture(controls,.103),apparel:{relaxed:true,openGrip:true,stowPouch:true},instrumentLight:roadInstrumentLight}
 function pose(turn,speed,accel,braking,dt){
   const turnTo=(x,y,k)=>dt?damp(x,y,k,dt):y
   const drive=clamp(abs(speed)*.106,0,1)
   controls.turn=turnTo(controls.turn,turn,10)
   controls.force=turnTo(controls.force,clamp(accel*.037,-1,1),11)
   controls.brake=turnTo(controls.brake,braking?1:0,18)
   controls.bend=turnTo(controls.bend,turn*drive,8)
   helm.rotation.z=-controls.turn*.908
   for(let j=0;j<2;j++){
      const side=j?1:-1,a=side*.224+helm.rotation.z
      controls.hands[j].set(side*radius*cos(a),side*radius*sin(a),.0035).applyAxisAngle(right,tilt).add(origin)
      controls.axes[j].set(-sin(a),cos(a),0).applyAxisAngle(right,tilt).multiplyScalar(side)
      controls.angles[j]=j?.189-.076*controls.brake:.097
      controls.feet[j].set(side*.129-(j?.056*controls.brake:0),j?.482+.015*controls.brake:.479,-.539+(j?.031*controls.brake:.028))
      needles[j].rotation.z=2.26-(j?clamp(abs(speed)/40,0,1)*4.5:.62+drive*.998+abs(controls.force)*1.627)
   }
 }
 return {seat,pose}
}
const right=v(1,0,0)

function jeep(rig,mat,glass,state){
 const cab=joint(rig)
 panels(cab,mat,'Strait')
 piece(cab,'strait-hardware',mat,roadTrim)
 markings(cab)
 const driver=cockpit(cab,mat)
 const spare=wheel(cab,mat,1,true)
 spare.position.set(0,1.094,1.986)
 spare.rotation.y=-half
 piece(cab,'strait-pane',glass,({quad})=>{
    quad(0x879fa1,[-.762,1.229,-.468],[.762,1.229,-.468],[.762,1.764,-.294],[-.762,1.764,-.294])
 })
 const wheels=[]
 for(const side of sides)for(const front of [true,false]){
    const mount=joint(rig,side*.869,.444,front?-1.281:1.213)
    const tire=wheel(mount,mat,side)
    wheels.push({mount,tire,front,side})
 }
 const fore=spring(12.8,.665),roll=spring(11.9,.681),lift=spring(17.8,.601)
 let speed0=0,distance=0
 function pose({speed=0,dt=0,turn=0,t=0,boost=false,brake=false,ground}={}){
   const amount=min(1,abs(speed)*.093),a=dt?clamp((speed-speed0)/dt,-42,42):0
   const decel=brake||a*Math.sign(speed0)<-11
   speed0=speed
   distance+=dt*speed
   let shock=0
   for(let i=0;i<4;i++){
     const {mount,tire,front,side}=wheels[i]
     const target=.444+(ground?.[i]||0)
     mount.position.y=dt?damp(mount.position.y,target,53,dt):target
     shock+=mount.position.y-.444
     if(front)mount.rotation.y=-turn*(.399+.047*turn*side)
     tire.rotation.x=-distance/.444
   }
   const rumble=sin(distance*2.76)*.0029+sin(distance*.81)*.0074
   cab.position.y=lift(shock*.215+amount*rumble,dt)
   cab.rotation.x=fore(a*.00127+(boost?.006:0)-.0024*amount,dt)
   cab.rotation.z=roll(turn*amount*.046+.0018*amount*sin(distance*1.78),dt)
   state.x=dt?damp(state.x,decel?1:0,decel?33:9,dt):0
   state.y=abs(turn)>.46?Math.sign(turn)*T.MathUtils.smoothstep(sin(t*9.36),-.33,.42):0
   driver.pose(turn,speed,a,decel,dt)
 }
 return {seat:driver.seat,cab,pose}
}

export function makeVehicle(){
 const root=new T.Group()
 root.name='car'
 const rig=joint(root),{mat,glass,state}=finish(false)
 const drive=jeep(rig,mat,glass,state)
 const far=piece(root,'car-horizon',mat,roadSilhouette)
 far.castShadow=false
 distant(root,rig,far,45)
 root.userData.seat=drive.seat
 root.userData.frame=drive.cab
 root.userData.pose=drive.pose
 root.userData.pose({})
 return root
}
