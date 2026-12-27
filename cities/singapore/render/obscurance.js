import * as T from 'three'
import {atmosphereFields} from './weather.js'
import {poolFields,daylightRooms} from './illumination.js'
import {terminalReceivers} from '../places/resort/photometry.js'

// The half-scale pass integrates close contacts in view space and accumulates
// local incident light. Never blur the colour render. Depth on the full grid
// rejects lighting from the other side of a silhouette during reconstruction.
export const depthPrelude=`
 uniform sampler2D depth;
 uniform mat4 world;
 uniform vec2 dims,clip;
 uniform float focal;
 varying vec2 coord;
 float zAt(vec2 st){
   float d=texture2D(depth,st).x;
   return clip.x*clip.y/(clip.y+d*(clip.x-clip.y));
 }
 vec3 beam(vec2 st){return vec3((st-.5)*dims/focal,-1.);}
 vec3 viewPoint(vec2 st){return beam(st)*zAt(st);}
 vec3 eyeNormal(vec2 uv,vec3 p){
   vec2 stepX=vec2(1.,0.)/dims;
   vec2 stepY=vec2(0.,1.)/dims;
   vec3 a=p-viewPoint(uv-stepX),b=viewPoint(uv+stepX)-p;
   vec3 c=p-viewPoint(uv-stepY),d=viewPoint(uv+stepY)-p;
   vec3 n=cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d);
   n*=inversesqrt(max(1.e-25,dot(n,n)));
   // At hand's length a single pixel can be smaller than the change in
   // the resolved depth sample. Centre the slope over a small visual
   // angle instead. Keep the one-sided estimate at depth breaks and the
   // original stencil for scenery, including everything beyond 1.25 m.
   float z=-p.z;
   if(z<1.25){
      float reach=clamp(floor(focal*.015+.5),5.,24.);
      vec3 left=p-viewPoint(uv-reach*stepX),right=viewPoint(uv+reach*stepX)-p;
      vec3 down=p-viewPoint(uv-reach*stepY),up=viewPoint(uv+reach*stepY)-p;
      float h=.0006+z*.022;
      vec3 dx=abs(left.z-right.z)<h?left+right:(abs(left.z)<abs(right.z)?left:right);
      vec3 dy=abs(down.z-up.z)<h?down+up:(abs(down.z)<abs(up.z)?down:up);
      vec3 wide=cross(dx,dy);
      wide*=inversesqrt(max(1.e-25,dot(wide,wide)));
      float rim=max(abs(dx.z),abs(dy.z));
      float edge=1.-smoothstep(.067*z,.15*z,rim);
      n=mix(n,wide,edge*(1.-smoothstep(.379,1.25,z)));
      n*=inversesqrt(max(1.e-25,dot(n,n)));
   }
   return n;
 }
`
export const surfaceLookup=`
 uniform sampler2D softLight,softDepth;
 uniform vec2 shadeDim;
 vec4 incidentLight(float z){
   vec2 pixel=coord*shadeDim-.5;
   ivec2 a=ivec2(floor(pixel+.5));
   float width=.01265+.00941*z;
   vec4 sum=vec4(.0);
   float amount=.0;
   for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
     ivec2 b=clamp(a+ivec2(i,j),ivec2(0),ivec2(shadeDim)-1);
     float depthHere=texelFetch(softDepth,b,0).x;
     vec2 u=vec2(b)-pixel;
     float delta=abs(z-depthHere)/width;
     float weight=exp2(-1.074*dot(u,u))/(1.+delta*delta);
     sum+=texelFetch(softLight,b,0)*weight;
     amount+=weight;
   }
   return sum/max(.0475,amount);
 }
`
const gather=`
 float noise(vec2 p){
    // Stable interleaved sampling, independent of simulation time.
    return fract(52.9821*fract(dot(p,vec2(.067111,.005837))));
 }
 float visibility(vec2 st,vec3 origin,vec3 n,float jitter){
    float z=-origin.z;
    float diameter=clamp(focal*.846/z,4.76,69.);
    float angle=6.28318*jitter;
    vec2 dir=vec2(cos(angle),sin(angle));
    mat2 stepAngle=mat2(-.73737,.67549,-.67549,-.73737);
    float ao=0.;
    float phase=fract(jitter*9.246);
    for(int j=0;j<22;j++){
      float radius=(float(j)+phase)/22.;
      vec2 offset=dir*(1.92+radius*radius*diameter);
      vec2 uv=st+round(offset)/dims;
      vec3 v=viewPoint(uv)-origin;
      float dd=dot(v,v);
      float inverse=inversesqrt(.000014+dd);
      float elevation=dot(n,v)*inverse;
      float visible=1.-smoothstep(.048,1.241,dd);
      float hit=max(.0,elevation-.052-.00131*inverse)*visible;
      ao+=hit;
      dir=stepAngle*dir;
    }
    return ao*(1./22.)*(1.-smoothstep(34.,87.,z));
 }
`
export function contacts(renderer,uniforms,quad,camera){
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,count:2,depthBuffer:false,
   minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 target.textures[0].name='Contact • incident light'
 target.textures[1].name='Contact • surface depth'
 target.textures[1].format=T.RedFormat
 const root=new T.Scene()
 uniforms.softLight={value:target.textures[0]};uniforms.softDepth={value:target.textures[1]}
 uniforms.shadeDim={value:new T.Vector2()}
 const fragment=fields=>`
   layout(location=0) out vec4 shaded;
   layout(location=1) out vec4 distanceLayer;
   ${atmosphereFields}
   ${depthPrelude}
   ${poolFields(fields)}
   ${daylightRooms}
   ${gather}
   void main(){
     vec2 st=(floor(coord*dims)+.5)/dims;
     vec3 eye=viewPoint(st);
     float z=-eye.z;
     distanceLayer=vec4(z,.0,.0,1.);
     shaded=vec4(0.);
     float lights=max(sgNight,.367*sgRain);
     if(z>86.&&lights<.002||z>275.)return;
     float jitter=noise(gl_FragCoord.xy);
     vec3 normal=eyeNormal(st,eye);
     float ao=z<86.?visibility(st,eye,normal,jitter):.0;
     vec3 p=mat3(world)*eye+world[3].xyz;
     vec3 n=mat3(world)*normal;
     vec3 field=vec3(0.);
     lights=max(lights,max(.592*indoorLight(p),.328*max(hallLight(p),lobbyLight(p))));
     if(lights>.003&&p.y>1.29){
       field=flood(p,n,-normalize(mat3(world)*eye),vec3(.62),st);
       field*=lights*(1.-smoothstep(168.,268.,z));
     }
     shaded=vec4(field,ao);
   }`
 let fields=terminalReceivers()
 const material=new T.ShaderMaterial({
   uniforms,depthWrite:false,depthTest:false,glslVersion:T.GLSL3,
   vertexShader:`out vec2 coord;
   void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:fragment(fields)
 })
 const plane=new T.Mesh(quad,material)
 root.add(plane)
 return scene=>{
   const next=terminalReceivers(scene)
   if(fields!==next){
     fields=next
     material.fragmentShader=fragment(fields)
     material.needsUpdate=true
   }
   const d=uniforms.dims.value,w=Math.ceil(d.x/2),h=Math.ceil(d.y/2)
   uniforms.shadeDim.value.set(w,h)
   target.setSize(w,h)
   renderer.setRenderTarget(target);renderer.render(root,camera)
 }
}
