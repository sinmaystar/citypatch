import {slopes} from '../../../src/models/materials/wind.js'
import * as T from 'three'
// A camera-centred mesh at 25 cm pitch near the player. Beyond the first
// 12 m the step grows smoothly to cover the full distance to the horizon.
// The snapped origin keeps all nearby vertices on fixed world coordinates.
export function oceanGrid(software=false){
 const n=software?80:272,m=new T.PlaneGeometry(272,272,n,n),a=m.attributes.position
 const spread=v=>{
   const j=Math.abs(v)
   return Math.sign(v)*(j<48?j*.25:12+2.39*Math.expm1((j-48)*.105))
 }
 for(let i=0;i<a.count;i++)a.setXY(i,spread(a.getX(i)),spread(a.getY(i)))
 m.computeBoundingSphere()
 return m
}
export {windSpectrum} from '../../../src/models/materials/wind.js'

const bands=[
 [-.847,.532,.115,.344,1.696,1.267],
 [-.942,-.336,.064,.582,2.38,.67],
 [.167,.986,.053,.935,2.975,-1.21],
 [-.773,.635,.024,1.714,3.861,2.94],
 [-.996,.093,.0154,2.32,4.235,1.56]
]
// Sample an undisturbed crest to support hulls and floating objects.
export function wave(x,z,t){
 let y=0
 for(let i=0;i<bands.length;i++){
  const [u,v,h,k,s,f]=bands[i],a=Math.sin((x*u+z*v)*k-s*t+f)
  y+=h*(a+.18*(a*a-.5))
 }
 return y*(.24+.602*T.MathUtils.smoothstep(z,280,1390))
}
export const swellVertex=`
   uniform float time,isCity;
   varying vec3 seaSlope;
   void swell(inout vec3 wave,vec2 p,vec2 d,float h,float k,float speed,float phase){
    float f=dot(p,d)*k-speed*time+phase;
    float c=cos(f),s=sin(f);
    wave.xy+=d*(h*k*c*(1.+s*.36));
    wave.z+=h*(s+.18*(s*s-.5));
   }
   vec3 seaState(vec2 p){
    float sea=smoothstep(280.,1390.,p.y);
    vec3 w=vec3(0.);
    swell(w,p,vec2(-.847,.532),.115,.344,1.696,1.267);
    swell(w,p,vec2(-.942,-.336),.064,.582,2.38,.67);
    swell(w,p,vec2(.167,.986),.053,.935,2.975,-1.21);
    swell(w,p,vec2(-.773,.635),.024,1.714,3.861,2.94);
    swell(w,p,vec2(-.996,.093),.0154,2.32,4.235,1.56);
    w*=mix(.24,.842,sea);
    float range=length(p-cameraPosition.xz);
    w.xy*=1.-smoothstep(35.,133.,range);
    w.z*=1.-smoothstep(27.,96.,range);
    return w*isCity;
   }
`
export const lightField=`
   uniform sampler2D windField,daylight;
   varying vec3 seaSlope;
   vec3 seaSky(vec3 v){
     float a=atan(v.x,-v.z)*.159154943+.95216;
     float h=asin(max(.0,min(1.,v.y)))*.63661977;
     vec2 uv=vec2(a,h-.0293*sin(h*3.14159));
     vec3 c=textureLod(daylight,uv,3.75).rgb;
     return seasonalSky(v,c);
   }
`+slopes
