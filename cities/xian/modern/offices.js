import {CABIN,PRISM} from './finishes.js'

// Offices close in groups along a storey. Resolve a luminous strip by
// the fraction of a pixel covered by the ceiling at the back of the bay.
export const offices=`
    float blind=step(.78,roll)*smoothstep(.39,.63,pane.y);
    float top=pane.y-.835-.111*dot(ray,axis);
    float radius=max(.027,texel.y*.52);
    float ceiling=clamp((radius+.046-abs(top))/(radius*2.),0.,min(1.,.046/radius));
    float work=smoothstep(5.6,8.,sgHour)*(1.-smoothstep(17.85,23.92,sgHour));
    float occ=mix(row,suite,.433);
    float threshold=.928-.358*work;
    float pattern=smoothstep(threshold-.042,threshold+.029,occ+.065*(roll-.5));
    vec3 lamp=mix(vec3(1.,.706,.411),vec3(.772,.924,1.),smoothstep(.044,.262,stagger(office+53.7)));
    float clearBay=(1.-spandrel)*(.22+.78*smoothstep(.026,.174,roll));
    float interior=clearBay*(.055+.131*roll+ceiling*5.16-blind*.037);
    float mean=.009+.303*work;
    if(hotel||hall){
      lamp=vec3(1.,.601,.251);
      pattern=hotel?step(.762,roll):.7+.25*roll;
      float silhouette=step(.71,stagger(vec2(floor(uv.x*1.3),18.)))*step(pane.y,.51);
      interior=(1.-spandrel)*(.103+.237*roll+.96*ceiling-blind*.063);
      if(hall)interior*=.38+.55*ceiling+.14*sin(2.4*p.x)-.19*silhouette;
      mean=hotel?.238:.74;
    }
    float coverage=mix(pattern,mean,smoothstep(.28,.87,texel.y));
    vec3 lights=lamp*mix(coverage*.164,pattern*interior,focus);
    if(code==${PRISM})lights=vec3(0.);
    if(code==${CABIN})lights=vec3(.86,1.1,1.39);
    if(hotel)lights+=frameColor*bars*vec3(.126,.177,.489)+pattern*lamp*.181*(1.-bars);
`
