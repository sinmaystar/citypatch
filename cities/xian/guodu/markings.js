import {radius,straight} from './athletics.js'

// Evaluate paint and rubber on the same surface, including both bends.
export const markings=/* glsl */`
  vec2 a=abs(bay);
  float aa=clamp(.37*length(fwidth(bay)),.0001,.25);
  float mark;
  if(k==25.){
    float rect=abs(max(a.x-4.5,a.y-9.));
    float lines=min(a.y,abs(a.y-3.));
    mark=min(rect,max(lines,a.x-4.5));
    float border=max(a.x-9.,a.y-14.);
    base=mix(base,vec3(.42,.164,.143),smoothstep(-aa,aa,border));
  }else if(k==27.){
    float arc=length(vec2(a.x,max(0.,a.y-${(straight/2).toFixed(3)})));
    float lane=arc-${radius};
    float line=abs(lane-clamp(floor(lane/1.22+.5),0.,4.)*1.22);
    float finishLine=abs(bay.y+${(straight/2).toFixed(3)});
    mark=min(line,max(max(finishLine,max(-lane,lane-4.88)),-bay.x));
    float apron=smoothstep(-aa,aa,lane);
    base=mix(vec3(.111,.263,.173),base,apron);
    base*=1.-.14*smoothstep(4.88-aa,4.88+aa,lane);
  }else{
    float rect=abs(max(a.x-5.485,a.y-11.885));
    float singles=max(abs(a.x-4.115),a.y-11.885);
    float service=max(abs(a.y-6.4),a.x-4.115);
    float centre=max(a.x,min(a.y-6.4,abs(a.y-11.81)-.075));
    mark=min(min(rect,singles),min(service,centre));
    float border=max(a.x-5.485,a.y-11.885);
    base=mix(base,vec3(.076,.246,.165),smoothstep(-aa,aa,border));
  }
  float ink=(1.-smoothstep(.025-aa,.025+aa,mark))*min(1.,.031/aa);
  base=mix(base*(1.+speck.r*.41+coarse.g*.29),vec3(.913,.91,.861),ink);
`
