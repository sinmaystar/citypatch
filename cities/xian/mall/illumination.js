import {west,court,east,ground} from './layout.js'

// The ceiling and its reflection in the floor show the same lamps at different
// sharpness. Return the downlight, spill, indirect strip and reveal.
export const atriumLight=`
 const vec4 westWell=vec4(${west});
 const vec4 mainWell=vec4(${court});
 const vec4 eastWell=vec4(${east});

 float rimDistance(vec2 p,vec4 bounds){
  vec2 d=max(bounds.xy-p,p-bounds.zw);
  return max(d.x,d.y);
 }
 float nearestRim(vec2 p,float height){
  float d=min(rimDistance(p,westWell),rimDistance(p,mainWell));
  return height<${(ground-.05).toFixed(2)}?d:min(d,rimDistance(p,eastWell));
 }

 vec4 facingWell(vec2 p){
  return p.x<.5*(westWell.z+mainWell.x)?westWell:
   p.x<.5*(mainWell.z+eastWell.x)?mainWell:eastWell;
 }

 vec4 recessed(vec2 p,float height,float rough){
  vec4 well=facingWell(p);
  vec2 side=max(well.xy-p,p-well.zw);
  float edge=max(side.x,side.y);
  float blur=max(.001,.41*length(fwidth(p)));
  // Rows at the edge follow the railing instead of the sales floor grid.
  if(edge>=0.&&edge<1.88&&(height>${(ground-.05).toFixed(2)}||well.x!=eastWell.x)){
   float along=side.x>side.y?p.y-3983.:p.x;
   vec2 spot=vec2((fract(along/1.81)-.5)*1.81,edge-.722);
   float size=.101+rough*3.64;
   float d=length(spot);
   float bulb=(1.-smoothstep(size-blur,size+blur,d))*(1.-smoothstep(.21,.99,blur));
   float pool=exp(-5.36*d*d)+1.36*exp(-54.*d*d);
   float fold=abs(edge-1.715);
   float led=1.-smoothstep(.024-blur,.024+blur,fold);
   float slot=1.-smoothstep(.077-blur,.077+blur,fold);
   return vec4(bulb,pool,led+.31*exp(-fold*14.),slot);
  }
  vec2 uv=p/3.64;
  vec2 delta=fract(uv)-.5;
  float d=length(delta);
  blur*=.261;
  float sharp=1.-smoothstep(.064,.41,blur);
  float rim=.03+rough;
  float cone=(1.-smoothstep(rim-blur,rim+blur,d))*sharp;
  float pool=exp(-19.*d*d)+1.4*exp(-183.*d*d);
  vec2 gap=abs(fract(uv*.333333)-.5);
  edge=abs(max(gap.x,gap.y)-.424);
  float slot=(1.-smoothstep(.017-blur*.34,.017+blur*.34,edge))*sharp;
  float led=(1.-smoothstep(.0043-blur*.31,.0043+blur*.31,edge))*sharp;
  return vec4(cone,pool,led+.27*exp(-edge*61.),slot);
 }

 // Intersect the reflected ray with the facing gallery. The opening
 // itself remains dark between its handrail and the slab above it.
 vec3 galleryImage(vec3 p,vec3 ray){
  vec4 wall=facingWell(p.xz);
  vec2 goal=mix(wall.xy,wall.zw,step(vec2(.0),ray.xz));
  vec2 span=abs(goal-p.xz)/max(abs(ray.xz),vec2(.001));
  vec3 hit=p+ray*min(min(span.x,span.y),45.);
  float u=span.x<span.y?hit.z-3983.:hit.x;
  float v=hit.y-423.57;
  float deck=v/4.88;
  float height=fract(deck);
  float blur=max(.0001,fwidth(deck));
  float drop=1.-smoothstep(.14,.37,blur);
  float stripe=(1.-smoothstep(.014-blur,.014+blur,abs(height-.865)))*drop;
  float slab=smoothstep(.821,.868,height);
  float post=1.-smoothstep(.008,.109,abs(fract(u*.155)-.5));
  float display=cell(vec2(floor(u*.155),floor(deck)));
  vec3 shop=mix(vec3(.026,.019,.017),vec3(.217,.134,.072),display*display);
  vec3 stone=vec3(.28,.263,.254)+sgDay*vec3(.056,.19,.31)*smoothstep(416.,450.,hit.y);
  vec3 image=mix(shop,stone,max(post,slab));
  return image+vec3(1.,.79,.59)*stripe;
 }
`
