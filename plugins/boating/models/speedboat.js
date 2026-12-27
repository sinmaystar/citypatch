import * as T from 'three'
import {distant,joint,sides,pi,half,v} from '../../../src/models/actors/actors-model.js'
import {moulding} from '../../../src/models/actors/rig-blender.js'
import {finish,piece,surfaceData,steel,nickel,flank} from '../../../src/models/vehicles/coachwork.js'
import {marineTrim,outboard,reefDrive,seaSilhouette} from './hardware.js'
import {decals} from './decals.js'
import {steeringPosture} from '../../../src/models/vehicles/rider-controls.js'
import {fingerGrip} from '../../../src/models/mounts/grip.js'
import {Reef,Outboard} from './hull-mesh.js'

const {abs,min,sqrt,sin,cos}=Math,{clamp,damp,smoothstep}=T.MathUtils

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
 const seat=joint(cab,0,-.189,.324)
 const radius=.172,tilt=-.548
 const helm=piece(cab,'reef-helm',mat,({ring,tube,bar,box})=>{
   ring(nickel,0,0,0,radius,.0135,0,0,44)
   ring(steel,0,0,.011,radius,.003,0,0,44)
   for(let j=0;j<5;j++){
     const a=pi*j*.4
     bar(nickel,[0,0,0],[radius*cos(a),radius*sin(a),0],.008,10)
   }
   tube(steel,0,0,0,.046,.055,half,0,.038,28)
   tube(flank,0,0,.031,.034,.015,half,0,.034,24)
   ring(nickel,0,0,.04,.019,.003,0,0,22)
 })
 helm.position.set(seat.position.x,1.012,-.113)
 helm.rotation.x=tilt
 const needles=[[.189,.973,-.329,-.491,.049],[.339,.971,-.329,-.491,.031]].map(([x,y,z,a,r],i)=>{
    const n=piece(cab,'sea-dial'+i,mat,({bar})=>bar(0xce5b3e,[0,0,0],[0,r,0],.0024,6))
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
 seat.userData.rider={contacts:controls,posture:steeringPosture(controls,.063),apparel:{relaxed:true,grip:fingerGrip}}
 function pose(turn,speed,accel,braking,dt,wave=0){
   const turnTo=(x,y,k)=>dt?damp(x,y,k,dt):y
   const drive=clamp(abs(speed)*.106,0,1)
   controls.turn=turnTo(controls.turn,turn,10)
   controls.force=turnTo(controls.force,clamp(accel*.037,-1,1),11)
   controls.brake=turnTo(controls.brake,braking?1:0,18)
   controls.bend=turnTo(controls.bend,turn*drive,8)
   controls.wave=wave
   helm.rotation.z=-controls.turn*.796
   for(let j=0;j<2;j++){
      const side=j?1:-1,a=side*.224+helm.rotation.z
      controls.hands[j].set(side*radius*cos(a),side*radius*sin(a),.0035).applyAxisAngle(right,tilt).add(origin)
      controls.axes[j].set(-sin(a),cos(a),0).applyAxisAngle(right,tilt).multiplyScalar(side)
      controls.feet[j].set(side*.144,.492,-.444+side*.035)
      needles[j].rotation.z=2.26-(j?clamp(abs(speed)/40,0,1)*4.5:.62+drive*.998+abs(controls.force)*1.627)
   }
 }
 return {seat,pose}
}
const right=v(1,0,0)

function speedboat(rig,mat,glass,panels,markings,motorBadge){
 const cab=joint(rig)
 panels(cab,mat,'Reef')
 piece(cab,'reef-hardware',mat,marineTrim)
 markings(cab)
 const driver=cockpit(cab,mat)
 piece(cab,'reef-pane',glass,({quad})=>{
   quad(0x889da2,[-.438,1.131,-.702],[.438,1.131,-.702],[.431,1.517,-.589],[-.431,1.517,-.589])
   for(const s of sides)quad(0x889da2,[s*.438,1.131,-.702],[s*.431,1.517,-.589],[s*.426,1.419,-.489],[s*.431,1.131,-.472])
 })
 const motors=sides.map(s=>{
    const motor=joint(cab,s*reefDrive.beam,0,reefDrive.motorZ)
    panels(motor,mat,'Outboard')
    piece(motor,'reef-drive',mat,outboard);motorBadge(motor)
    const screw=piece(motor,'reef-screw',mat,({box,tube})=>{
      tube(steel,0,0,0,.056,.131,half)
      for(let j=0;j<3;j++){
        const a=j*2*pi/3
        box(steel,-.114*sin(a),.114*cos(a),0,.096,.178,.022,.009,0,.45,a)
      }
    })
    screw.position.set(0,reefDrive.screwY,reefDrive.screwZ)
    return {motor,screw}
 })
 const lift=spring(12.3,.688),fore=spring(9.721,.725),roll=spring(8.1,.706)
 let speed0=0
 function pose({speed=0,t=0,dt=0,turn=0,boost=false,water,brake=false}={}){
   const a=dt?clamp((speed-speed0)/dt,-27,27):0
   speed0=speed
   const planing=clamp((speed-.21)*.067,0,1),slip=min(1,abs(speed)*.081)
   const push=smoothstep(abs(speed),1.3,6.1)
   const displacement=speed<0?-.059*push:.041*push*(1-planing)
   const swell=water?.y??.043*sin(t*1.79)
   const trim=water?.pitch??.012*sin(t*1.98)
   const list=water?.bank??.021*sin(t*1.26)
   cab.position.y=lift(swell-Math.abs(displacement)+planing*(.078+.011*sin(t*8.34)),dt)
   cab.rotation.x=fore(trim*.87+.00191*a+displacement+planing*((boost?.110:.081)+.009*sin(t*8.34+.392)),dt)
   cab.rotation.z=roll(list*.77-turn*slip*.142,dt)
   for(const {motor,screw} of motors){
      motor.rotation.y=turn*.355
      motor.rotation.x=-.044-planing*.049
      screw.rotation.z+=dt*(speed*4+1.84)
   }
   driver.pose(turn,speed,a,brake,dt,cab.rotation.x)
 }
 return {seat:driver.seat,cab,pose}
}

export function boatModels(config={}){
 const geometry=new Map(),boats=new Set()
 const {markings,motorBadge,dispose:releaseDecals}=decals(config)
 function panels(parent,mat,name){
   if(!geometry.has(name))geometry.set(name,moulding(name==='Reef'?Reef:Outboard,surfaceData))
   const mesh=new T.Mesh(geometry.get(name),mat)
   mesh.name=name
   mesh.castShadow=mesh.receiveShadow=true
   parent.add(mesh)
 }

 function make(){
   const root=new T.Group()
   root.name='boat'
   const rig=joint(root),{mat,glass}=finish(true)
   const drive=speedboat(rig,mat,glass,panels,markings,motorBadge)
   const far=piece(root,'boat-horizon',mat,seaSilhouette)
   far.castShadow=false
   distant(root,rig,far,49)
   root.userData.seat=drive.seat
   root.userData.pose=pose=>{
     drive.pose(pose)
     far.rotation.copy(drive.cab.rotation)
     far.position.copy(drive.cab.position)
   }
   root.userData.pose({})
   boats.add({mat,glass})
   return root
 }

 function dispose(){
   for(const {mat,glass} of boats){
     mat.dispose()
     glass.dispose()
   }
   for(const mesh of geometry.values())mesh.dispose()
   geometry.clear()
   boats.clear()
   releaseDecals()
 }
 return {make,dispose}
}
