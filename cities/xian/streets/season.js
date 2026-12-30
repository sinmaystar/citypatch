import {circle} from '../geo/roundabout.js'

// Both the individual flowers and the continuous distant bed use the
// same channels. The warm band is identified by hue, not scene brightness.
export const planting=/* glsl */`
  uniform float xaMonth;
  vec3 inflorescence(vec3 pigment){
    if(pigment.r<.21)return pigment;
    float warm=step(.33*pigment.r,pigment.g);
    float border=step(.65,pigment.r)*(1.-warm);
    if(xaMonth>8.5&&xaMonth<10.5){
      vec3 lilac=mix(vec3(.143,.078,.157),vec3(.277,.136,.241),border);
      return mix(lilac,vec3(.799,.784,.663),warm);
    }
    if(xaMonth<2.5||xaMonth>11.5){
      vec3 leaves=vec3(.156,.229,.066);
      vec3 centre=mix(vec3(.455,.037,.118),vec3(.76,.651,.453),warm);
      return mix(centre,leaves,.45+.27*border);
    }
    if(xaMonth>2.5&&xaMonth<5.5){
      return mix(vec3(.719,.041,.137),vec3(.979,.487,.573),warm);
    }
    return pigment;
  }
  float bedLamps(vec3 p){
    vec2 delta=p.xz-vec2(${circle.x},${circle.z});
    float angle=atan(delta.y,delta.x);
    float d=length(delta);
    float pool=.5+.5*cos(48.*angle);
    float beam=pool*pool;
    float channel=exp(-.427*abs(d-42.71));
    float wash=exp(-.366*abs(d-22.54));
    return .423+(.495+beam*1.87)*channel+.621*wash;
  }
`
