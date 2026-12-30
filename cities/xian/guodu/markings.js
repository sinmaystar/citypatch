import {upper,main} from './laps.js'

// Regulation 105 × 68 m pitch. Measure each box from the goal line.
// The penalty arcs stop where they enter the 16.5 m area.
const football=/* glsl */`
  float end=52.5-a.y;
  float rect=max(a.x-34.,-end);
  float boundary=min(abs(rect),max(a.y,a.x-34.));
  float centre=length(a);
  float small=abs(max(a.x-9.16,end-5.5));
  float large=abs(max(a.x-20.16,end-16.5));
  float spot=length(vec2(a.x,end-11.));
  float arcMark=max(abs(spot-9.15),16.5-end);
  float boxes=max(-end,min(small,large));
  float corner=max(abs(length(vec2(a.x-34.,end))-1.),rect);
  float circles=min(min(arcMark,abs(centre-9.15)),min(spot,centre)-.032);
  float paint=min(min(boundary,boxes),min(corner,circles));
  float stripe=2.*smoothstep(-aa,aa,cos(bay.y*.53856))-1.;
  float cut=1.-smoothstep(-aa,aa,rect);
  float blade=texture2D(aggregate,uvw*2.7).g-.5;
  vec3 grass=vec3(.083,.228,.074)*(.87+.136*cut+stripe*.078*cut+.53*blade);
  float chalk=(1.-smoothstep(.052-aa,.052+aa,paint))*min(1.,.069/aa);
  infield=mix(grass,vec3(.839,.866,.741),chalk);
`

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
  }else if(k==27.||k==31.){
    bool first=k==31.;
    float straight=first?${(main.straight/2).toFixed(4)}:${(upper.straight/2).toFixed(4)};
    float arc=length(vec2(a.x,max(0.,a.y-straight)));
    float lane=arc-(first?${main.radius}:${upper.radius});
    float count=first?${main.lanes}.:${upper.lanes}.;
    float line=abs(lane-clamp(floor(lane/1.22+.5),0.,count)*1.22);
    float finishLine=abs(bay.y+straight);
    mark=min(line,max(max(finishLine,max(-lane,lane-count*1.22)),-bay.x));
    vec3 infield=vec3(.111,.263,.173);
    if(first){
      ${football}
    }
    base=mix(infield,base,smoothstep(-aa,aa,lane));
    base*=1.-.14*smoothstep(count*1.22-aa,count*1.22+aa,lane);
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
