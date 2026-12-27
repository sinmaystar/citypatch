import * as T from 'three'
import {V,dir} from '../../src/engine/math.js'

const limit=260,smooth=T.MathUtils.smoothstep
const draws=new WeakMap()
const random=(a,b)=>a+(b-a)*Math.random()

// Break the rendered aircraft into sections at its existing panel boundaries.
// Reuse the red squadron UVs and paint, even for the torn-off control surfaces.
function wreckage(model){
 const paint=model?.getObjectByName('Manta / maintrue')
 if(!paint)return []
 const geo=paint.geometry
 if(draws.has(geo))return draws.get(geo)
 const x=geo.attributes.position,idx=geo.index.array
 const parts=[[],[],[],[],[]]
 const p=V(),q=V()
 for(let i=0;i<idx.length;i+=3){
  p.setScalar(0)
  for(let j=0;j<3;j++)p.add(q.fromBufferAttribute(x,idx[i+j]))
  p.multiplyScalar(1/3)
  const part=Math.abs(p.x)>1?p.x>0?0:1:p.y>2.33&&p.z>2?2:p.z< -1.45?3:4
  parts[part].push(idx[i],idx[i+1],idx[i+2])
 }
 const result=parts.map(indices=>{
  const hull=new T.BufferGeometry()
  for(const [id,a] of Object.entries(geo.attributes))hull.setAttribute(id,a)
  hull.setIndex(indices)
  const center=V()
  for(const id of indices)center.add(q.fromBufferAttribute(x,id))
  center.multiplyScalar(1/indices.length)
  hull.boundingSphere=new T.Sphere(center.clone(),4.6)
  return {hull,center,material:paint.material}
 })
 draws.set(geo,result)
 return result
}

// Light only the receiving aircraft. Shader keys, light counts and shadow
// passes remain constant through a hit. This also preserves the paint atlas.
function illuminate(planes,flash){
 const receivers=new Map()
 for(const v of planes){
  v.model.traverse(m=>{
   if(!m.isMesh)return
   const base=m.material
   if(receivers.has(base)){m.material=receivers.get(base);return}
   if(!base.userData?.pilotFinish&&!m.name.startsWith('Manta / main'))return
   // Manta paint is shared by all Game instances. Keep each flash local.
   const mat=m.material=base.clone()
   receivers.set(base,mat)
   const previous=base.onBeforeCompile,key=base.customProgramCacheKey()
   mat.customProgramCacheKey=()=>key+'-burst'
   mat.onBeforeCompile=function(shader){
    previous.call(this,shader)
    shader.uniforms.explosion=flash
    shader.fragmentShader='uniform vec4 explosion;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 ray=(viewMatrix*vec4(explosion.xyz,1.)).xyz+vViewPosition;
     float d2=dot(ray,ray);
     float front=clamp(dot(normal,ray)*inversesqrt(max(.001,d2)),0.,1.);
     vec3 heat=vec3(1.,.263,.034)*explosion.w/(1.+d2*.0027);
     outgoingLight+=heat*(.2+front*.65)*(.42+diffuseColor.rgb);
     #include <opaque_fragment>`)
   }
  })
 }
}

