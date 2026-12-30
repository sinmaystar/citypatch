import {districtScatter} from './uplight.js'

// Integrate the linear edges of the deck along each sightline. The same
// column crosses the nearby terrain and the relief beyond the depth buffer.
export const stratus=`
  uniform sampler2D airMass;
  ${districtScatter}
  float cloudColumn(float h){
    float r=clamp(h,0.,80.);
    return r*r/160.+max(0.,h-80.);
  }
  float cloudFraction(float a,float b){
    float h=b-a;
    if(abs(h)<.18)return clamp(b/80.,0.,1.)-clamp((b-284.)/80.,0.,1.);
    return (cloudColumn(b)-cloudColumn(a)-cloudColumn(b-284.)+cloudColumn(a-284.))/h;
  }
  vec3 nightMist(vec3 rgb,vec3 eye,vec3 p,float range){
    float mist=xaCeiling*smoothstep(.14,.93,sgNight);
    if(mist<.002||min(p.y,eye.y)>1100.||range<9.)return rgb;
    float h=p.y-eye.y;
    // A sample in the cloud, not a projection on the roofs far below it.
    float slope=abs(h)/range;
    float f=min(1.,(abs(eye.y-831.)+67.)/sqrt(h*h+.0049*range*range));
    vec2 point=mix(eye.xz,p.xz,f);
    vec2 w=(point+sgTime*vec2(-5.636,2.86))*.000376;
    float vapour=textureLod(airMass,w,.78).r*.66+textureLod(airMass,w*2.93-.11,.67).r*.34;
    float floorY=659.-86.*(vapour-.5);
    float deck=cloudFraction(eye.y-floorY,p.y-floorY);
    vec2 rise=belowCloud(point);
    float high=smoothstep(609.,939.,eye.y);
    float low=(1.-smoothstep(674.,1036.,(p.y+eye.y)*.5))*(1.-high);
    float air=1.-exp(-.00106*range*low*mist*(.42+.48*rise.x+.37*rise.y));
    vec3 veil=sgAir*vec3(.868,.969,1.004);
    rgb=mix(rgb,veil,air);
    if(deck<.00001)return rgb;

    float thickness=smoothstep(.303,.697,vapour);
    float extinction=mix(.041,.00051+.0041*thickness,high);
    float opacity=1.-exp(-extinction*range*deck*mist*mist);
    vec3 base=sgAir*vec3(1.88,1.89,1.41);
    float density=nightField(point,.19);
    vec3 top=vec3(.005,.006,.011)+vec3(.041,.032,.021)*density*
      (.51+rise.x*.754+rise.y*.624)*(1.522-1.01*thickness);
    float horizon=smoothstep(.023,.249,slope)*(1.-smoothstep(3000.,12800.,f*range));
    vec3 haze=mix(sgAir,mix(base,top,high),horizon);
    return mix(rgb,haze,opacity*.996);
  }
`
