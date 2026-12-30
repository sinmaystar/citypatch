import * as T from 'three'
import {hash} from '../../../src/models/structures/kit.js'

export function besideCuihua(coords){
  const n=coords.length
  if(coords[0]<6482&&coords[n-3]>6080&&coords[2]<31340&&coords[n-1]>30640)return 1
  return coords[0]<5540&&coords[n-3]>5200&&coords[2]<30090&&coords[n-1]>29800?2:0
}

// A local elevation texture catches the opposite slope when the screen
// ray leaves the frame. Square-root encoding keeps near-bank precision
// without a floating-point sampler. Each lake has its own height datum.
const size=256,extent=2048
function relief(data,origin){
  const bytes=new Uint8Array(size*size*2)
  for(let j=0,i=0;j<size;j++)for(let k=0;k<size;k++){
    const x=origin.x+((k+.5)/size-.5)*extent,z=origin.z+((j+.5)/size-.5)*extent
    const d=data.shore.signed(x,z),bed=data.land(x,z)-origin.y
    const trees=d>1.4?Math.min(1,d*.17)*(.36+.64*hash(x,z)):0
    const height=Math.min(640,Math.max(0,bed+trees*16))
    bytes[i++]=Math.round(Math.sqrt(height/640)*255)
    bytes[i++]=Math.round(trees*255)
  }
  const map=new T.DataTexture(bytes,size,size,T.RGFormat)
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}

const code=`
  uniform vec3 cuiOrigin;
  uniform sampler2D cuiRidges;
  vec3 lakeReflection(vec3 color,vec3 wp,vec3 eye,vec2 motion){
    if(abs(wp.y-cuiOrigin.y)>.16||eye.y>.69||eye.y<=0.)return color;
    vec2 xz=wp.xz-cuiOrigin.xz;
    vec2 capillary=texture2D(xaCurrent,xz*vec2(.62,1.35)+vec2(.072,.17)*sgTime).rg-.5;
    vec2 wave=motion*.84+capillary*.92;
    vec2 side=normalize(-eye.xz+wave*.196);
    float slope=max(.0,eye.y/length(eye.xz)+wave.y*1.26);
    float cover=.0;
    float hue=.0;
    float travel=5.;
    float distanceToBank=0.;
    for(int i=0;i<13;i++){
      vec2 uv=(xz+side*travel)*(1./${extent}.)+.5;
      if(max(abs(uv.x-.5),abs(uv.y-.5))>.499)break;
      vec2 readout=texture2D(cuiRidges,uv).rg;
      float top=640.*readout.x*readout.x;
      float width=2.+.032*travel;
      float amount=(1.-cover)*smoothstep(.1,width,top-slope*travel);
      cover+=amount;
      hue+=amount*readout.y;
      distanceToBank+=amount*travel;
      if(cover>.985)break;
      travel*=1.568;
    }
    float ripple=clamp(.4+wave.y*1.52+motion.x*.72,.0,1.);
    float season=clamp(xaSeason.x+.41*xaSeason.y,.0,1.);
    vec3 forest=mix(vec3(.047,.074,.064),vec3(.084,.069,.054),season);
    vec3 bank=mix(forest,vec3(.067,.074,.074),.55*(1.-hue));
    bank*=(.041+.89*sgDay)*(.77+.38*ripple);
    bank=mix(bank,sgAir*.38,.35*smoothstep(78.,862.,distanceToBank));
    vec3 reflected=mix(sgAir*(.41+.29*ripple),bank,cover);
    // Near the viewer, small changes of slope alternate the reflected
    // sky with the lake bed. Fade before the ripples become subpixel.
    float resolve=1.-smoothstep(.11,.54,length(fwidth(xz)));
    float glint=smoothstep(-.023,.095,wave.y+wave.x*.61);
    float sheen=smoothstep(.042,.366,eye.y)*resolve;
    reflected=mix(reflected,sgAir*(.45+.68*glint),glint*.85*resolve);
    color+=sgAir*(.038+.92*glint)*sheen;
    float power=pow(1.-eye.y,3.4)*(.56+.11*sgOvercast);
    vec3 tint=mix(vec3(.89,.98,1.01),vec3(1.08,1.05,1.018),ripple);
    return mix(color*tint,reflected,power)+sgAir*(.029+.39*glint)*sheen*sgOvercast;
  }
`

export function cuihuaReflection(area,id){
  const x=id===1?6284:5392,z=id===1?30976:29920
  const origin=new T.Vector3(x,area.data.shore.level(x,z),z)
  return {uniforms:{cuiOrigin:{value:origin},cuiRidges:{value:relief(area.data,origin)}},code}
}
