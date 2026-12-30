import * as T from 'three'
import {hash} from '../../../src/models/structures/kit.js'

export function besideCuihua(coords){
  const n=coords.length
  if(coords[0]<6482&&coords[n-3]>6080&&coords[2]<31403&&coords[n-1]>30640)return 1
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
  uniform vec4 cuiWillow[3];
  uniform vec2 cuiSpread;
  float willow(vec2 position,vec2 direction,float slope,vec2 chop){
    if(cuiOrigin.y<1000.||distance(position,cuiWillow[0].xy)>56.)return 0.;
    vec3 ray=vec3(direction,max(0.,slope+chop.y*.72));
    float shade=0.;
    for(int i=0;i<3;i++){
      vec4 tree=cuiWillow[i];
      vec3 delta=tree.xyz-vec3(position,0.);
      // The crown is wider than it is tall. Trace in its own units.
      float width=i==0?cuiSpread.x:i==1?cuiSpread.y:1.;
      vec3 scaled=vec3(ray.xy/width,ray.z);
      delta.xy/=width;
      float along=max(0.,dot(delta,scaled)/dot(scaled,scaled));
      float d=length(delta-scaled*along)/tree.w;
      shade=max(shade,1.-smoothstep(.72,1.34,d+chop.x*.61));
    }
    return shade;
  }
  vec3 rapids(vec3 base,vec2 p){
    // Both streams flow north. Follow the same bends as the boulders
    // on their banks, upstream of Tianchi and downstream of Bishan.
    bool upper=cuiOrigin.y>1000.;
    vec2 stream=(upper?vec2(6326.,31344.):vec2(5394.,29792.))-p;
    float bend=stream.y+22.;
    stream.x=-stream.x-(upper?.011*bend*bend:.078*stream.y);
    float run=upper?-stream.y:stream.y;
    float fall=smoothstep(-2.,4.,run)*(1.-smoothstep(44.,upper?58.:78.,run));
    fall*=1.-smoothstep(8.4,12.7,abs(stream.x));
    if(fall<.005)return base;
    vec2 drift=vec2(.0,2.31*sgTime);
    vec2 channels=texture2D(xaCurrent,stream*.061).gb-.5;
    vec2 froth=texture2D(xaCurrent,(stream-drift)*vec2(.27,.094)+.32*channels).rg-.5;
    vec2 spray=texture2D(xaCurrent,(stream-1.41*drift)*vec2(.63,.23)+froth*.42).br-.5;
    float bank=smoothstep(3.2,9.,abs(stream.x)+channels.x*3.7);
    float foam=smoothstep(-.073,.283,channels.y+froth.x+.85*spray.x+.38*spray.y+.184*bank);
    vec3 tint=mix(vec3(.015,.063,.072),vec3(.77,.87,.88),foam);
    vec3 moving=tint*(.023+.55*sgDay)+sgAir*(.097+.24*foam);
    return mix(base,moving,fall*.88);
  }
  vec3 lakeReflection(vec3 color,vec3 wp,vec3 eye,vec2 motion){
    if(cuiOrigin.y<1000.&&wp.z<29794.&&wp.z>29714.)return rapids(color,wp.xz);
    if(cuiOrigin.y>1000.&&wp.z>31342.&&wp.z<31402.)return rapids(color,wp.xz);
    if(abs(wp.y-cuiOrigin.y)>.16||eye.y>.69||eye.y<=0.)return color;
    vec2 xz=wp.xz-cuiOrigin.xz;
    vec2 capillary=texture2D(xaCurrent,xz*vec2(.15,.49)+vec2(.051,.123)*sgTime).rg-.5;
    vec2 wave=motion*.73+capillary*.82;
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
    float resolve=1.-smoothstep(.198,.846,length(fwidth(xz)));
    float glint=smoothstep(.006,.072,wave.y+wave.x*.32);
    float sheen=smoothstep(.079,.32,eye.y)*resolve;
    reflected=mix(reflected,sgAir*(.45+.68*glint),glint*.68*resolve);
    color+=sgAir*(.068+1.08*glint)*sheen;
    float power=pow(1.-eye.y,3.4)*(.56+.11*sgOvercast);
    vec3 tint=mix(vec3(.89,.98,1.01),vec3(1.08,1.05,1.018),ripple);
    vec3 lake=mix(color*tint,reflected,power)+sgAir*(.072+.42*glint)*sheen*sgOvercast;
    // At a grazing angle the unresolved ripples catch more of the
    // overcast sky between the two slopes. A low branch masks it.
    float wind=(1.-smoothstep(.022,.034,eye.y+.013*wave.x))*(.87+.81*motion.x);
    lake+=sgAir*(.378*wind*sgOvercast);
    float shade=willow(wp.xz,side,slope,wave);
    return mix(lake,vec3(.014,.021,.009)*(.028+sgDay)*(.7+.65*ripple),.83*shade);
  }
`

export function cuihuaReflection(area,id){
  const x=id===1?6284:5392,z=id===1?30976:29920
  const origin=new T.Vector3(x,area.data.shore.level(x,z),z)
  const quay=area.quay
  const trees=quay.roots.map(([u,v,h])=>new T.Vector4(quay.x+u,quay.z+v,quay.y-origin.y+.51*h,.54*h))
  const [u,v]=quay.roots[1]
  trees.push(new T.Vector4(quay.x+u-4.4,quay.z+v+2.1,quay.y-origin.y+1.14,1.64))
  return {uniforms:{cuiOrigin:{value:origin},cuiRidges:{value:relief(area.data,origin)},
    cuiWillow:{value:trees},cuiSpread:{value:new T.Vector2(quay.roots[0][3],quay.roots[1][3])}},code}
}
