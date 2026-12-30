// A turntable lit by large physical sources. The inspected model is
// the same car, door, articulated wheel and dashboard as on the road.
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {makeMotor} from './motor.js'
const {sin,cos,PI,atan,abs,max,exp}=Math
const {clamp,damp}=T.MathUtils
function softbox(render){
 const env=new T.Scene(),plane=new T.PlaneGeometry(1,1)
 const panels=[]
 env.background=new T.Color(.059,.068,.072)
 function panel(x,y,z,w,h,p,temperature=0xffffff){
    const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
    mat.color.setHex(temperature).multiplyScalar(p)
    const m=new T.Mesh(plane,mat)
    m.position.set(x,y,z);m.scale.set(w,h,1);m.lookAt(0,0,0)
    env.add(m);panels.push(mat)
 }
 panel(0,-2,0,17,17,.153,0xdfe8ec)
 panel(-2.1,6,-1.6,12,3.3,1.853,0xf8fcff)
 panel(-2.1,6,2.1,12,.849,1.844)
 panel(8,3,-.91,13,2.12,2.957,0xe4f4ff)
 panel(-6,1.83,.71,8,1.77,1.928,0xffefd9)
 panel(0,1,-10,16,3.7,.895,0xe4efff)
 panel(.4,3.1,9.7,16,3.31,2.334)
 panel(4.8,-.38,3.81,4.411,.15,.841,0xe2edf1)
 panel(-7.8,.34,-5.84,9.84,.31,2.83)
 const target=render.environment(env,{sigma:.013,near:.05,far:30})
 plane.dispose();for(const m of panels)m.dispose()
 return target
}

function paintShop(state,glass,labels){
 const m=new T.MeshPhysicalMaterial({
    vertexColors:true,roughness:.536,metalness:.11,clearcoat:.219,clearcoatRoughness:.136,
    side:T.DoubleSide,transparent:glass,depthWrite:!glass,envMapIntensity:1.018
 })
 m.forceSinglePass=glass
 m.defaultAttributeValues={door:[0]}
 m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,state,{registration:{value:labels}})
   s.vertexShader=`
     uniform vec4 hinge,paint,drive;
     attribute vec4 pivot;
     attribute vec3 treatment;
     attribute float door;
     varying vec3 skin,locus;
     mat2 wheel(float a){float x=cos(a),y=sin(a);return mat2(x,y,-y,x);}
     vec3 motion(vec3 p){
       if(door*hinge.w>0.)p.xz=wheel(-hinge.w)*p.xz;
       else if(abs(pivot.w-2.)<.4)p.xz=wheel(drive.y)*p.xz;
       return p;
     }
    `+s.vertexShader
    .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=motion(objectNormal);')
    .replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 centre=door*hinge.w>0.?vec3(door*hinge.x,hinge.yz):pivot.xyz;
      transformed=motion(position-centre)+centre;
      skin=treatment;locus=position;`)
   s.fragmentShader=`
    varying vec3 skin,locus;
    uniform vec4 paint;
    uniform sampler2D registration,dashboard;
    uniform vec2 fleet;
    uniform float driverEye;
    `+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
     float part=skin.x;
     bool coat=abs(part-1.)<.4,glass=abs(part-2.)<.4;
     bool metal=abs(part-3.)<.4||part>8.5;
     bool lamp=part>3.5&&part<6.5;
     if(coat)diffuseColor.rgb*=paint.rgb;
     if(abs(part-7.)<.4){
       float row=floor(skin.z);
       row=9.+row*11.+floor(fleet.x+.001);
       vec4 label=texture2D(registration,vec2(skin.y,(row+fract(skin.z))*(1./64.)));
       diffuseColor.rgb=label.rgb;
     }
     if(glass){
       diffuseColor.rgb=vec3(.025,.043,.051);
       diffuseColor.a=mix(.684-.145*smoothstep(-.491,.0,-locus.z),.094,driverEye);
     }
     // Occlusion of rough materials inside wheel wells, footwells,
     // and the lower parts of the body facing the polished floor.
     float floorBounce=smoothstep(.0,.676,locus.y);
     diffuseColor.rgb*=.63+.37*floorBounce;
    `)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
     roughnessFactor=coat?.227:glass?.067:metal?.164:lamp?.247:.627;
    `)
   .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
      metalnessFactor=coat?.284:glass?.286:metal?.857:lamp?.321:.031;
    `)
   .replace('#include <lights_physical_fragment>',`#include <lights_physical_fragment>
     material.clearcoat=coat?.941:glass?.86:lamp?.753:metal?.257:.033;
     material.clearcoatRoughness=coat?.112:glass?.044:.158;
    `)
   .replace('#include <opaque_fragment>',`
     if(abs(part-8.)<.45)outgoingLight=texture2D(dashboard,vec2(skin.y,skin.z*.5)).rgb*.89+outgoingLight*.117;
     if(abs(part-5.)<.4)outgoingLight+=vec3(.73,.844,.964);
     if(abs(part-4.)<.4)outgoingLight+=vec3(.276,.009,.004);
     outgoingLight=mix(outgoingLight,vec3(.732)+.268*(1.-exp(-max(vec3(0.),outgoingLight-.732)/.268)),step(vec3(.732),outgoingLight));
     #include <opaque_fragment>
    `)
 }
 return m
}

