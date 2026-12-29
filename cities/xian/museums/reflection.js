import {marker} from './basin.js'

// Local X,Z in metres. Intersect the reflected sightline with the portico,
// inscription and low stone, in that order, without a second scene pass.
export const reflection=`
  vec3 poolLight(vec2 p,vec3 eyeRay,float grazing,vec3 floorLight,float titleLayer){
    vec2 wave=texture2D(grain,p*vec2(.58,1.317)+museumTime*vec2(.057,.121)).rg-.5;
    vec2 swell=texture2D(grain,p*.47-museumTime*vec2(.013,.061)).rg-.5;
    float flutter=sin(p.y*31.+p.x*2.8+27.*swell.x+museumTime*.86);
    vec2 shift=(wave*(1.+sgWet*.56)+.673*swell)*vec2(.19,.28);
    shift.y+=.0031*flutter;
    vec3 ray=reflect(eyeRay,normalize(vec3(shift.x,1.,shift.y)));
    vec3 image=skyRadiance(ray)*vec3(.318,.322,.239);
    vec3 ambient=mix(vec3(.82,.54,.321),sgAir*.625+.17*sgSunTint,sgDay);
    if(ray.z<-.011){
      vec2 gate=vec2(p.x,0.)+ray.xy*((-31.93-p.y)/ray.z);
      if(gate.y<9.1&&abs(gate.x)<15.7){
        float post=1.-smoothstep(.21,.43,abs(mod(gate.x,4.57)-2.285));
        float lintel=step(.71,gate.y)*step(gate.y,1.1)+step(7.71,gate.y);
        image=mix(vec3(.027,.036,.033),ambient*.51,max(lintel,post));
      }else if(gate.y<15.4-.274*abs(gate.x)&&abs(gate.x)<15.7){
        image=vec3(.052,.05,.045);
      }
      vec2 marker=vec2(p.x,0.)+ray.xy*((-6.765-p.y)/ray.z);
      if(marker.y<1.&&abs(marker.x)<7.25&&p.y> -5.)image=ambient*.227;
      if(marker.y>.9&&marker.y<2.23&&abs(marker.x)<${marker.w/2}&&p.y> -6.76){
        vec2 uv=vec2(.5+marker.x/${marker.label},1.-(marker.y-1.271)/${marker.h});
        float ink=texture(inscriptions,vec3(clamp(uv,0.,1.),titleLayer)).r;
        image=mix(ambient*.277,vec3(1.04,.636,.164)*ambient,ink);
      }
    }
    vec3 span=vec3(2.78,.584,.682);
    vec3 q=vec3(p.x-.153,-.143,p.y+3.62)/span;
    vec3 d=ray/span;
    float a=dot(d,d),b=dot(d,q);
    float disc=b*b-a*(dot(q,q)-1.);
    if(disc>0.&&b<0.){
      vec3 hit=q-d*((b+sqrt(disc))/a);
      vec3 n=normalize(hit/span);
      vec3 stone=vec3(.537,.381,.234)*ambient;
      float bed=1.-smoothstep(.0,.31,hit.y+.24);
      image=stone*(.72-.376*bed+wave.x+.04*flutter+.49*sgDirect*max(0.,dot(n,sgSolar)));
    }
    float shore=min(8.56-abs(p.x),9.9-abs(p.y));
    float gap=min(shore,length(q.xz)-1.);
    float light=mix(.364,1.,smoothstep(-.046,.384,gap));
    float blur=clamp(.14+.443*grazing+.119*wave.y,.11,.68);
    return light*mix(floorLight,image,blur)+.018*sgDay*vec3(.77,.68,.39)*max(0.,wave.x*3.);
  }
`
