import {underCover} from '../world/shelter.js'

// Surface film. Trace the reflected eye ray in the current opaque depth
// buffer. If the ray exits the camera, keep a rough low-energy sky lobe.
export const puddles=`
 ${underCover}
 uniform sampler2D grit;
 float cellKey(vec2 pos){
   vec3 q=fract(pos.xyx*vec3(.117,.103,.081));
   q+=dot(q,q.zyx+11.91);return fract((q.x+q.z)*q.y);
 }
 vec2 impact(vec2 x,float t){
   vec2 st=x*1.94;
   vec2 id=floor(st);
   float seed=cellKey(id);
   float age=fract(t*(1.01+.14*seed)+seed*10.73);
   vec2 q=fract(st)-.21-.58*vec2(cellKey(id+8.17),cellKey(id-36.284));
   float radius=length(q);
   float edge=radius-age*.37;
   float shape=sin(119.*edge)*exp(-21.*abs(edge));
   return shape*(1.-age)*q/max(.023,radius);
 }
 vec3 traceReflections(vec3 eye,vec3 reflected,vec3 background,float rough,float fadeRange){
   vec3 r=reflected*mat3(world);
   vec2 uv=vec2(.0);
   float found=.0;
   float d=.143;
   float last=.0;
   float distanceToViewer=length(eye);
   float stride=1.+.054*distanceToViewer;
   float first=0.;
   float offset=.022+distanceToViewer*.0029;
   for(int k=0;k<19;k++){
     float stepN=float(k)+.21;
     d=(.071+.064*stepN+.0413*stepN*stepN)*stride;
     vec3 q=eye+r*d;
     if(q.z>-.1)break;
     uv=.5-q.xy*focal/(q.z*dims);
     if(max(abs(uv.x-.5),abs(uv.y-.5))>.496)break;
     float delta=-q.z-zAt(uv);
     if(delta>offset){
       float gap=d-last;
       float lo=last,hi=d;
       for(int s=0;s<4;s++){
        float mid=.5*(lo+hi);
        vec3 p=eye+r*mid;
        vec2 sampleAt=.5-p.xy*focal/(p.z*dims);
        float dz=-p.z-zAt(sampleAt);
        if(dz>offset)hi=mid;
        else lo=mid;
       }
       vec3 point=eye+r*hi;
       uv=.5-point.xy*focal/(point.z*dims);
       float depthGap=-point.z-zAt(uv);
       float solid=1.-smoothstep(.146+.31*gap,.443+.86*gap,depthGap);
       float margin=max(abs(uv.x-.5),abs(uv.y-.5));
       found=solid*(1.-smoothstep(.379,.491,margin))*smoothstep(.109,.357,hi);
       if(found>.03){first=hi;break;}
     }
     last=d;
   }
   vec3 sampleColor=textureLod(beauty,clamp(uv,.002,.998),clamp(.74+rough*2.31+log2(1.+.109*first)*.72,.0,4.36)).rgb;
   if(fadeRange>0.)found*=1.-smoothstep(.54*fadeRange,fadeRange,first);
   return mix(background,min(sampleColor,vec3(2.81)),found);
 }
 vec3 reflectionProbe(vec3 eye,vec3 reflected,vec3 background,float rough){
   return traceReflections(eye,reflected,background,rough,0.);
 }
 // Interior polished stone has a stable, shallow reflected lobe even
 // in dry weather. Only admit the lobby floor and the low raised inlays.
 vec3 polishedStone(vec3 c,vec3 p,vec3 n,vec3 ray,float z){
   if(n.y<.84||abs(p.y-2.568)>.029||z<.276)return c;
   vec3 direction=normalize(ray);
   float fresnel=pow(max(0.,1.+direction.y),4.);
   vec3 glossy=reflect(direction,vec3(0.,1.,0.));
   vec3 hit=reflectionProbe(beam(coord)*z+vec3(0.,.012,0.)*mat3(world),glossy,c*.854,.448);
   return mix(c,hit,.204+.392*fresnel);
 }
 vec3 wetSurface(vec3 c,vec3 p,vec3 n,vec3 ray,float z){
   float layer=sgWet*(1.-smoothstep(31.,75.,z));
   if(layer<.012||p.y<.63||n.y<.61||z<.38)return c;
   vec2 ground=p.xz;
   float ceiling=rainCeiling(ground);
   float skyView=1.-smoothstep(.281,.76,ceiling-p.y);
   float open=.114+.886*skyView;
   float green=smoothstep(.004,.047,c.g-c.r*1.21);
   float reflectivity=1.-textureLod(beauty,coord,0.).a;
   float neutral=clamp(.017+1.059*reflectivity,.022,1.)*(1.-.78*green);
   float h=smoothstep(.69,.973,n.y)*layer*open*neutral;
   if(h<.014)return c;
   float lod=clamp(log2(1.+z*.191),0.,4.8);
   vec3 rock=textureLod(grit,ground*.313,lod).rgb-.5;
   vec3 silt=textureLod(grit,ground*.142+.764,lod*.88).rgb-.5;
   vec3 sheet=textureLod(grit,ground*.037,lod*.59).rgb-.5;
   float water=smoothstep(-.092,.131,sheet.z*.731+1.28*silt.z+.61*rock.z+.021);
   if(neutral<.141)return c*(1.-layer*(.121+.074*water)*open);
   float shine=mix(.281,.912,water)*h;
   vec2 slope=(.019*rock.xy+.027*silt.xy+.008*sheet.xy)*(1.-.74*water);
   if(sgRain>.004&&z<13.82){
     vec2 ripples=impact(ground,sgTime)+.721*impact(ground.yx*1.394+21.117,sgTime+.72).yx;
     slope+=ripples*.051*sgRain*water*skyView*(1.-smoothstep(6.,13.8,z));
   }
   vec3 dampNormal=normalize(vec3(slope.x,1.,slope.y)+n*(.047+.081*(1.-water)));
   vec3 outRay=reflect(normalize(ray),dampNormal);
   float fresnel=pow(1.-clamp(dot(-normalize(ray),dampNormal),0.,1.),4.);
   float weight=shine*(.275+.615*fresnel);
   vec3 wash=sgAir*(.234+.036*water)*skyView;
   vec3 hit=reflectionProbe(beam(coord)*z+normalize(n*mat3(world))*.012,outRay,wash,1.-water*.836);
   float glint=pow(max(.0,dot(outRay,sgSolar)),288.)*sgDirect;
   hit+=glint*sgSunTint*1.6*skyView;
   c*=1.-h*(.286+.21*water);
   return mix(c,hit,weight);
 }
`
