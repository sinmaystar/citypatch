import {atmosphereFields,skyCurve,weatherUniforms} from '../../render/weather.js'
import {glassPlanes,glassField} from '../../render/glass-field.js'
import {plate} from '../../../../src/models/materials/stone.js'

// A reflected skyline follows the eye through the same raster field used
// by the ground and roads. This is a coarse visibility test, not a second
// city render. It keeps office glass from reflecting the sky at street level.
export const blockVertex=`
 uniform vec3 sgLightDir;
 varying vec3 worldBlock;
 varying float facadeShade;
 uniform highp sampler2D sgHeights;
 vec2 lotUV(vec2 p){return (p+vec2(37892.,24580.))/vec2(61440.,40960.);}
 float shadeFromNeighbours(vec3 p,vec3 n){
   float ceiling=-6.;
   vec2 outwards=n.xz*5.;
   for(int i=1;i<=5;i++){
     float s=float(i*i)*4.6+3.5;
     vec2 v=lotUV(p.xz+outwards+s*sgLightDir.xz/max(.259,sgLightDir.y));
     float h=textureLod(sgHeights,v,max(0.,log2(s/33.))).r;
     ceiling=max(ceiling,h*102.+smoothstep(.92,1.,h)*48.-s*.82);
   }
   return ceiling;
 }
`
export const blockWorld=`
  vec4 blockPosition=vec4(position,1.);
  vec3 blockNormal=normal;
  #ifdef USE_BATCHING
    blockPosition=batchingMatrix*blockPosition;
    blockNormal=mat3(batchingMatrix)*normal;
  #endif
  #ifdef USE_INSTANCING
    blockPosition=instanceMatrix*blockPosition;
  #endif
  worldBlock=(modelMatrix*blockPosition).xyz;
  facadeShade=shadeFromNeighbours(worldBlock,normalize(mat3(modelMatrix)*blockNormal));
`
export const blockFragment=`
 ${atmosphereFields}
 ${skyCurve}
 varying vec3 worldBlock;
 varying float facadeShade;
 uniform sampler2D sgSky,sgGrain,sgHeights;
 float lot(vec2 p){
   vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
   q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 ${glassPlanes}
 float exposureAbove(vec3 p){
   float blocked=1.-smoothstep(facadeShade-3.,facadeShade+10.,p.y);
   return (1.-(.113+.133*sgDirect)*blocked)*(.823+.177*smoothstep(.0,18.,p.y));
 }
 float surfaceFleck(vec3 p,vec3 n){
   vec2 wall=vec2(dot(p.xz,vec2(.624,.721)),p.y);
   vec2 st=mix(wall,p.xz,abs(n.y));
   float tile=texture2D(sgGrain,st*.37).b;
   float wear=texture2D(sgGrain,st*vec2(.081,.021)).b;
   float damp=texture2D(sgGrain,st*vec2(.72,.048)).b;
   return clamp(1.+(tile-.502)*.53+(wear-.502)*.78+(damp-.502)*.49,.66,1.34);
 }
 vec3 reflectedGlazing(vec3 ray,vec3 pos,float d,float jitter){
   float az=atan(ray.x,-ray.z)*.159154943+.95216;
   float altitude=asin(clamp(ray.y,0.,1.))*.63661977;
   float skyH=max(.12,ray.y);
   az+=.000083*sgTime*smoothstep(.0,.16,ray.y)*(.531+.469*skyH);
   az+=dot(cameraPosition.xz,vec2(-ray.z,-ray.x))*.000017*skyH;
   vec2 uv=vec2(az,altitude-.0293*sin(altitude*3.14159));
   vec3 blue=textureLod(sgSky,uv,min(5.,2.35+.0017*d)).rgb;
   vec3 col=seasonalSky(ray,blue*vec3(.918,.954,1.012));
   float nearWall=0.;
   float range=166.;
   vec2 corner=vec2(0.);
   // Rays above the skyline and very distant windows need only the sky.
   if(ray.y<.78&&pos.y<260.&&d<1380.){
     for(int i=1;i<=6;i++){
       float t=13.+5.35*float(i*i);
       vec2 projected=pos.xz+ray.xz*t;
       vec2 coord=(projected+vec2(37892.,24580.))/vec2(61440.,40960.);
       float h=textureLod(sgHeights,coord,max(.0,log2(t/60.))).r;
       float y=pos.y+t*ray.y;
       float c=smoothstep(y-4.,y+2.,h*102.+smoothstep(.934,1.,h)*68.);
       if(c>nearWall+.035){
         corner=projected;range=t;nearWall=c;
       }
     }
   }
   float line=lot(floor(corner*.029));
   float panes=.5+.5*cos(.86*dot(corner,vec2(.47,.55))+.63*line);
   float floors=smoothstep(-.5,.97,sin((pos.y+range*ray.y)*1.95));
   vec3 walls=mix(vec3(.071,.083,.091),vec3(.237,.265,.273),line);
   walls*=.69+.32*panes+.22*floors;
   vec3 under=mix(vec3(.058,.068,.071),vec3(.194,.214,.228),smoothstep(-.8,.02,ray.y));
   float lights=lot(floor(vec2(dot(corner,vec2(.22,.18)),(pos.y+range*ray.y)*.31)));
   walls=mix(walls,walls*.116+vec3(.24,.134,.069)*smoothstep(.715,.99,lights),sgNight);
   under*=.119+.881*sgDay;
   col=mix(under,col,smoothstep(-.02,.02,ray.y));
   col=mix(col,walls,nearWall*(1.-smoothstep(960.,1380.,d))*(1.-smoothstep(195.,260.,pos.y)));
   return neighbouringElevation(pos,ray,d,col)*(.969+.069*jitter);
 }
`
export function blockUniforms(s,sg){
 if(typeof document==='undefined')return
 Object.assign(s.uniforms,weatherUniforms(sg),glassField(sg).uniforms)
 s.uniforms.sgSky={value:plate('sky')}
 s.uniforms.sgGrain={value:plate('sand')}
 s.uniforms.sgHeights={value:sg?.roadOcclusion||null}
}
