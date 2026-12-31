import {faceDirection} from '../render/face.js'
import {ceiling} from './ceiling.js'

export const fields=`
 ${faceDirection}
 uniform sampler2D joyRock,joySky;
 uniform highp sampler2DArray joyType,joyPosters;

 float cell(vec2 p){
  vec3 q=fract(p.xyx*vec3(.15276,.17815,.10735));
  q+=dot(q,q.yzx+33.112);
  return fract((q.x+q.y)*q.z);
 }
 float joint(float u,float w){
  float area=max(.00001,fwidth(u));
  float d=.5-abs(fract(u)-.5);
  float ink=max(0.,min(w,d+area*.5)-max(-w,d-area*.5))/area;
  return ink*(1.-smoothstep(.28,.75,area));
 }
 float grout(vec2 p,float w){
  return max(joint(p.x,w),joint(p.y,w));
 }
 vec3 horizonColor(vec3 r){
  vec2 coord=vec2(atan(r.x,-r.z)*.159155+1.033,max(0.,r.y)*.68);
  vec3 sun=sgSunTint*sgDirect*pow(max(0.,dot(sgSolar,r)),416.)*7.6;
  vec3 sky=mix(sgAir,sgZenith,smoothstep(.02,.74,r.y));
  sky=mix(sky,textureLod(joySky,coord,2.1).rgb,.72*sgDay*(1.-sgOvercast));
  float tree=cell(floor(vec2(99.,31.)*(coord+vec2(.264,r.y))));
  float envelope=.077+.091*cell(vec2(floor(coord.x*24.),.5))+.067*tree;
  float street=smoothstep(.027,.068,-r.y);
  float pane=cell(floor(vec2(coord.x*367.,r.y*41.)));
  vec3 wall=mix(vec3(.057,.079,.049),vec3(.278,.26,.239),street);
  wall*=.47+tree*.41;
  return mix(wall*sgDay+sgNight*vec3(.294,.186,.086)*step(.81,pane),
   sky+sun,smoothstep(envelope-.04,envelope+.01,r.y));
 }

 vec3 downlight(vec2 pos,float blur){
  vec2 delta=fract((pos-vec2(1324.,4776.125))/3.12)-.5;
  float d=length(delta)*3.12;
  float q=length(fwidth(pos));
  float spill=exp(-2.2*d*d);
  float glow=exp(-34.*d*d);
  float b=max(.007,q*.49+.09*blur);
  float lamp=(1.-smoothstep(.081-b,.081+b,d))*(1.-smoothstep(.101,.77,b));
  return vec3(spill,glow,lamp);
 }
 float dayWell(vec2 p){
  vec2 a=abs(p-vec2(1279.5,4753.875))-vec2(11.,11.);
  vec2 b=abs(p-vec2(1324.5,4776.125))-vec2(64.,5.);
  vec2 c=abs(p-vec2(1371.5,4687.625))-vec2(7.5,2.875);
  float near=min(min(length(max(a,0.)),length(max(b,0.))),length(max(c,0.)));
  return 1.-smoothstep(.0,9.12,near);
 }
 ${ceiling}
`
