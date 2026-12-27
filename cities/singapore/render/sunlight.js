import * as T from 'three'
// The main light follows the player at centimetre resolution. For the next
// several blocks, project the actual architecture into a stable second
// light-space depth buffer. Only recapture on a shift of the coverage area.
const sun=new T.Vector3(-49,75,39).normalize()
const lr=new T.Vector3(0,1,0).cross(sun).normalize()
const up=sun.clone().cross(lr).normalize()
const side=3072
const channel=27
export function districtShadow(renderer){
 const extent={value:1.0},position={value:new T.Vector3()},matrix={value:new T.Matrix4()}
 const camera=new T.OrthographicCamera(-1,1,1,-1,1,8400)
 camera.layers.set(channel)
 const depth=new T.DepthTexture(side,side,T.UnsignedIntType)
 const buffer=new T.WebGLRenderTarget(side,side,{format:T.RedFormat,depthTexture:depth})
 const material=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
 let x=Infinity,z=Infinity,r=0,largest=0,second=false
 function enroll(obj){
  if(!obj.isMesh||obj.isSkinnedMesh||obj.isSprite||!obj.geometry?.attributes.position)return
  if(obj.material?.transparent||obj.material?.alphaTest||obj.material?.isShaderMaterial)return
  if(obj.castShadow||obj.name.startsWith('Singapore • built fabric'))obj.layers.enable(channel)
 }
 function update(g){
  position.value.copy(g.p)
  const high=g.p.y>321||(r>1000&&g.p.y>219)
  const radius=high?3130:946
  const cx=g.p.x,cz=g.p.z
  const direction=g.sg?.weather?.uniforms.sgLightDir.value||sun
  const moved=radius!==r||Math.abs(x-cx)>=r*.155||Math.abs(z-cz)>=r*.155
  const changed=sun.dot(direction)<.99999966
  // Recompute after a streaming burst so additions to the skyline
  // cannot disappear from the occlusion field until the next block.
  const queued=g.city.graphics.queue.length
  largest=Math.max(queued,largest)
  const refresh=queued===0&&largest>=8
  if(!moved&&!changed&&!refresh&&!second)return
  second=!!(moved&&queued>0)
  if(!queued)largest=0
  x=cx;z=cz;r=radius
  sun.copy(direction)
  lr.set(0,1,0).cross(sun).normalize()
  up.copy(sun).cross(lr).normalize()
  const {scene,city}=g
  city.graphics.root.traverseVisible(enroll)
  for(const layer of scene.children)if(layer.userData?.shelter)layer.traverseVisible(enroll)
  const origin=camera.position.set(cx,26,cz),res=2*r/side
  for(const v of [lr,up]){
   const q=origin.dot(v)
   origin.addScaledVector(v,Math.round(q/res)*res-q)
  }
  const target=origin.clone();camera.position.addScaledVector(sun,4400)
  camera.lookAt(target);camera.updateMatrixWorld(true)
  Object.assign(camera,{left:-r,right:r,bottom:-r,top:r});camera.updateProjectionMatrix()
  matrix.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  extent.value=res
  const auto=renderer.shadowMap.autoUpdate,need=renderer.shadowMap.needsUpdate,tmp=scene.overrideMaterial
  const prev=renderer.getRenderTarget(),back=scene.background
  renderer.shadowMap.autoUpdate=renderer.shadowMap.needsUpdate=false
  scene.overrideMaterial=material;scene.background=null
  try{renderer.setRenderTarget(buffer);renderer.render(scene,camera)}
  finally{
   renderer.setRenderTarget(prev);scene.overrideMaterial=tmp;scene.background=back
   renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=need
  }
 }
 return {update,uniforms:{occlusionField:{value:depth},occlusionMatrix:matrix,shadowCentre:position,shadowPixel:extent}}
}
export const shadowPrelude=`
 uniform mat4 occlusionMatrix;
 uniform sampler2D occlusionField;
 uniform vec3 shadowCentre;
 uniform float shadowPixel;
 float attenuate(vec3 p,vec3 n,float centre){
   vec3 shadow=(occlusionMatrix*vec4(p,1.)).xyz*.5+.5;
   vec2 st=shadow.xy;
   float blend=smoothstep(23.,43.,centre)*(1.-smoothstep(.354,.492,max(abs(st.x-.5),abs(st.y-.5))));
   float ao=0.;
   if(blend>.001){
    vec3 l=sgLightDir;
    float facing=max(.0,dot(l,n));
    float eps=shadowPixel*(.426+1.35*(1.-facing))+.16;
    vec2 size=vec2(1./3072.);
    vec2 uv=st/size-.5,base=floor(uv),f=fract(uv);
    // Bilinear PCF using light-space metres, independent of camera FOV.
    vec4 a=vec4(
     texture2D(occlusionField,(base+vec2(.5,.5))*size).r,
     texture2D(occlusionField,(base+vec2(1.5,.5))*size).r,
     texture2D(occlusionField,(base+vec2(.5,1.5))*size).r,
     texture2D(occlusionField,(base+vec2(1.5,1.5))*size).r);
    vec4 occluded=smoothstep(vec4(eps),vec4(eps+.361+shadowPixel*.687),(shadow.z-a)*8399.);
    ao=mix(mix(occluded.x,occluded.y,f.x),mix(occluded.z,occluded.w,f.x),f.y);
    ao*=.45+.55*smoothstep(-.11,.42,dot(n,l));
   }
   return ao*blend;
 }
`

