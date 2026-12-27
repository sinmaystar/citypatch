import {skyCurve,atmosphereFields} from './weather.js'
export const clouds=`
 ${atmosphereFields}
 ${skyCurve}
 uniform sampler2D airMass;
 float mass(vec2 at){
    return texture2D(airMass,at).r*.596+texture2D(airMass,at*1.84-.127).r*.265+
           texture2D(airMass,at*6.14+.325).r*.102+texture2D(airMass,at*18.31-.59).r*.037;
 }
 // The nearby rain shelf drifts underneath the cumulus at a lower altitude.
 // Project to a curved shell, including flight above the rain's lower deck.
 vec3 ceiling(vec3 sky,vec3 ray){
   float thick=sgOvercast*sgOvercast;
   if(thick<.026)return sky;
   float slope=sqrt(ray.y*ray.y+.036);
   float altitude=max(255.,1175.-cameraPosition.y);
   vec2 point=cameraPosition.xz+altitude*ray.xz/slope;
   vec2 wind=vec2(-5.636,2.86)*sgTime;
   vec2 uv=(point+wind)*.00026415;
   float low=mass(uv);
   float high=mass(uv*1.55+ray.xz*.025+wind*.00016);
   float rag=mass(uv*3.1-.93+vec2(.0022,-.0038)*sgTime);
   float top=low*.563+high*.315+rag*.122;
   vec3 storm=mix(vec3(.137,.185,.224),vec3(.476,.521,.538),smoothstep(.333,.687,top));
   storm*=1.-sgRain*.584;
   storm*=.866+.387*max(.0,dot(ray,sgSolar));
   storm=mix(sgAir,storm,.31+.69*smoothstep(.04,.52,ray.y));
   vec3 coal=sgAir*(.62+.231*high);
   coal=mix(coal,vec3(.013,.013,.019)*(.421+.86*top),smoothstep(.023,.73,ray.y));
   storm=mix(coal,storm,sgDay);
   float depth=1.-smoothstep(.516,.819,top);
   return mix(sky,storm,thick*smoothstep(-.02,.161,ray.y)*(.66+.34*depth));
 }
 vec3 moonGlow(vec3 sky,vec3 d,float opacity){
   if(sgNight<.01||d.y<.003)return sky;
   vec3 moon=normalize(-sgSolar+vec3(.24,.03,-.23));
   float arc=length(moon-d);
   float clarity=(1.-opacity*.76)*sgNight*(1.-sgOvercast)*smoothstep(.0,.16,d.y);
   float glow=pow(max(0.,dot(d,moon)),62.)*.022+pow(max(0.,dot(d,moon)),980.)*.068;
   vec2 edge=vec2(dot(d-moon,normalize(cross(moon,vec3(0.,1.,0.)))),d.y-moon.y);
   float silver=1.-smoothstep(.0041,.0054,arc);
   float shade=smoothstep(.0037,.0046,length(edge+vec2(-.0048,.001)));
   return sky+clarity*vec3(.87,.94,1.)*(glow+silver*(.166+shade*3.23));
 }
`
