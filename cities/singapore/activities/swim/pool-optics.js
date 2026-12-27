import {infinity,pools} from './pool-sites.js'
import {Vector4} from 'three'
export function poolLens(){
 const field={value:new Vector4()}
 const uniform={sgLane:field}
 function set(g){
   const p=g.camera.position
   field.value.w=0
   if(!g.sg)return
   for(const q of pools){
     if(p.y<q.water+.01||p.y>q.water+62||Math.abs(p.x-q.cx)>q.radius+32||Math.abs(p.z-q.cz)>q.radius+32)continue
     field.value.set(q.cx,q.water,q.cz,q===infinity?2:1);return
   }
 }
 return {uniform,set}
}
// A section is linear between successive surveyed stations. Use the same
// segments that form the visible mesh so refraction terminates at the coping.
const f=n=>n.toFixed(6)
const edge=infinity.sections.slice(1).map(([x,y],i)=>{
 const [a,b]=infinity.sections[i]
 return 'if(p.x<'+f(x)+')return '+f(b)+'+(p.x-('+f(a)+'))*'+f((y-b)/(x-a))+';'
}).join('\n')
export const wetLens=`
 uniform vec4 sgLane;
 float poolEdge(vec2 p){
   ${edge}
   return -11.;
 }
 vec3 refractedTiles(vec3 color,vec3 ray,float z){
   if(sgLane.w<.5||ray.y>=-.022)return color;
   vec3 eye=world[3].xyz-sgLane.xyz;
   float t=-eye.y/ray.y;
   float depth=(z-t)*-ray.y;
   if(depth<=.001||depth>1.57||t>89.)return color;
   vec2 p=eye.xz+t*ray.xz;
   if(sgLane.w<1.5){
      p=mat2(${f(pools[0].c)},${f(pools[0].s)},-${f(pools[0].s)},${f(pools[0].c)})*p;
      if(abs(p.x)>4.01||abs(p.y)>9.916)return color;
   }else{
      p=mat2(${f(infinity.c)},${f(infinity.s)},-${f(infinity.s)},${f(infinity.c)})*p;
      if(p.x<${f(infinity.start)}||p.x>${f(infinity.end)})return color;
      float v=p.y-poolEdge(p);
      if(v<0.||v>10.582)return color;
   }
   vec3 d=normalize(ray);
   // Travel through the plane once. The first estimate uses the depth
   // of the undistorted pixel, then validates the displaced ray against
   // the depth buffer to keep air-side geometry out of the lookup.
   float s=sgTime;
   vec2 a=p+sin(p.yx*vec2(1.82,2.63)+s*vec2(.397,-.837))*.18;
   vec2 gradient=cos(a*vec2(5.61,8.21)-s*vec2(3.15,3.85))*.029;
   gradient+=sin(a.yx*11.713+a*.67+s*6.74)*.018;
   vec3 transmitted=refract(d,normalize(vec3(gradient.x,1.,gradient.y)),.75018);
   vec3 offset=(transmitted/max(.2,-transmitted.y)-d/max(.064,-d.y))*depth;
   vec3 local=transpose(mat3(world))*offset;
   vec2 shift=(local.xy*focal/dims+(coord-.5)*local.z)/max(.69,z-local.z);
   vec2 delta=clamp(shift,vec2(-.013,-.024),vec2(.013,.024));
   vec2 shimmer=gradient*min(.56,depth*.773)*min(1.,4.81/t);
   vec2 st=coord+delta*.617+shimmer*.227;
   float test=zAt(st);
   float dz=eye.y+(mat3(world)*beam(st)).y*test;
   float mask=smoothstep(.003,.085,depth)*(1.-smoothstep(-.08,.0,dz))*smoothstep(-1.571,-1.354,dz);
   mask*=1.-smoothstep(.09,.451,abs(dz+depth));
   mask*=smoothstep(.017,.236,-d.y);
   vec3 c=textureLod(beauty,st,0.).rgb;
   color=mix(color,c,.784*mask);
   return color*exp(-depth*vec3(.241,.047,.013))+.007*depth*vec3(.047,1.,1.86);
 }
`
