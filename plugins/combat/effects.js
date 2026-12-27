import * as T from 'three'
import {muzzleVolume} from './flash.js'
import {V,dir,rnd} from '../../src/engine/math.js'

export function displacedAir(stage,point,dodge){
 stage.plume(point,V(.07,.36,.03),dodge?0xe8ffff:0xbbab96,.197,.166,0,.165)
}

export function guardSparks(stage,point,parry){
 const speed=(parry?3.1:4.9)*.96
 for(let i=0;i<(parry?7:5);i++){
   const v=V(rnd(-1,1),rnd(-.21,1.18),rnd(-.75,.77)).multiplyScalar(speed)
   const tint=parry&&i%3===1?0xa2dfde:i%2?0xf6ae5d:0xfff1c0
   stage.particle(point,v,tint,rnd(.073,.153),rnd(.006,.015),11,true)
 }
}

// Billboard attached to the sampled muzzle, with a short irregular flash.
export function strikeEffects(ctx){
 const scene=ctx.stage
 const flash=muzzleVolume(scene)
 const flare=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   uniforms:{force:{value:0},seed:{value:0},shape:{value:0},phase:{value:0}},
   vertexShader:`varying vec2 v;
   void main(){
    v=uv*2.-1.;
    vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
    p.xy+=position.xy*length(modelMatrix[0].xyz);
    gl_Position=projectionMatrix*p;
   }`,
   fragmentShader:`varying vec2 v; uniform float force,seed,shape,phase;
   void main(){
    float a=atan(v.y,v.x)+seed;
    float radius=length(v);
    float f=sin(a*7.)*.14+sin(a*13.-radius*8.)*.1+.49;
    float core=1.-smoothstep(.028,.31,radius/max(.13,f+.2));
    float outflow=pow(max(0.,1.-radius/f),2.);
    float glow=pow(1.-min(1.,radius),3.);
    vec3 light=vec3(2.8,2.44,1.4)*core+vec3(3.,1.24,.043)*outflow+vec3(.52,.18,.006)*glow;
    if(shape==1.){
      // A compact, broken compression ring and a warm contact point.
      float edge=.21+phase*.47+.027*sin(6.*a);
      float rim=exp(-49.*abs(radius-edge))*(.48+.32*sin(3.*a)+.28*cos(7.*a));
      float dust=pow(max(0.,1.-radius),1.76)*(.51+.17*cos(3.*a)+.21*sin(9.*a));
      light=vec3(1.15,.82,.48)*(rim*.22+core*.93+dust*.37);
    }
    if(shape==2.){
      // A cold edge catches the light only along the blade's travel.
      float e=dot(v,vec2(cos(seed),sin(seed)));
      float thin=exp(-abs(e)*31.)*pow(max(0.,1.-radius),1.3);
      light=vec3(.88,1.04,1.16)*(thin*1.56+glow*.21)+vec3(1.,.95,.71)*core;
    }
    if(shape==3.){
      // A brief white contact, then separated streaks with individually
      // staggered lengths. The flash remains attached through hit stop.
      float glint=exp(-abs(v.y+.25*v.x)*45.)*pow(max(0.,1.-radius),1.7);
      float arc=exp(-abs(radius-(.21+.57*phase))*40.)*max(0.,sin(4.*a));
      float rays=0.;
      for(int i=0;i<7;i++){
        float offset=float(i)*2.39996+seed;
        vec2 axis=vec2(cos(offset),sin(offset));
        float r=dot(v,axis);
        float strip=abs(dot(v,vec2(axis.y,-axis.x)));
        float end=(.47+.31*sin(offset*4.))*(.89+phase*.39);
        rays+=exp(-strip*133.)*smoothstep(.08+phase*.27,.18+phase*.27,r)*(1.-smoothstep(end-.19,end,r));
      }
      light=vec3(.67,1.13,1.07)*(glint+arc*.19+glow*.51)+vec3(1.45,1.29,.91)*(core+rays);
    }
    gl_FragColor=vec4(light*force,1.);
    #include <colorspace_fragment>
   }`
 }))
 flare.visible=false;flare.renderOrder=6;scene.add(flare)
 const casings=new T.InstancedMesh(new T.CylinderGeometry(.009,.011,.052,9),new T.MeshStandardMaterial({color:0xeab665,metalness:.68,roughness:.31}),28)
 casings.count=0;casings.frustumCulled=false;scene.add(casings)
 // Capped impact marks on static tagged surfaces. The ragged rings and
 // cores share one batch. Never stick marks to a moving actor or the sea.
 const holes=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec2 xy;varying vec3 rim;
   void main(){xy=position.xy;rim=instanceColor;
    gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 xy;varying vec3 rim;
   void main(){
    float a=atan(xy.x,xy.y);
    float r=length(xy)*(1.+.094*sin(11.*a)+.051*cos(a*17.));
    gl_FragColor=vec4(mix(vec3(.017,.009,.006),rim,smoothstep(.45,.68,r)),1.-smoothstep(.66,.95,r));
    #include <colorspace_fragment>
   }`
 }),56)
 holes.frustumCulled=false;holes.count=0;holes.setColorAt(0,new T.Color())
 scene.add(holes)
 const marks=[],axis=V(0,0,1)
 const dent=(p,normal,kind,heavy)=>{
   if(marks.length>=56)marks.shift()
   const metal=kind==='metal'
   marks.push({p:p.clone().addScaledVector(normal,.007),q:new T.Quaternion().setFromUnitVectors(axis,normal),
    color:new T.Color(metal?0xae9671:0xc2945d),size:(heavy?.099:.065),angle:rnd(0,6.28),height:metal?1:1.48,life:8})
 }
 const shells=[],tmp=new T.Object3D()
 let age=100,last=0,k=0,blastAge=100,pingAt=0
 const burstLight=new T.Vector4()
 const light=new T.Vector4(0,0,0,0)
 const glow=new T.PointLight(0xffb25d,0,7,2)
 scene.add(glow)
 const reset=()=>{blastAge=100;flash.reset();marks.length=holes.count=shells.length=casings.count=light.w=0;flare.visible=false;age=100}
 function ignite(p,strength,scale,seed,shape=0){
   flare.material.uniforms.shape.value=shape
   flare.position.copy(p)
   flare.scale.setScalar(scale)
   flare.material.uniforms.seed.value=seed
   age=0;k=strength
 }
 function report(weapon,player,muzzle,d,heavy,clear){
   if(!clear)return
   const p=muzzle.clone().addScaledVector(d,.064)
   flash.fire(muzzle,d,heavy?1:0)
   if(!weapon.scope){
    ignite(p,heavy?.63:.52,heavy?.66:.52,weapon.shotChain*1.93)
    const gas=d.clone().multiplyScalar(1.31);gas.y+=.48
    ctx.stage.plume(p,gas,0x969798,.137+weapon.hotBarrel*.14,.58,0,.21)
   }
   if(shells.length>=28)shells.shift()
   const side=dir(player.face+Math.PI/2)
   const a=ejectionPort()??V(player.x,player.y+1.46+d.y*.34-.46*weapon.low,player.z)
     .addScaledVector(dir(player.face),.43).addScaledVector(side,.29)
   const v=side.multiplyScalar(rnd(1.72,2.52)).addScaledVector(d,-rnd(.48,1.16))
   v.y=rnd(1.28,2.73)
   shells.push({p:a,v,t:heavy?-.321:-.029,size:heavy?1.47:1,spin:rnd(19,42),bounce:0})
 }
 function strike(face,p,blade,combo){
   const lift=combo===2,force=lift?1.25:blade?.84:.59
   const side=dir(face+Math.PI/2).multiplyScalar(combo===1?-1:1)
   const v=dir(face)
   ignite(p,force,blade?(lift?1.44:1.06):lift?.813:.63,blade?(lift?-.16:combo===1?1.89:1.19):combo*2.21,blade?2:1)
   if(!blade){
    for(let i=0;i<(lift?6:4);i++){
     const air=side.clone().multiplyScalar(rnd(-1.48,1.15)).addScaledVector(v,rnd(-1,.41))
     air.y=rnd(-.2,1.1)
     ctx.stage.plume(p,air,0xcebc9f,rnd(.13,.26),rnd(.17,.36),0,.26)
    }
    return
   }
   const count=lift?16:10
   for(let i=0;i<count;i++){
    const speed=rnd(2,8.1)*force
    const s=side.clone().multiplyScalar((lift?rnd(-.78,.78):rnd(.12,1))*speed)
    s.addScaledVector(v,rnd(-2.48,1.19));s.y=lift?rnd(-5,3):rnd(-1.16,4.8)
    ctx.stage.particle(p,s,i%3===0?0xffefc7:0xff9936,rnd(.079,.241),rnd(.009,.026),16,true)
   }
 }
 const ejectionPort=()=>ctx.avatar.anchor('tool-frame',{offset:{x:.046,y:.104,z:-.043}})
 function step(weapon,dt,hidden=false){
   const player=ctx.player,scope=!!weapon.scope,time=ctx.time
   if(time<last)reset()
   last=time
   const shape=flare.material.uniforms.shape.value
   const duration=shape===1?.091:shape===3?.082:.055
   flare.material.uniforms.phase.value=Math.min(1,age/duration)
   const f=age>=duration?0:k*(1-age/duration)**2
   flare.visible=f>0&&!scope
   flare.material.uniforms.force.value=f
   const p=flare.position
   light.set(p.x,p.y,p.z,flare.visible?f:0)
   flash.step(scope||hidden,dt,light)
   if(blastAge<.247){
     const glow=burstLight.w*Math.exp(-17.91*blastAge)
     if(light.w<glow)light.set(burstLight.x,burstLight.y,burstLight.z,glow)
     blastAge+=dt
   }
   glow.position.set(light.x,light.y,light.z);glow.intensity=light.w*.69
   age+=dt
   let n=0
   for(let i=marks.length-1;i>=0;i--){
     const stamp=marks[i]
     stamp.life-=dt
     if(stamp.life<=0){marks.splice(i,1);continue}
     tmp.position.copy(stamp.p);tmp.quaternion.copy(stamp.q);tmp.rotateZ(stamp.angle)
     const r=stamp.size*Math.min(1,stamp.life*2)
     tmp.scale.set(r,r*stamp.height,1)
     tmp.updateMatrix();holes.setMatrixAt(n,tmp.matrix);holes.setColorAt(n++,stamp.color)
   }
   holes.count=n
   if(n)holes.instanceMatrix.needsUpdate=holes.instanceColor.needsUpdate=true
   n=0
   for(let i=shells.length-1;i>=0;i--){
     const s=shells[i],p=s.p
     if(s.t<0&&ctx.focus.owns&&!player.swimming&&weapon.selected===(s.size>1?1:0)){
       const port=ejectionPort()
       if(port)p.copy(port)
     }
     if((s.t+=dt)<0)continue
     if(s.t>1.59||p.y<0){shells.splice(i,1);continue}
     s.v.y-=dt*12
     p.addScaledVector(s.v,dt)
     const y=ctx.terrain.ground(p.x,p.z,p.y+.24)
     if(s.v.y<0&&p.y<=y+.013){
       p.y=y+.013
       s.v.y*=-.32;s.v.multiplyScalar(.68)
       if(s.bounce++===0&&time>pingAt){ctx.sound('tinkle',p);pingAt=time+.19}
     }
     if(scope||player.seated||ctx.camera.view.position.distanceToSquared(p)<.48)continue
     tmp.position.copy(p)
     tmp.rotation.set(s.bounce>1?Math.PI/2:s.t*s.spin,s.spin*.5,s.bounce>1?0:s.t*12)
     tmp.scale.setScalar(s.size*Math.min(1,(1.59-s.t)*4))
     tmp.updateMatrix();casings.setMatrixAt(n++,tmp.matrix)
   }
   casings.count=n
   if(n)casings.instanceMatrix.needsUpdate=true
 }
 const clash=at=>ignite(at,1.05,1.12,.84,3)
 const blast=(p,energy)=>{
   const glow=burstLight.w*Math.exp(-17.91*blastAge)
   if(glow>energy)return
   blastAge=0;burstLight.set(p.x,p.y,p.z,energy)
 }
 const cannon=(p,d)=>flash.fire(p,d,2)
 function dispose(){
   flash.dispose()
   for(const object of [flare,casings,holes]){
     scene.remove(object);object.geometry.dispose();object.material.dispose()
   }
   scene.remove(glow)
 }
 return {blast,cannon,step,light,report,strike,reset,dent,clash,dispose}
}