const floorShader={
 uniforms:{...Reflector.ReflectorShader.uniforms,shape:{value:new T.Vector4()},rims:{value:new T.Vector2()}},
 vertexShader:`uniform mat4 textureMatrix;
 varying vec4 proj;
 varying vec2 onFloor;
 void main(){
   proj=textureMatrix*vec4(position,1.);
   onFloor=(modelMatrix*vec4(position,1.)).xz;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`uniform sampler2D tDiffuse;
 uniform vec4 shape;
 uniform vec2 rims;
 varying vec4 proj;
 varying vec2 onFloor;
 float roundBox(vec2 p,vec2 halfSize,float r){
   vec2 d=abs(p)-halfSize+r;
   return length(max(d,vec2(0.)))+min(max(d.x,d.y),.0)-r;
 }
 void main(){
   vec2 p=onFloor,uv=proj.xy/proj.w;
   vec2 span=shape.xy;
   float shell=roundBox(p,span,.451);
   float form=roundBox(p-.174,span*vec2(1.18,.96),.84);
   float angle=dot(normalize(vec3(cameraPosition.x,1.,cameraPosition.z)),vec3(1.,0.,0.));
   float glow=exp(-.029*dot(p,p))*.103;
   float falloff=smoothstep(1.4,15.,length(p));
   vec3 ground=mix(vec3(.374,.416,.432)+glow,vec3(.681,.704,.712),falloff);
   float canopy=1.-smoothstep(-.537,1.581,form);
   float edge=1.-smoothstep(-.346,.38,shell);
   vec2 tyre=vec2(abs(p.x)-rims.x,min(abs(p.y-shape.z),abs(p.y-shape.w)));
   float contact=exp(-dot(tyre*vec2(5.771,4.692),tyre*vec2(5.771,4.692)));
   vec3 light=texture2D(tDiffuse,uv).rgb;
   float blur=mix(.002,.013,smoothstep(.0,1.35,shell));
   for(int i=0;i<16;i++){
      float a=float(i)*2.39996;
      vec2 offset=sqrt(float(i)+1.)*vec2(cos(a)*.24,sin(a)*.973);
      light+=texture2D(tDiffuse,uv+blur*offset).rgb;
   }
   light/=17.;
   float f=.221*(1.-smoothstep(.019,2.733,shell));
   vec3 c=mix(ground,light,f);
   c*=1.-canopy*.557;c*=1.-edge*.777;c*=1.-contact*.966;
   c*=1.-.479*exp(-dot(tyre,tyre)*6.27);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }`
}

function studioLights(scene,environment){
 scene.environment=environment.texture
 const bounce=new T.HemisphereLight(0xfaffff,0x7c8491,.247)
 const key=new T.DirectionalLight(0xfff9ed,1.188)
 key.position.set(4,5.8,-4.31)
 const edge=new T.DirectionalLight(0xd9eaff,1.058)
 edge.position.set(-4,3,3.71)
 scene.add(bounce,key,edge)
}

// One rail thumbnail per model plus a single high resolution favourite.
// Both read the saved finish and ignore an uncommitted paint preview.
function photoBooth(render,kit,environment,selectedColour,large){
 const W=large?528:216,H=large?206:84
 const scene=new T.Scene(),portrait=new T.PerspectiveCamera(19,W/H,.02,80)
 studioLights(scene,environment)
 const card=new T.WebGLRenderTarget(W,H,{samples:4})
 card.texture.colorSpace=T.SRGBColorSpace
 const photos=new Map()
 function draw(s){
   const colour=selectedColour(s),cached=photos.get(s.id)
   if(cached?.colour===colour)return cached.url
   const o=makeMotor(s,colour,kit)
   const m=paintShop(o.userData.state,false,kit.signs),a=paintShop(o.userData.state,true,kit.signs)
   o.traverse(o=>{if(o.isMesh){o.material=o.material.transparent?a:m;o.castShadow=false}})
   scene.add(o)
   const y=s.height*.486,d=max(s.length*1.293,5.82)
   portrait.position.set(Math.sign(s.eye[0])*d,y+d*.148,-d*.46);portrait.lookAt(0,y,0)
   portrait.updateProjectionMatrix()
   let url
   try{
     render.viewport(null,frame=>frame.render(scene,portrait,card))
     url=render.image(card)
   }finally{
     scene.remove(o);o.userData.dispose();m.dispose();a.dispose()
   }
   if(large)photos.clear()
   photos.set(s.id,{colour,url})
   return url
 }
 return {draw,dispose:()=>card.dispose()}
}
export function garageStudio(render,kit,selectedColour){
 const environment=softbox(render)
 const portraits=photoBooth(render,kit,environment,selectedColour,false)
 const favourites=photoBooth(render,kit,environment,selectedColour,true)
 return {
   photo:spec=>favourites.draw(spec),
   inspect:(element,street,actual)=>inspection(render,kit,environment,portraits.draw,element,street,actual),
   dispose(){environment.dispose();portraits.dispose();favourites.dispose()}
 }
}

function inspection(render,kit,environment,photo,element,street,actual){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.026,80)
 const floor=new Reflector(new T.PlaneGeometry(101,101),{textureWidth:836,textureHeight:512,shader:floorShader,multisample:0})
 floor.rotateX(-PI/2);floor.position.y=-.003
 scene.add(floor)
 scene.background=new T.Color(.681,.704,.712)
 studioLights(scene,environment)
 const outside=new T.PerspectiveCamera(76,1,.048,14812)
 const streetOrigin=new T.Vector3(street.x,street.y,street.z)
 const pose=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-street.yaw)
 let car,spec,paint,glass,cab=false,show=false,angle=0,el=.176,lens=1,theta,tilt=.176,zoom=1,head,sight,side
 let closed=false
 function destroy(){
   if(!car)return
   scene.remove(car)
   car.userData.dispose();paint.dispose();glass.dispose()
   car=null
 }
 function resetHead(){
   head=side*.194;sight=-.386
 }
 function reset(){
   theta=side*2.194;el=.176;zoom=1;resetHead()
 }
 function select(s,hex){
   destroy()
   spec=s;side=Math.sign(s.eye[0])
   car=makeMotor(s,hex,kit)
   car.userData.refresh()
   paint=paintShop(car.userData.state,false,kit.signs)
   glass=paintShop(car.userData.state,true,kit.signs)
   car.traverse(m=>{if(m.isMesh){m.material=m.material.transparent?glass:paint;m.castShadow=false}})
   scene.add(car)
   floor.material.uniforms.shape.value.set(s.width*.5,s.length*.492,s.frontZ,s.rearZ)
   floor.material.uniforms.rims.value.set(s.track*.5,s.radius)
   if(!cab){reset();tilt=el;lens=zoom}
   else resetHead()
   angle=show?1.047:0
 }
 function move(dx,dy){
   if(cab){
     head=clamp(head-dx*.0047,-2.63,2.63)
     sight=clamp(sight+dy*.0046,-1.36,.86)
   }else{
     theta+=dx*.0068;el=clamp(el+dy*.005,.016,1.39)
   }
 }
 function draw(box,dt=.016){
   if(closed||!car||!box.width||!box.height)return
   const w=box.width,h=box.height
   const aspect=w/h
   camera.aspect=aspect
   const u=car.userData
   angle=damp(angle,show?1.063:0,12,dt)
   if(abs(angle-(show?1.063:0))<.001)angle=show?1.063:0
   u.driverDoor(angle);u.interior(cab)
   u.state.drive.value.y=cab?0:-.178*side
   tilt=damp(tilt,el,18,dt);lens=damp(lens,zoom,16,dt)
   if(cab){
     camera.position.fromArray(spec.eye)
     camera.rotation.set(sight,head,0,'YXZ')
     camera.fov=aspect<1?91:76
     floor.visible=false
   }else{
     const dist=spec.length*.887+.869
     const frame=max(dist*(h<551?.883:.759),dist*(aspect<.89?1.193:1.286)/aspect)
     const m=dist*1.83*lens
     camera.fov=2*atan(frame/(2*dist*1.83))*180/PI
     const y=spec.height*.516+.105+(h<551?.124:0)
     camera.position.set(m*sin(theta)*cos(tilt),y+m*sin(tilt),m*cos(theta)*cos(tilt))
     camera.lookAt(0,y,0)
     floor.visible=true
   }
   // Keep small portrait screens clear of the bottom paint and door controls.
   // Shift the film gate without tilting the car or changing its physical scale.
   if(!cab&&aspect<1.24&&h<535){
     camera.setViewOffset(w,h,0,Math.min(55,(535-h)*.28),w,h)
   }else if(camera.view?.enabled)camera.clearViewOffset()
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   const viewport=cab?render.worldViewport:render.viewport
   viewport(element,frame=>{
     if(!cab){frame.render(scene,camera);return}
     outside.position.copy(camera.position).applyQuaternion(pose).add(streetOrigin)
     outside.quaternion.copy(pose).multiply(camera.quaternion)
     outside.aspect=aspect;outside.fov=camera.fov
     outside.updateProjectionMatrix();outside.updateMatrixWorld()
     const visible=actual?.visible,background=scene.background
     try{
       if(actual)actual.visible=false
       frame.hideAvatar(()=>frame.world(outside))
       scene.background=null
       frame.overlay(scene,camera)
     }finally{
       if(actual)actual.visible=visible
       scene.background=background
     }
   })
   return angle!==0&&angle!==1.063||abs(tilt-el)>.001||abs(zoom-lens)>.002
 }
 return {
   select,draw,move,photo,
   zoom:n=>{zoom=clamp(zoom*exp(n*.0018),.592,1.295)},
   paint:c=>car?.userData.pigment(c),
   enter:on=>{cab=on;resetHead()},
   door:on=>{show=on;if(on&&!cab&&side*sin(theta)<.47)theta=side*2.21},
   reset,
   close(){closed=true;destroy();floor.dispose();floor.geometry.dispose()}
 }
}