// A tile of random values, linearly filtered and mipmapped. All wisps share
// one draw, and drift continuously through the same field as they cool off.
function clouds(scene){
 const bytes=new Uint8Array(128*128)
 let seed=37278
 for(let i=0;i<bytes.length;i++)bytes[i]=(seed=Math.imul(seed,16807)>>>0)>>>24
 const tile=new T.DataTexture(bytes,128,128,T.RedFormat)
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.generateMipmaps=true
 tile.minFilter=T.LinearMipmapLinearFilter;tile.magFilter=T.LinearFilter;tile.needsUpdate=true
 const geo=new T.PlaneGeometry(2,2)
 const params=new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('seed',params)
 const mat=new T.ShaderMaterial({
  uniforms:{turbulence:{value:tile}},transparent:true,depthWrite:false,
  vertexShader:`
   attribute vec4 seed;
   varying vec4 info;
   varying vec2 local;
   void main(){
     vec4 view=viewMatrix*instanceMatrix[3];
     float r=instanceMatrix[0].x;
     vec2 corner=position.xy;
     local=corner;
     info=seed;
     info.w*=smoothstep(3.5+r,9.+r*1.3,-view.z);
     float angle=seed.y+seed.x*.46;
     float c=cos(angle),s=sin(angle);
     view.xy+=mat2(c,s,-s,c)*(corner*vec2(r,instanceMatrix[1].y));
     gl_Position=projectionMatrix*view;
   }`,
  fragmentShader:`
   uniform sampler2D turbulence;
   varying vec4 info;
   varying vec2 local;
   float fbm(vec2 p){
     float n=texture2D(turbulence,p).r*.49;
     mat2 turn=mat2(1.38,1.52,-1.52,1.38);
     p=turn*p;n+=texture2D(turbulence,p).r*.274;
     p=turn*p;n+=texture2D(turbulence,p).r*.162;
     p=turn*p;n+=texture2D(turbulence,p).r*.074;
     return n;
   }
   void main(){
    float r=dot(local,local);
    if(r>=1.||info.w<.001)discard;
    float age=info.x;
    vec2 uv=local*.036+vec2(info.y,info.y*2.31);
    float eddy=fbm(uv+vec2(age*.019,-age*.027));
    float n=fbm(uv*1.51+eddy*.012-vec2(.021,.033)*age);
    float density=.65-r+(eddy-.49)*.94+(n-.5)*.68;
    float alpha=smoothstep(-.19,.4,density)*(1.-smoothstep(.55,1.,r))*info.w;
    float heat=info.z+(n-.5)*.86+(eddy-.48)*.58-r*.27;
    float soot=clamp(.13+.61*eddy+.5*n+.14*local.y,0.,1.);
    vec3 smoke=mix(vec3(.013,.014,.019),vec3(.243,.253,.283),pow(soot,3.));
    vec3 fire=mix(vec3(.48,.024,.003),vec3(1.56,.184,.009),smoothstep(.12,.55,heat));
    fire=mix(fire,vec3(2.5,.94,.078),smoothstep(.55,.91,heat));
    fire=mix(fire,vec3(3.5,2.8,1.08),smoothstep(.89,1.24,heat));
    vec3 dye=mix(smoke,fire,smoothstep(.065,.32,heat));
    gl_FragColor=vec4(dye,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.InstancedMesh(geo,mat,limit)
 mesh.count=0;mesh.frustumCulled=false;mesh.name='Burning airframe';mesh.renderOrder=4
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 return {params,mesh}
}
export function airDebris(ctx,planes){
 const flash={value:new T.Vector4(0,0,0,0)}
 illuminate(planes,flash)
 const state={...clouds(ctx.stage),flash,all:[],puffs:[],active:[],clock:0,matrix:new T.Matrix4(),turn:new T.Quaternion()}
 return {
  flash:flash.value,
  burst:(p,target)=>burst(ctx,state,p,target),
  update:dt=>update(ctx,state,dt),
  clear(){
   for(const x of state.all)x.mesh.visible=false
   state.active.length=state.puffs.length=state.mesh.count=flash.value.w=state.clock=0
  }
 }
}
function puff(s,p,v,r,life,heat,alpha,stretch=1){
 if(s.puffs.length>=limit)return
 s.puffs.push({p:p.clone(),v,r,life,heat,alpha,stretch,t:0,angle:random(.1,10.1)})
}
function burst(ctx,s,p,e){
 s.flash.value.set(p.x,p.y,p.z,10.8);s.clock=.46
 const forward=dir(e?.yaw||0,e?.tilt||0).multiplyScalar(e?.speed||17)
 for(const [i,body] of wreckage(e?.model).entries()){
  let d=s.all.find(x=>x.body===body&&!x.mesh.visible)
  if(!d){
   const mesh=new T.Mesh(body.hull,body.material)
   mesh.name='Manta wreckage '+i
   ctx.stage.add(mesh)
   d={body,mesh,spin:V(),p:V(),v:V()};s.all.push(d)
  }
  const rot=d.mesh.quaternion.copy(e.model.quaternion)
  d.p.copy(body.center).applyQuaternion(rot).add(e.p)
  const sign=i===0?1:-1
  d.v.set(i<2?sign*random(8,13):random(-6,6),[4,-1,9,-6,-3][i],i===3?-8:i===2?3:random(-3,5))
  d.v.applyQuaternion(rot).addScaledVector(forward,i<2?.78:1)
  d.spin.set(random(-.9,.8),random(-.45,.45),sign).normalize()
  d.speed=random(3.8,7.1)*(i<3?1:.56)
  d.fire=i===4?1.62:i===0?.87:i===2?.66:0
  d.t=d.since=0;d.life=random(2.35,2.92);d.mesh.visible=true
  s.active.push(d)
 }
 // An asymmetric bright ignition, then several slower turbulent lobes
 // travelling along the last heading rather than a fixed radial shell.
 for(let j=0;j<(ctx.stage.quality?13:9);j++){
  const axis=V(random(-1,1),random(-.7,1),random(-1,1))
  const pos=p.clone().addScaledVector(axis,1.53)
  const v=axis.multiplyScalar(random(3.9,7.8)).addScaledVector(forward,random(.19,.47))
  puff(s,pos,v,random(3.5,5.8),random(1.05,1.89),random(.61,1.24),.93,random(.67,1.08))
 }
 puff(s,p,forward.clone().multiplyScalar(.37),6.63,.35,1.85,1)
 // Small burning fragments outrun the core. Each plume stretches in the
 // orientation of the aircraft, with a hot leading edge and a cooler wake.
 const jets=[V(-1,.42,.28),V(.75,.96,-.2),V(.16,-.47,1)]
 for(const axis of jets){
  if(e?.model)axis.applyQuaternion(e.model.quaternion)
  axis.normalize()
  const speed=random(25,33)
  const count=ctx.stage.quality?6:4
  for(let i=0;i<count;i++){
   const u=i/(count-1)
   const pos=p.clone().addScaledVector(axis,u*1.4)
   const v=axis.clone().multiplyScalar(speed*(.34+.66*u)).addScaledVector(forward,.41)
   puff(s,pos,v,2.21-1.32*u,random(.72,1.13),.5+u*.54,.86,.85)
  }
 }
 for(let i=0;i<68;i++){
  const axis=V(random(-1,1),random(-1,1),random(-1,1)).normalize()
  const start=p.clone().addScaledVector(axis,random(.46,2.79))
  const velocity=axis.multiplyScalar(random(10,32)).addScaledVector(forward,.78)
  ctx.stage.particle(start,velocity,i%3?0xffa22b:0xffebbe,random(.27,.87),random(.027,.079),13,true)
 }
}
function update(ctx,s,dt){
 if(!s.active.length&&!s.puffs.length&&!s.clock)return
 const camera=ctx.camera.view.position
 if(s.clock>0){
  s.clock=Math.max(0,s.clock-dt)
  s.flash.value.w=10.8*(s.clock/.46)**3
 }
 for(let i=s.active.length-1;i>=0;i--){
  const d=s.active[i],m=d.mesh
  d.t+=dt;d.v.y-=16.4*dt
  d.v.multiplyScalar(Math.exp(-.34*dt));d.p.addScaledVector(d.v,dt)
  if(d.t>=d.life||d.p.y<Math.max(.08,ctx.terrain.ground(d.p.x,d.p.z,150))){
    m.visible=false;s.active.splice(i,1);continue
  }
  m.quaternion.multiply(s.turn.setFromAxisAngle(d.spin,d.speed*dt))
  const fade=smooth(d.life-d.t,0,.41)*smooth(d.p.distanceTo(camera),4.6,10)
  m.scale.setScalar(fade)
  m.position.copy(d.body.center).applyQuaternion(m.quaternion).multiplyScalar(-fade).add(d.p)
  if(d.t<d.fire&&(d.since-=dt)<=0){
   const k=1-d.t/d.fire
   d.since+=ctx.stage.quality ? .048 : .085
   const flow=d.v.clone().multiplyScalar(.21);flow.y+=2.36
   puff(s,d.p,flow,1.03+k*1.49,.86+k*.47,.42+k*.24,.86,.7)
   ctx.stage.particle(d.p,d.v.clone().multiplyScalar(.52),0xffaf24,.248,.054,5,true)
  }
 }
 const list=s.puffs
 for(let i=list.length-1;i>=0;i--){
   const a=list[i]
   if((a.t+=dt)>=a.life){list.splice(i,1);continue}
   a.p.addScaledVector(a.v,dt);a.v.multiplyScalar(Math.exp(-1.95*dt));a.v.y+=6.3*dt
   // Freeze each wisp's depth on emission. Re-sorting overlapping smoke
   // every frame flashed the bright core through soot during fly-bys.
   if(a.d===undefined)a.d=camera.distanceToSquared(a.p)
 }
 list.sort((a,b)=>b.d-a.d)
 s.mesh.count=list.length
 for(let i=0;i<list.length;i++){
   const a=list[i],q=a.t/a.life
   const size=a.r*(.36+.83*(1-Math.exp(-q*5))+.32*q)
   const heat=a.heat*Math.exp(-q*q*18)-q*.42
   s.matrix.makeScale(size,size*a.stretch,1).setPosition(a.p)
   s.mesh.setMatrixAt(i,s.matrix)
   s.params.setXYZW(i,q,a.angle,heat,a.alpha*(1-smooth(q,.4,1)))
 }
 s.mesh.instanceMatrix.needsUpdate=s.params.needsUpdate=true
}
