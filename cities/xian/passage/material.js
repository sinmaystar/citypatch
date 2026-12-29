import {faceDirection} from '../render/face.js'
import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'

const ceiling=`
  ${faceDirection}
float grout(vec2 p,float w){
 vec2 h=abs(fract(p+.5)-.5);
 vec2 d=max(fwidth(p),vec2(.0003));
 vec2 b=1.-smoothstep(w-d*.47,w+d*.53,h);
 return max(b.x,b.y)*(1.-smoothstep(.059,.335,max(d.x,d.y)));
}
vec3 ceilingLight(vec2 p,float blur){
 vec2 local=abs(fract(p/3.6)-.5)*3.6;
 float box=max(local.x-.525,local.y-.221);
 float spread=blur+min(.45,.67*length(fwidth(p)));
 float bulb=1.-smoothstep(-spread,spread+.005,box);
 float bloom=exp(-4.1*max(box,0.));
 return vec3(1.,.962,.866)*(.93*bulb+.37*bloom);
}
vec3 ceilingGrid(vec2 p){
 vec2 q=p/.6;
 float seam=grout(q,.009);
 float slat=grout(q*vec2(1.,5.),.032);
 vec2 offset=abs(fract(p/3.6)-.5);
 float vent=1.-smoothstep(.082,.086,max(abs(offset.x-.334),offset.y));
 return vec3(.381,.393,.411)*(1.-.31*seam-.081*slat)*mix(1.,.19-.16*slat,vent);
}
`
const paving=`
 vec3 granite=texture2D(tiles,subPos.xz*.52).rgb-.475;
 vec2 q=subPos.xz+granite.rg*.003;
 vec3 direction=subPos-cameraPosition;
 vec2 hit=q+direction.xz*headroom/max(.08,-direction.y);
 float sharp=1.-smoothstep(4.,21.,length(direction));
 float glint=1.-clamp(-normalize(direction).y,0.,1.);
 vec2 cell=q/vec2(.9,.6);
 float edge=grout(cell,.0035);
 float slab=fract(sin(dot(floor(cell),vec2(22.13,9.15)))*12673.697);
 float lamp=exp(-7.*length(fract(q/3.6)-.5));
 diffuseColor.rgb*=(.812+.074*slab+.136*granite.g+.49*lamp)*(1.-.53*edge);
 vec3 luster=ceilingLight(hit,.105+.177*(1.-sharp))*(.025+.092*glint)*(1.+.48*granite.r);
 diffuseColor.rgb+=luster*(1.-.61*edge);
`
const quarry=`
 vec3 axis=abs(surfaceFace(subPos));
 vec2 p=vec2(axis.x>axis.z?subPos.z:subPos.x,subPos.y-floorY);
 vec2 stone=p/vec2(1.2,.57);
 float base=1.-smoothstep(.04,.401,p.y);
 float groove=grout(stone,.0043);
 float light=.54+.303*smoothstep(.8,3.22,p.y)+.153*cos(p.x*1.745+3.1416);
 float gleam=pow(max(0.,cos(1.745*p.x-3.1416)),3.)*smoothstep(1.34,3.5,p.y);
 float stain=texture2D(tiles,p*.41).g-.5;
 diffuseColor.rgb*=(light+.146*stain)*(1.-.41*groove-.33*base);
 diffuseColor.rgb+=vec3(.196,.173,.134)*gleam;
`
const stairs=`
 vec3 axis=abs(surfaceFace(subPos));
 float level=subPos.y-floorY;
 bool horizontal=axis.y>.65;
 vec2 p=horizontal?subPos.xz:vec2(axis.x>axis.z?subPos.z:subPos.x,level);
 float seam=grout(p/(horizontal?vec2(.9,.62):vec2(.9,.475)),.006);
 float grain=texture2D(tiles,p*.615).r-.5;
 float shade=horizontal?.671:1.-.44*smoothstep(.15,1.,level);
 float exitLight=smoothstep(2.74,6.25,level);
 diffuseColor.rgb*=(shade+.25*exitLight+.194*grain)*(1.-.68*seam);
`
const styles={paving,quarry,stairs,soffit:`diffuseColor.rgb=ceilingLight(subPos.xz,.01)+ceilingGrid(subPos.xz);`}

export function finish(type,hall){
  const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  material.customProgramCacheKey=()=> 'xa-passage-'+type
  material.onBeforeCompile=s=>{
    s.uniforms.floorY={value:hall.base}
    s.uniforms.headroom={value:hall.roof-hall.base}
    s.uniforms.tiles={value:plate('rock')}
    const vary='varying vec3 subPos;\n'
    s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nsubPos=position;')
    s.fragmentShader=vary+'uniform float floorY,headroom;uniform sampler2D tiles;\n'+ceiling+
      s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+styles[type])
  }
  return material
}
