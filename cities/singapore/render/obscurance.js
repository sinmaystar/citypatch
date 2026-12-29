import * as T from 'three'
import {atmosphereFields} from './weather.js'
import {poolFields,daylightRooms} from './illumination.js'
import {terminalReceivers} from '../places/resort/photometry.js'
import {depthPrelude,gather} from '../../../src/models/atmosphere/depth.js'
export {depthPrelude,surfaceLookup} from '../../../src/models/atmosphere/depth.js'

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
