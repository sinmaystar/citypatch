import * as T from 'three'
import {V,rnd,clamp} from '../../src/engine/math.js'

// All flight trails use the actual path through world space. A ribbon's
// two soft edges move with the camera, but its centre never follows it.
export class Wake{
 constructor(stage,n=42){
  const geometry=new T.BufferGeometry()
  const xyz=this.xyz=new T.BufferAttribute(new Float32Array(6*n),3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',xyz)
  const time=this.time=new T.BufferAttribute(new Float32Array(n*4),2).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('uv',time)
  const idx=[]
  for(let i=2;i<2*n;i+=2)idx.push(i-2,i-1,i,i-1,i+1,i)
  geometry.setIndex(idx)
  this.n=n;this.points=[]
  const mat=new T.ShaderMaterial({
   vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 p; void main(){
    float d=abs(p.x);
    gl_FragColor=vec4(.86,.935,.99, p.y*pow(max(0.,1.-d*d),3.));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
   transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const mesh=this.mesh=new T.Mesh(geometry,mat)
  mesh.frustumCulled=false;mesh.visible=false;stage.add(mesh)
 }
 reset(){this.points.length=0;this.mesh.visible=false}
 tick(ctx,p,strength,width=.48,life=.62,spin=0){
  const points=this.points
  if(strength>.005||points[0]?.alpha>.005){
   // Segment the ribbon after a break so a resumed roll cannot bridge two manoeuvres.
   if(points.length&&ctx.time-points[0].t>.10)points.unshift({p,t:ctx.time,alpha:0})
   points.unshift({p,t:ctx.time,alpha:strength})
  }
  while(points.length&&(points.length>this.n||points.at(-1).t<ctx.time-life))points.pop()
  this.mesh.visible=points.length>1
  if(!this.mesh.visible)return
  const tangent=V(),offset=V(),normal=V(),cameraPosition=ctx.camera.view.position
  for(let i=0;i<points.length;i++){
   const {p,t,alpha}=points[i],u=clamp((ctx.time-t)/life,0,1)
   const arc=16.2*u+1.41*Math.sin(t*8)
   const x=p.x+u*(.35+.11*Math.cos(t*9)+spin*.19*Math.sin(arc))
   const y=p.y+u*(.12*Math.sin(t*10.1)-Math.abs(spin)*.26+spin*.23*Math.cos(arc))
   const z=p.z+u*(.23+spin*.19*Math.cos(arc))
   tangent.copy(points[Math.max(0,i-1)].p).sub(points[Math.min(i+1,points.length-1)].p)
   offset.copy(cameraPosition).sub(p)
   normal.crossVectors(tangent,offset).normalize().multiplyScalar(width*(.2+u)*(.96+.15*Math.sin(arc+t*11)))
   this.xyz.setXYZ(i*2,x-normal.x,y-normal.y,z-normal.z)
   this.xyz.setXYZ(i*2+1,x+normal.x,y+normal.y,z+normal.z)
   const a=alpha*(1-u)*(1-u)*Math.min(1,(points.length-i-1)*.5)
   this.time.setXY(i*2,-1,a);this.time.setXY(i*2+1,1,a)
  }
  this.mesh.geometry.setDrawRange(0,(points.length-1)*6)
  this.time.needsUpdate=this.xyz.needsUpdate=true
 }
}
function rocket(){
 const root=new T.Group()
 const add=(g,col,z=0)=>{
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:col,metalness:.36,roughness:.41}))
  root.add(m);m.rotation.x=-Math.PI/2;m.position.z=z;return m
 }
 add(new T.CylinderGeometry(.104,.112,1.76,16),0xd6e7ed)
 add(new T.ConeGeometry(.106,.42,16),0x283447,-1.09)
 add(new T.CylinderGeometry(.115,.115,.14,16),0xff9525,-.5)
 add(new T.BoxGeometry(.59,.37,.026),0x58697b,.62)
 add(new T.BoxGeometry(.026,.37,.59),0x58697b,.62)
 add(new T.CylinderGeometry(.118,.114,.17,16),0x4b5060,.83)
 const exhaust=new T.Mesh(new T.CylinderGeometry(.021,.131,1,16,6,true).translate(0,.5,0),
   new T.ShaderMaterial({
    uniforms:{clock:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`varying vec2 tex;uniform float clock;
     void main(){
      vec3 q=position;tex=uv;
      q.xz*=1.+.137*sin(q.y*22.-clock*34.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
     }`,
    fragmentShader:`varying vec2 tex;uniform float clock;
     void main(){
      float heat=1.-tex.y;
      vec3 col=mix(vec3(2.2,.31,.029),vec3(3.1,2.35,1.34),smoothstep(.16,.89,heat));
      gl_FragColor=vec4(col,heat*(.47+.19*sin(clock*68.-tex.y*18.)));
      #include <colorspace_fragment>
     }`}))
 root.add(exhaust);exhaust.rotation.x=Math.PI*.5;exhaust.position.z=.91
 root.userData.exhaust=exhaust
 return root
}
const forward=V(0,0,-1)
export function newBolt(ctx){
 const model=rocket();model.visible=false;ctx.stage.add(model)
 return {model,trail:new Wake(ctx.stage,60),p:model.position,active:false,d:V()}
}
export function animateBolt(ctx,b,dt){
 if(!b.active){b.trail.tick(ctx,b.p.clone(),0,.82,.88);return false}
 b.age+=dt
 const target=aimPoint(b.target)
 if(!b.target||b.target.hp<=0)b.target=null
 const previous=b.p.clone(),next=target.sub(b.p).normalize()
 if(b.target&&b.age>.095)b.d.lerp(next,1-Math.exp(-dt*14)).normalize()
 const fire=T.MathUtils.smoothstep(b.age,.058,.139)
 b.p.addScaledVector(b.d,dt*(b.speed+(99-b.speed)*fire))
 const plume=b.model.userData.exhaust
 plume.visible=fire>.001;plume.material.uniforms.clock.value=b.age
 plume.scale.y=fire*(1.63+.19*Math.sin(49*b.age))
 b.model.quaternion.setFromUnitVectors(forward,b.d)
 const tail=b.p.clone().addScaledVector(b.d,-.96)
 b.trail.tick(ctx,tail,.73*fire,.82,.88)
 if(fire>.12){
  ctx.stage.plume(tail,V(rnd(-.23,.23),.55,rnd(-.31,.31)),0xf2ead9,rnd(.33,.47),rnd(.44,.88),0,.21)
  ctx.stage.plume(tail,b.d.clone().multiplyScalar(71),0xffd99a,.71,.043,4,fire)
 }
 const d=b.p.distanceTo(previous)
 if(ctx.physics.trace(previous,b.d,d)<d-.01||b.age>3.4||b.p.y<ctx.water.level(b.p.x,b.p.z)||!b.target){
  if(b.p.y<ctx.water.level(b.p.x,b.p.z)+.44)ctx.stage.burst(b.p,0xffffff,13,6,'water')
  else if(b.target)ctx.stage.burst(b.p,0xff9334,18,5)
  b.active=b.model.visible=false
  return false
 }
 if(aimPoint(b.target).distanceTo(b.p)<(b.target.flying?3.65:b.target.r+.39)+Math.max(0,d-1.7)*.53){
  b.active=b.model.visible=false
  return true
 }
 return false
}
export function aimPoint(e){
 if(!e)return V()
 if(e.flying&&e.model)return V(0,1.53,0).applyQuaternion(e.model.quaternion).add(e.p)
 return e.aim?V().copy(e.aim):e.p.clone().add(V(0,1.53,0))
}
// Four short paired salvos. Delay relative to simulation time, not a JS
// timer, so pausing or bailing out cannot leave a burst in the next flight.
export function countermeasures(ctx,salvo,sound){
 const cloud=salvo.pyro??=Array.from({length:8},()=>({line:new Wake(ctx.stage,54)}))
 for(let i=0;i<8;i++){
  const f=cloud[i]
  f.line.reset();f.time=ctx.time+(i>>1)*.075;f.p=null;f.age=0;f.s=i%2?1:-1
 }
 sound('flares')
}
export function dispense(ctx,v,salvo,dt){
 if(!salvo.pyro)return
 for(let i=0;i<8;i++){
  const f=salvo.pyro[i]
  if(f.time>ctx.time||!Number.isFinite(f.time))continue
  if(!f.p){
   f.p=v.model.localToWorld(V(f.s*1.86,1.43,2.4))
   const k=i>>1
   f.d=V(f.s*(13.5+2.24*k),5.2-k*3.4,-v.speed*.76+2.3*k).applyQuaternion(v.model.quaternion)
   ctx.stage.plume(f.p,V(),0xffd369,1.3,.12,4,1)
  }
  f.age+=dt
  if(f.age>1.46){f.time=Infinity;f.line.reset();continue}
  const drag=Math.exp(-dt*.86)
  f.d.multiplyScalar(drag);f.d.y-=dt*10.5
  f.p.addScaledVector(f.d,dt)
  const live=1-T.MathUtils.smoothstep(f.age,.41,.87)
  f.line.tick(ctx,f.p.clone(),.63*live,.48,.56)
  if(live>0){
   ctx.stage.plume(f.p,f.d.clone(),0xffb342,1.05+.11*Math.sin(39*f.age+i),.058,4,live)
   if(Math.floor((f.age-dt)*25)<Math.floor(f.age*25))ctx.stage.plume(f.p,V(.47,.18,.22),0xf3dfc7,.42,.63,0,.22*live)
  }
 }
}
export function vapor(ctx,v,lines){
 for(const [index,s] of [[0,1],[1,-1]]){
  const tip=v.model.localToWorld(V(s*3.83,1.56,v.variant===1?3.2:1.78))
  const alpha=clamp((Math.abs(v.bank)-.20)*.65+(v.boost?.18:0)+Math.abs(v.tilt)*.24,0,.6)
  lines[index].tick(ctx,tip,alpha,.49,.58,s)
 }
}

// The last interceptor projects an amber defensive cell. A successful
// counter disrupts the cell instantly. Cannon hits chip it away as well.
export function shield(model){
 const rim=new T.Mesh(new T.SphereGeometry(1,36,24),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{strength:{value:0},clock:{value:0}},
  vertexShader:`varying vec3 local;varying float angle;
   void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);
    angle=abs(dot(normalize(normalMatrix*normal),normalize(-v.xyz)));
    local=position;
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`varying vec3 local;varying float angle;uniform float clock,strength;
   void main(){
    float edge=pow(1.-angle,2.68);
    float sweep=pow(.5+.5*cos(local.z*14.-clock*5.),18.);
    gl_FragColor=vec4(1.,.59,.103,min(.91,.046+.94*edge+.16*sweep+strength*.34));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 rim.scale.set(5.3,2.75,6.5);rim.position.set(0,1.62,0)
 model.add(rim);rim.visible=false
 return rim
}
