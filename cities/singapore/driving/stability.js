import * as T from 'three'

// Keep fine foliage, shade screens and railings stable in camera moves.
// Four spatial samples already come from the MSAA resolve. Do not jitter
// the projection. That would move the reticle and interfere with depth
// tests for shutters, windscreen droplets and reflections. History holds
// linear radiance and eye depth, never the HUD or the final colour grade.
export function stability(renderer,quad,camera,current){
 const images=[0,1].map(i=>{
   const a=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
   a.texture.name='Street light / history '+i
   return a
 })
 const prev=new T.Matrix4(),shift=new T.Matrix4()
 const size=new T.Vector4(),clip=new T.Vector2()
 const scene=new T.Scene()
 const uniforms={
   frame:{value:current.texture},surface:{value:current.depthTexture},
   history:{value:null},size:{value:size},clip:{value:clip},shift:{value:shift},
   persistence:{value:0}
 }
 const mesh=new T.Mesh(quad,new T.ShaderMaterial({
   uniforms,depthTest:false,depthWrite:false,
   vertexShader:`varying vec2 pos;void main(){pos=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`
     uniform sampler2D frame,surface,history;
     uniform vec4 size;
     uniform vec2 clip;
     uniform mat4 shift;
     uniform float persistence;
     varying vec2 pos;
     void main(){
       vec3 c=textureLod(frame,pos,0.).rgb;
       float d=textureLod(surface,pos,0.).r;
       float z=clip.x*clip.y/(clip.y+d*(clip.x-clip.y));
       gl_FragColor=vec4(c,min(z,62000.));
       if(persistence<.005||z<1.8||z>1800.)return;
       // shift is formed in double precision on the CPU. Subtracting
       // two 12 km world coordinates here loses sub-pixel information.
       vec4 last=shift*vec4((2.*pos-1.)*size.zw*z,-z,1.);
       if(last.w<=0.)return;
       vec2 uv=.5+.5*last.xy/last.w;
       if(max(abs(uv.x-.5),abs(uv.y-.5))>.499)return;
       vec2 delta=(uv-pos)/size.xy;
       float motion=length(delta);
       float weight=persistence*mix(.477,1.,smoothstep(.13,.74,motion))*smoothstep(2.1,4.7,z)*(1.-smoothstep(23.,72.,motion));
       vec4 previous=textureLod(history,uv,0.);
       float dev=abs(previous.w-last.w)/last.w;
       weight*=1.-smoothstep(.009,.106,dev);
       if(weight<.005)return;
       // Clamp in the current local colour envelope. Disoccluded street
       // signs and moving hands must not leave light or dark trails.
       vec2 dx=vec2(size.x,0.),dy=vec2(0.,size.y);
       vec3 l=textureLod(frame,pos-dx,0.).rgb,r=textureLod(frame,pos+dx,0.).rgb;
       vec3 u=textureLod(frame,pos+dy,0.).rgb,b=textureLod(frame,pos-dy,0.).rgb;
       vec3 low=min(c,min(min(l,r),min(u,b)));
       vec3 high=max(c,max(max(l,r),max(u,b)));
       vec3 avg=.25*(l+r+u+b);
       vec3 h=clamp(previous.rgb,low,high);
       const vec3 luma=vec3(.222,.702,.076);
       float disagreement=dot(abs(c-h),luma)/(.067+dot(c+h,luma));
       weight*=1.-.836*smoothstep(.178,.557,disagreement);
       // Retain local contrast lost when the old point falls between
       // texels. Limit the correction to the same neighbourhood envelope.
       vec2 f=fract(delta);
       float phase=dot(f,1.-f);
       vec3 restore=(c-avg)*(.747*phase);
       gl_FragColor.rgb=mix(c,clamp(h+restore,low,high),weight);
     }`
 }))
 mesh.frustumCulled=false
 scene.add(mesh)
 let n=0,lastFrame=-Infinity,lastCamera=null
 return function resolve(g){
   const cam=g.camera,{width:w,height:h}=current
   if(w*h>3400000||g.plugins?.current?.temporal===false||g.temporal===false){
     lastFrame=-Infinity
     return current.texture
   }
   const index=n++&1,out=images[index],other=images[1-index]
   const dt=g.t-lastFrame
   const valid=dt>.001&&dt<.081&&other.width===w&&other.height===h&&cam===lastCamera
   out.setSize(w,h)
   uniforms.persistence.value=valid ? .605*Math.exp(-12*Math.max(0,dt-1/60)):0
   uniforms.history.value=other.texture
   clip.set(cam.near,cam.far)
   size.set(1/w,1/h,1/cam.projectionMatrix.elements[0],1/cam.projectionMatrix.elements[5])
   shift.multiplyMatrices(prev,cam.matrixWorld)
   prev.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
   lastFrame=g.t;lastCamera=cam
   renderer.setRenderTarget(out)
   renderer.render(scene,camera)
   return out.texture
 }
}
