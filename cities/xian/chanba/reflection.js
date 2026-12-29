import {riverGlimmer} from './river-light.js'
import {spectrum} from './spectrum.js'
import {tower} from './grade.js'
import {plinth,storey} from './tower.js'

export function besideChanba(coords){
  const n=coords.length
  if(coords[0]<6600&&coords[n-3]>5210&&coords[2]< -11480&&coords[n-1]> -14410)return 2
  return coords[0]<11040&&coords[n-3]>9550&&coords[2]< -6300&&coords[n-1]> -7550?1:0
}

// Project the reflected view onto the tower axis. The apparent width is
// the support of a square along the image plane, so the corner view is wider.
const pagoda=`
  ${spectrum}
  vec3 lakeReflection(vec3 color,vec3 wp,vec3 eye,vec2 motion){
    vec3 rel=wp-vec3(${tower.x},${tower.y},${tower.z});
    float h=max(.008,length(eye.xz));
    vec2 ray=eye.xz/h;
    float distance=dot(rel.xz,ray);
    if(distance<1.||distance>794.||eye.y<=0.)return color;
    float span=dot(rel.xz,vec2(ray.y,-ray.x));
    if(abs(span)>52.)return color;
    float y=rel.y+distance*eye.y/h;
    vec2 wave=motion*(9.+.064*distance);
    float u=span+wave.x*.87;
    y+=wave.y*1.67;
    vec2 axis=abs(mat2(${Math.cos(tower.angle)},${-Math.sin(tower.angle)},${Math.sin(tower.angle)},${Math.cos(tower.angle)})*ray);
    float x=abs(u)/(axis.x+axis.y);
    float level=clamp(floor((y-${plinth})/${storey}),0.,6.);
    float at=y-${plinth}-${storey}*level;
    float brim=level<.5?min(abs(at-5.37),abs(at-8.32)):abs(at-6.69);
    float eave=level<.5?23.4:22.57-1.167*level;
    float radius=mix(16.7-level,eave,1.-smoothstep(.1,4.6,brim));
    radius=mix(radius,29.,1.-smoothstep(3.,6.,y));
    radius=mix(radius,1.1,smoothstep(81.,89.,y));
    float mask=(1.-smoothstep(radius-.96,radius+1.33,x))*(1.-smoothstep(97.,100.,y));
    mask*=smoothstep(-1.,2.,y)*(1.-smoothstep(450.,794.,distance));
    float roof=smoothstep(5.86,7.22,at);
    float lip=1.-smoothstep(.14,1.27,brim);
    float band=1.-smoothstep(.23,1.06,min(brim,abs(at)));
    vec3 shell=mix(vec3(.073,.113,.127),vec3(.27,.31,.33),roof)*(.21+.79*sgDay);
    float columns=1.-smoothstep(.06,.21,abs(fract(x*.249)-.5));
    shell+=vec3(.124,.145,.149)*(.69*columns+lip)*sgDay;
    vec3 glow=towerLamp(y);
    shell+=glow*(.086+.81*band+.074*columns)*sgNight;
    shell+=vec3(.3,.24,.141)*sgNight*smoothstep(3.,4.,at)*(1.-roof)*(.4+.5*columns);
    float shimmer=.61+.17*wave.x*.18;
    color=mix(color,shell,mask*clamp(shimmer,.22,.75));
    return color+.112*glow*sgNight*exp(-.0038*x*x-abs(y-42.)*.032);
  }
`

export function chanbaReflection(park,bank){
  return {code:bank===2?riverGlimmer:pagoda}
}
