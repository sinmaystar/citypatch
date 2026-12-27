import * as T from 'three'
import {umbrellas} from './people-canopy-art.js'
import {underCover} from '../world/shelter.js'

const colours=[0x172331,0x6e3039,0xf2c147,0x31323b,0x553761,0x1d494f,0x344d82,0x8d2431,0xa78665,0x725675,0x185c88,0xd7d3c9,0x26262a].map(h=>new T.Color(h))
const {hypot,sin,cos,abs,min,max}=Math
const {damp,smoothstep:S,clamp}=T.MathUtils
const capacity=32,mat=new T.Matrix4()
const up=new T.Vector3(0,1,0),axis=new T.Vector3()
const right=new T.Quaternion()
const grip=new T.Vector3()
const upper=new T.Quaternion(),lower=new T.Quaternion(),rotation=new T.Quaternion(),stowed=new T.Quaternion()
const resting=new T.Quaternion().setFromUnitVectors(new T.Vector3(.015,-.017,.067).normalize(),up)
const shoulder=new T.Vector3(),hinge=new T.Vector3()

// A single asynchronous 32-pixel visibility probe, shared over the
// nearest block. It reads the existing rain atlas, including open-sided
// shelters and the projecting canopies which have no collision volume.
function coverProbe(fields){
 const slots=new Float32Array(capacity*4)
 const material=new T.ShaderMaterial({
   uniforms:{...fields,spots:{value:slots}},
   vertexShader:'void main(){ gl_Position=vec4(position.xy,0.,1.); }',
   fragmentShader:underCover+`
     uniform vec4 spots[32];
     void main(){
       vec4 q=spots[int(gl_FragCoord.x)];
       vec2 point=q.xz;
       float roof=rainCeiling(point);
       float ahead=rainCeiling(point+vec2(sin(q.w),-cos(q.w))*.52);
       float h=q.y+1.65;
       gl_FragColor=vec4(step(h,roof),step(h,ahead),step(h,roof)*step(h,ahead),1.);
     }`,
   depthWrite:false,depthTest:false
 })
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,2)
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),material)
 plane.frustumCulled=false;scene.add(plane)
 const target=new T.WebGLRenderTarget(capacity,1,{depthBuffer:false,type:T.UnsignedByteType})
 const bytes=new Uint8Array(4*capacity)
 return (renderer,walkers,now)=>{
   const batch=walkers.slice(0,capacity)
   for(let i=0;i<batch.length;i++){
       const w=batch[i]
       slots.set([w.x,w.y,w.z,w.yaw],4*i)
   }
   const previous=renderer.getRenderTarget()
   const shadows=renderer.shadowMap,auto=shadows.autoUpdate,need=shadows.needsUpdate
   shadows.autoUpdate=shadows.needsUpdate=false
   try{
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
   }finally{
      shadows.autoUpdate=auto;shadows.needsUpdate=need
      renderer.setRenderTarget(previous)
   }
   return renderer.readRenderTargetPixelsAsync(target,0,0,capacity,1,bytes).then(()=>{
      for(let i=0;i<batch.length;i++){
         const w=batch[i],u=w.parasol
         if(!u||hypot(w.x-slots[i*4],w.z-slots[i*4+2])>2.99)continue
         u.probed=now
         const cover=bytes[i*4]||bytes[i*4+1]
         // A single pattern hole in a railed roof should not make an
         // actor repeatedly open and shut the canopy.
         u.decision=clamp(u.decision+(cover?2:-1),-1,2)
         if(u.decision>0)u.dry=true
         if(u.decision<0)u.dry=false
      }
   })
 }
}
// Form the grip before solving the elbow. The small wrist offset matches
// the handle used by the commuter hand mesh as well as the handrail.
export function umbrellaArm(w,t,torso,waist,rig,solve){
 const u=w.parasol
 const gait=sin(w.phase*6.283185),sway=sin(w.rhythm+t*1.663)
 const wave=.014*sway+.008*gait
 const open=u.open,reach=u.hand
 const sweep=sin(Math.PI*open),avoid=S(open,.738,1)
 const swayX=.063-.203*open+.126*sweep+wave+u.x*avoid
 const swayZ=-.074+.174*open-.146*sweep+.011*cos(w.rhythm+t*1.984)+min(u.z,.091)*avoid
 axis.set(swayX,1,swayZ).normalize()
 right.setFromUnitVectors(up,axis)
 const y=waist+.308+.071*open+.028*sweep+.009*sway+.016*gait
 const x=.263-.039*open+.013*gait+u.x*.241*avoid+.114*sweep,z=-.238-.069*open+wave-.174*sweep
 grip.set(x,y,z)
 const fitted=w.style===1||w.style===3
 if(reach<1){
    // Start at the lowered right hip and draw the closed shaft up.
    grip.y-=(1-reach)*.258
    grip.z+=(1-reach)*.171
    grip.x+=(1-reach)*.034
 }
 // Start from the current arm swing. The elbow must follow the wrist,
 // otherwise it instantly pops into the raised pose when the storm starts.
 const rise=S(reach,.012,.972)
 if(rise<1){
    upper.setFromRotationMatrix(rig[9])
    lower.setFromRotationMatrix(rig[11])
    shoulder.setFromMatrixPosition(rig[9])
    stowed.copy(lower).multiply(resting)
 }
 if(w.detail){
    axis.set(.015,-.017,.067).applyQuaternion(right)
    grip.add(axis)
    solve(1,torso,fitted,grip,.233)
 }else solve(1,torso,fitted,grip,.287)
 if(rise<1){
    upper.slerp(rotation.setFromRotationMatrix(rig[9]),rise)
    lower.slerp(rotation.setFromRotationMatrix(rig[11]),rise)
    shoulder.lerp(hinge.setFromMatrixPosition(rig[9]),rise)
    rig[9].makeRotationFromQuaternion(upper).setPosition(shoulder)
    hinge.set(0,-.292,0).applyMatrix4(rig[9])
    rig[11].makeRotationFromQuaternion(lower).setPosition(hinge)
    right.copy(stowed.slerp(right,rise))
 }
 grip.set(0,w.detail?-.233:-.287,0).applyMatrix4(rig[11])
 if(w.detail)grip.sub(axis.set(.015,-.017,.067).applyQuaternion(right))
 rig[13].makeRotationFromQuaternion(right).setPosition(grip)
}
export function rainGear(g,sg){
 let mesh,probe,loading=false,failed=false,stamp=-Infinity,live=false,count=0
 const users=[]
 function sample(renderer,fields){
    if(failed||loading||!users.length||!renderer.readRenderTargetPixelsAsync||!(sg.weather?.rain>.061))return
    if(g.t>=stamp&&g.t-stamp<.214)return
    stamp=g.t;loading=true
    probe??=coverProbe(fields)
    probe(renderer,users,g.t).catch(()=>{failed=true}).finally(()=>{loading=false})
 }
 function update(crowd,dt){
    users.length=0
    const rain=sg.weather?.rain||0
    if(!live&&rain<=.048)return
    live=false
    for(const w of crowd){
       if(w.style>4||w.style===2||w.path.pier||!w.visible||w.occupancy<=.01){
          const old=w.parasol
          if(old){
             old.life=old.open=old.hand=0
             old.carry=false
             old.probed=old.probeAt=-Infinity
             old.decision=0
          }
          continue
       }
       const key=(w.identity*43213>>>0),arrival=key%197/197
       if(arrival>.87)continue
       const u=w.parasol??={life:0,x:0,z:0,probed:-Infinity,decision:0,colour:colours[(key>>>7)%colours.length],shift:arrival,probeAt:-Infinity}
       const x=w.x-g.p.x,z=w.z-g.p.z
       const d=x*x+z*z
       if(d<61*61){
          u.d=d
          users.push(w)
       }
       const rainThreshold=.082+.237*arrival-(u.life>.1?.042:0)
       let open=rain>rainThreshold
       if(g.t-u.probeAt>.295||g.t<u.probeAt){
           u.room=sg.soffit?.(w.x,w.z,w.y)!=null
           u.probeAt=g.t
       }
       if(g.t-u.probed<1.37&&g.t>=u.probed)open&&=!u.dry
       else open&&=!u.room
       u.life=clamp(u.life+dt*(open?1.114+.31*arrival:-1.383-.437*arrival),0,1)
       u.open=S(u.life,.246,.928)
       u.hand=S(u.life,0,.366)
       u.carry=u.life>.024
       if(!u.carry)continue
       live=true
       // Umbrellas are wider than shoulders. Cant the stems apart and
       // stagger the rims rather than pushing the walkers into traffic.
       let tx=0,tz=0
       for(const a of crowd){
          if(a===w||!a.parasol?.carry||a.occupancy<=.074||abs(a.y-w.y)>.52)continue
          const ax=w.x-a.x,az=w.z-a.z,dist=hypot(ax,az)
          if(dist>1.481)continue
          const dose=(1-S(dist,.61,1.481))*.247/max(.133,dist)
          tx+=dose*ax;tz+=dose*az
       }
       u.x=damp(u.x,clamp(tx*cos(w.yaw)+tz*sin(w.yaw),-.284,.242),7.628,dt)
       u.z=damp(u.z,clamp(-tx*sin(w.yaw)+tz*cos(w.yaw),-.204,.168),7.628,dt)
    }
    users.sort((a,b)=>a.parasol.d-b.parasol.d)
 }
 function begin(){count=0}
 function put(w,world,local){
    if(count>=capacity)return
    const u=w.parasol
    mesh??=umbrellas(g.scene,capacity)
    mat.multiplyMatrices(world,local)
    const k=.97+.059*u.shift
    const length=S(u.life,.024,.217)*k
    axis.set(length,length,length);mat.scale(axis)
    mesh.setMatrixAt(count,mat)
    const c=u.colour
    mesh.geometry.attributes.state.setXYZW(count++,c.r,c.g,c.b,u.open)
 }
 function end(){
    if(!mesh)return
    mesh.visible=count>0
    mesh.count=count
    if(!count)return
    mesh.instanceMatrix.needsUpdate=true
    mesh.geometry.attributes.state.needsUpdate=true
 }
 return {sample,update,begin,put,end,users,get mesh(){return mesh},get active(){return live},get failed(){return failed}}
}
