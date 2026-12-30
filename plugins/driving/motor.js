import * as T from 'three'
import {wiperRig} from '../../src/models/vehicles/fleet/wiper-geometry.js'
import {finish} from '../../src/models/vehicles/fleet/finish.js'
import {garage,driverRig} from '../../src/models/vehicles/fleet/cars.js'
import {mirrorCentres} from './mirrors.js'
import {instruments} from './instruments.js'
import {response} from './powertrain.js'
import {steerAngle,wheelDisplacement,wheelStations} from './contact.js'
const {abs,sin,cos,sign}=Math,{damp,clamp,smoothstep}=T.MathUtils
const splitKit=new WeakMap()
function separate(raw){
 if(splitKit.has(raw))return splitKit.get(raw)
 const indices=raw.index.array,skin=raw.attributes.treatment.array
 const frame=[],pane=[]
 for(let i=0;i<indices.length;i+=3){
   const at=indices[i]
   const list=skin[at*3]===2?pane:frame
   list.push(at,indices[i+1],indices[i+2])
 }
 const parts=[frame,pane].map((bucket,i)=>{
   const g=new T.BufferGeometry()
   g.name=raw.name+(i?' / glass':' / body')
   for(const [name,attr] of Object.entries(raw.attributes))g.setAttribute(name,attr)
   g.setIndex(bucket)
   g.boundingBox=raw.boundingBox;g.boundingSphere=raw.boundingSphere
   return g
 })
 splitKit.set(raw,parts)
 return parts
}
function part(root,g,material,shadow=true){
 const m=new T.Mesh(g,material);m.name=g.name
 m.frustumCulled=true;m.castShadow=shadow;m.receiveShadow=true
 root.add(m)
 return m
}
export function makeMotor(spec,colour,{lighting,signs,cityName,registration,geometry:{roadCar,cabin}}){
 const {id}=spec,outer=roadCar(id,2),side=Math.sign(spec.driverSeat[0])
 const root=new T.Group(),seat=new T.Group(),frame=new T.Group(),lod=new T.LOD()
 root.name=spec.title;seat.name=side<0?'Left-hand drive':'Right-hand drive'
 root.add(frame);frame.add(lod,seat)
 const pilot=driverRig(seat,spec),dial=instruments(spec,cityName)
 // The shared rig computes seat-relative contacts. Both layouts centre
 // the wheel on the seat and keep the pedals in the same order.
 seat.position.x=spec.driverSeat[0]
 if(side<0)seat.userData.rider.elbowTuck.reverse()
 const uniform=value=>({value})
 const drive=new T.Vector4(),hinge=new T.Vector4(...(spec.hinge||[0,0,0]),0)
 const serial=garage.findIndex(car=>car.id===id)
 const state={...wiperRig(spec),
   rearFeed:uniform(null),mirrorLive:uniform(0),reverseLens:uniform(new T.Vector4(spec.width*.5,spec.tailY+.077,spec.wheelbase,spec.length*.5+.067-spec.rearZ)),reverseMode:uniform(0),dashboard:uniform(dial.texture),drive:uniform(drive),
   paint:uniform(new T.Vector4()),springLoad:uniform(new T.Vector4(0,0,0,0)),
   fleet:uniform(new T.Vector2(registration?registration(spec,serial):serial%11,0)),steering:uniform(new T.Vector2(sin(spec.wheelTilt),cos(spec.wheelTilt))),
   axleSpan:uniform(spec.wheelbase),wheelTurn:uniform(0),driverEye:uniform(0),hinge:uniform(hinge)
 }
 const solid=finish(lighting,signs,state),glass=finish(lighting,signs,state,true)
 const paint=hex=>{
    const c=new T.Color(hex)
    state.paint.value.set(c.r,c.g,c.b,.932)
    root.userData.enamel=hex
 }
 paint(colour??spec.paint)
 // The driver and kerb doors have separate signed hinge tags. Use the
 // same local rotation for paint, trim, glass and their cast shadows.
 const doorDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
 doorDepth.customProgramCacheKey=()=>'road-front-doors'
 doorDepth.onBeforeCompile=shader=>{
    shader.uniforms.hinge=state.hinge
    shader.vertexShader='attribute float door;uniform vec4 hinge;\n'+shader.vertexShader
       .replace('#include <begin_vertex>',`
         #include <begin_vertex>
         if(door*hinge.w>0.){
           vec2 p=vec2(door*hinge.x,hinge.z);
           float c=cos(hinge.w),s=sin(hinge.w);
           transformed.xz=p+mat2(c,-s,s,c)*(transformed.xz-p);
         }
       `)
 }
 const full=new T.Group()
 for(const raw of [outer,cabin(id)]){
   const [body,panes]=separate(raw)
   part(full,body,solid).customDepthMaterial=doorDepth
   if(panes.index.count)part(full,panes,glass,false).renderOrder=3
 }
 lod.addLevel(full,0)
 const traffic=part(lod,roadCar(id,1),solid),far=part(lod,roadCar(id,0),solid,false)
 lod.addLevel(traffic,44,.09);lod.addLevel(far,118,.09)
 const meta=root.userData
 meta.seat=seat;meta.carSpec=spec;meta.frame=frame;meta.pigment=paint
 meta.driverDoor=(angle,door=side)=>{hinge.w=angle?door*angle:0}
 meta.interior=on=>{state.driverEye.value=on?1:0}
 meta.refresh=()=>dial.update({force:true})
 meta.dispose=()=>{solid.dispose();glass.dispose();doorDepth.dispose();dial.texture.dispose()}
 meta.steering=()=>state.drive.value.y
 meta.state=state;meta.mirrors=mirrorCentres(outer,cabin(id))
 let velocity=0,distance=0,phase=0,rest=0,moisture=0
 const lock=response(spec).lock
 const transform=new T.Matrix4(),wheels=wheelStations(spec)
 meta.pose=({speed=0,turn=0,t=0,dt=0,boost=false,brake=false,pedal=false,support,steering=turn*lock,wheelTravel=speed*dt,roll:lean,driver=null,rain=0,sound}={})=>{
    const next=(x,y,k)=>dt?damp(x,y,k,dt):y
    if(driver){
      moisture=next(moisture,rain,rain>moisture?2.56:.846)
      if(phase||rain>.04){
        rest=Math.max(0,rest-dt)
        if(rest===0){
          const prev=phase
          phase+=dt*(.805+.559*moisture+clamp(abs(speed)*.008,0,.25))
          if(prev<.5&&phase>=.5)sound('wipeR')
          if(phase>=1){phase=0;rest=(1-moisture)**3*2.22+.045;sound('wipeL')}
        }
      }
    }else phase=moisture=rest=0
    meta.rainLevel=moisture
    meta.wiperPhase=phase
    state.wiperTravel.value=.5-.5*cos(phase*6.283185307)
    const a=dt?clamp((speed-velocity)/dt,-24,24):0
    const stop=brake||a*sign(velocity)<-9.8
    velocity=speed;distance+=wheelTravel
    const amount=clamp(abs(speed)*.095,0,1)
    const pitch=clamp(a*.00157+(boost?.003:0),-.041,.037)
    const roll=lean??turn*amount*(spec.category==='sports'?.026:.044)
    const wave=amount*(.0024*sin(distance*2.367)+.0039*sin(distance*.793))
    const suspension=state.springLoad.value
    frame.position.y=next(frame.position.y,wave,18)
    frame.rotation.x=next(frame.rotation.x,pitch,13)
    frame.rotation.z=next(frame.rotation.z,roll,9.3)
    frame.updateMatrix()
    root.updateMatrix()
    transform.multiplyMatrices(root.matrix,frame.matrix)
    for(let i=0;i<4;i++){
       const [x,z]=wheels[i],angle=i%2?0:steerAngle(spec,x,steering)
       suspension.setComponent(i,wheelDisplacement(transform.elements,support?.[i]??root.position.y,spec,x,z,angle))
    }
    const reverse=driver?.motor?.reverse
    if(reverse)meta.reverseHold=.898
    else meta.reverseHold=speed>.12||!driver?0:Math.max(0,(meta.reverseHold||0)-dt)
    state.reverseMode.value=meta.reverseHold>0?1:0
    const signal=abs(turn)>.37?sign(turn)*smoothstep(sin(t*9.36),-.24,.316):0
    drive.set((distance/spec.radius)%6.283185,steering,next(drive.z,stop?1:0,stop?36:11),signal)
    // The hands and steering wheel share the rack position within the rig's grip range.
    state.wheelTurn.value=-steering/lock*.867
    pilot(state.wheelTurn.value,turn,speed,a,pedal,dt)
    if(driver)dial.update({speed,braking:stop,boost,time:t,...driver})
 }
 meta.pose()
 return root
}
