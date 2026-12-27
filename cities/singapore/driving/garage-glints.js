// Parallax-corrected reflection volume for the Cecil parking deck.
// The 12 suspended luminaires, yellow band, bay paint, columns and side
// walls share the dimensions of cities/singapore/art/sg-heritage/capital.py.
export const garageGlints=`
 float rectangleLobe(vec2 p,vec2 span,float filterSize){
   vec2 e=abs(p)-span;
   float d=max(e.x,e.y);
   float energy=min(1.,(min(span.x,span.y)+.018)/filterSize);
   return energy*(1.-smoothstep(-filterSize,filterSize,d));
 }
 vec3 deckReflection(vec3 env,vec3 p,vec3 ray,float roughness,out float indoor){
   indoor=0.;
   vec2 delta=p.xz+vec2(3862.,333.);
   if(dot(delta,delta)>3540.||p.y>6.76)return env;
   mat2 frame=mat2(.529316,.848425,-.848425,.529316);
   vec3 at=vec3(frame*delta,p.y);
   float gate=min(at.x+4.86,17.254-at.x);
   indoor=smoothstep(-.25,.29,min(gate,54.541-at.y))*smoothstep(21.661,30.921,at.y);
   if(indoor<.001)return env;
   vec3 v=vec3(frame*ray.xz,ray.y);
   vec3 exitFace=mix(vec3(-4.779,30.427,2.148),vec3(17.042,54.104,6.548),step(vec3(.0),v));
   vec3 hits=(exitFace-at)/(sign(v+.000001)*max(abs(v),vec3(.000027)));
   float dist=min(hits.x,min(hits.y,hits.z));
   vec3 q=at+v*dist;
   float haze=.017+min(.42,dist*(.004+roughness*.17));
   float wall=1.-step(dist+.001,hits.z);
   float opening=max(2.261-abs(q.x+1.324),3.748-abs(q.x-12.05));
   float portal=(1.-smoothstep(30.723,31.54,q.y))*smoothstep(-.2,.36,opening);
   vec3 white=vec3(.244,.264,.267);
   vec3 paint=mix(vec3(.042,.101,.152),white,smoothstep(3.741-haze,4.173+haze,q.z));
   paint=mix(paint,vec3(.418,.264,.078),1.-smoothstep(.023,.079+haze,abs(q.z-4.106)));
   float seam=abs(mod(q.y-33.355+3.201,6.405)-3.201);
   paint*=.76+.24*smoothstep(.116,.31+haze,seam);
   float floorLine=abs(mod(q.x-4.137+1.431,2.862)-1.431);
   float bay=smoothstep(47.463,49.219,q.y)*(1.-smoothstep(.024,.067+haze,floorLine));
   vec3 floorInk=mix(vec3(.064,.071,.075),vec3(.242,.258,.263),bay);
   vec3 ceiling=vec3(.102,.119,.133)*(.63+.37*smoothstep(.139,.331+haze,seam));
   vec3 room=mix(paint,v.z<0.?floorInk:ceiling,wall);
   room=mix(room,vec3(.137,.149,.153)+env*.761,portal);
   if(v.z>.021){
     float t=(6.119-at.z)/v.z;
     vec2 xy=at.xy+v.xy*t;
     float b=xy.y<35.281?32.152:xy.y<41.625?38.41:xy.y<47.725?44.84:50.61;
     float u=xy.x<2.075?-1.311:xy.x<9.138?5.461:12.816;
     vec2 offset=xy-vec2(u,b);
     float a=clamp(.056+t*(.0064+roughness*.254),.068,.743);
     float panel=rectangleLobe(offset,vec2(1.777,.143),a);
     float veil=rectangleLobe(offset,vec2(1.941,.443),a+.643);
     float bright=panel*2.731+veil*.581;
     room+=vec3(.875,.991,1.)*bright*step(.0,t)*step(t,dist+.18);
   }
   return mix(env,room,indoor);
 }
`
