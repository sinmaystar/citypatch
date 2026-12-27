// Shared sky, wetness and sun. Inlaid markings have their own depth bias
// so the pavement stays readable when seen along the runway.
import * as T from 'three'
import {blockFragment,blockUniforms} from '../buildings/glass.js'
import {landmarkTime} from '../landmarks/model.js'
import {fittings} from '../../art/sg-resort/airside.js'

// A small irradiance field comes from the positions and aiming angles
// of the actual flood masts. One lookup replaces dozens of light loops.
let apronLight
function floodlight(){
 if(apronLight)return apronLight
 const width=176,height=512,grid=new Uint8Array(width*height)
 for(const [name,x0,y,z0,a] of fittings){
    if(name!=='apron mast')continue
    const c=Math.cos(a),s=Math.sin(a)
    const x=Math.floor(x0/8+88),z=Math.floor(z0/8+122)
    for(let j=z-18;j<=z+18;j++)for(let i=x-18;i<=x+18;i++){
       if(i<0||j<0||i>=width||j>=height)continue
       const dx=(i-87.5)*8-x0,dz=(j-121.5)*8-z0
       const lateral=dx*c+dz*s,front=dx*s-dz*c
       const ellipse=(lateral/43)**2+((front-29)/58)**2
       const rim=(lateral/25)**2+(front/26)**2
       const light=163*Math.exp(-ellipse*1.21)+77*Math.exp(-rim*1.32)
       const ix=i+j*width
       grid[ix]=Math.min(255,grid[ix]+Math.round(light))
    }
 }
 const tex=apronLight=new T.DataTexture(grid,width,height,T.RedFormat,T.UnsignedByteType)
 tex.minFilter=tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}
const fields=`
  varying float layer;
  varying vec3 localPt;
  uniform float seconds;
`
const articulation=`
  attribute vec2 flightSpin;
  mat2 rotating(float a){
     float c=cos(a),s=sin(a);return mat2(c,s,-s,c);
  }
  vec3 animatePlane(vec3 p,bool point){
     if(flightSpin.x<0.)return p;
     float large=flightSpin.y;
     if(surface==47.){
        vec2 pivot=vec2(mix(5.943,10.9,large)*sign(position.x),mix(1.874,2.781,large));
        mat2 rotation=rotating(sign(position.x)*seconds*2.13);
        p.xy=point?pivot+rotation*(p.xy-pivot):rotation*p.xy;
     }else if(flightSpin.x>1.0){
        float sweep=1.594*clamp(2.001-flightSpin.x,0.,1.);
        float height=mix(2.41,3.58,large),side=sign(position.x);
        if(position.z<10.){
           vec2 pivot=vec2(height,mix(4.762,5.027,large));
           p.yz=point?pivot+rotating(sweep)*(p.yz-pivot):rotating(sweep)*p.yz;
        }else{
           vec2 pivot=vec2(side*mix(3.798,5.294,large),height);
           p.xy=point?pivot+rotating(-side*sweep)*(p.xy-pivot):rotating(-side*sweep)*p.xy;
        }
     }
     return p;
  }
`
const flood=`
 uniform sampler2D sgMastLight;
 float standFlood(vec3 p){
    vec2 a=p.xz-vec2(11986.86,-9412.2);
    vec2 q=vec2(dot(a,vec2(.91964,.39275)),dot(a,vec2(-.39275,.91964)));
    vec2 uv=(q*.125+vec2(88.,122.))/vec2(176.,512.);
    return texture2D(sgMastLight,uv).r*sgNight*(1.-smoothstep(16.,27.,p.y));
 }
`
const enamel=`
    vec3 view=normalize(cameraPosition-worldBlock);
    vec3 N=inverseTransformDirection(normal,viewMatrix);
    vec3 ray=reflect(-view,N);
    float angle=clamp(dot(view,N),0.,1.);
    float d=distance(worldBlock,cameraPosition);
    float glancing=pow(1.-angle,3.84);
    float surfaceID=floor(layer+.5);
    vec2 delta=localPt.xz-vec2(3.039,113.133);
    float tower=1.-smoothstep(13.6,14.,length(delta));

    if(surfaceID==34.||surfaceID==43.||surfaceID==44.){
       vec3 field=reflectedGlazing(ray,worldBlock,d,.12);
       if(surfaceID==34.){
          float floorID=floor(worldBlock.y*.358);
          float pane=lot(floor(localPt.xz*.513)+floorID);
          outgoingLight=mix(outgoingLight,field*vec3(.397,.603,.664),.344+.447*glancing);
          outgoingLight+=vec3(.397,.281,.162)*sgNight*(.048+.19*step(.684,pane));
       }else{
          outgoingLight=mix(outgoingLight*.497,field*vec3(.381,.493,.58),.27+.53*glancing);
          if(surfaceID==44.)outgoingLight+=vec3(.447,.366,.235)*sgNight*(.146+.489*step(.29,lot(floor(vec2(localPt.z*1.752,localPt.x*3.)))));
       }
    }else if(surfaceID>=40.&&surfaceID<=42.){
      float skylight=clamp(.326+.572*ray.y,0.,1.);
      vec3 gloss=mix(vec3(.141,.128,.106),vec3(.441,.537,.626),skylight)*(.186+.72*sgDay);
      float fresnel=.032+.221*glancing;
      float gleam=pow(max(0.,dot(ray,sgLightDir)),168.)*sgDirect;
      outgoingLight=mix(outgoingLight,gloss,fresnel)+gleam*vec3(.172,.149,.121);
      if(d<146.){
         float seam=abs(fract(localPt.z*.721)-.5);
         float level=1.-smoothstep(.004,.012+fwidth(seam),seam);
         float thin=1.-smoothstep(.011,.059,fwidth(localPt.z));
         outgoingLight*=1.-level*thin*.102;
      }
      outgoingLight*=.873+.127*smoothstep(-1.,.153,N.y);
      outgoingLight+=sgNight*diffuseColor.rgb*vec3(.069,.056,.043)*smoothstep(-.37,1.,N.y);
    }else if(surfaceID==35.||surfaceID==36.){
      float phase=fract(seconds*.869+dot(floor(worldBlock.xz/92.),vec2(.017,.337)));
      float flash=exp(-330.*(phase-.321)*(phase-.321));
      float emit=surfaceID==35.?.39+3.53*sgNight:.314+(.91+4.33*sgNight)*flash;
      if(tower>.5&&surfaceID==35.){
          vec3 tint=mix(diffuseColor.rgb,vec3(.306,.732,.86),.5);
          outgoingLight+=tint*emit*mix(.111,.46,smoothstep(48.,52.,worldBlock.y));
       }else outgoingLight+=diffuseColor.rgb*emit;
    }else if(surfaceID==31.||surfaceID==37.){
      outgoingLight*=.569+.431*surfaceFleck(worldBlock,N);
      outgoingLight*=.856+.144*smoothstep(3.7,5.08,worldBlock.y);
    }else if(surfaceID==32.){
      outgoingLight+=vec3(.078,.093,.109)*(.163+.787*sgDay)*(.25+glancing);
    }else if(surfaceID==33.){
      outgoingLight*=.723;
    }else if(surfaceID==45.){
       float lit=.079+.151*pow(1.-smoothstep(70.32,80.94,localPt.y),1.64);
       outgoingLight+=sgNight*lit*vec3(.914,.941,1.03);
    }
    if(sgNight>.01&&surfaceID!=35.&&worldBlock.y<26.){
       float lit=standFlood(worldBlock)*(.241+.86*smoothstep(-.28,.8,N.y));
       outgoingLight+=lit*diffuseColor.rgb*vec3(.279,.303,.311);
    }
    if(tower>.5&&surfaceID<35.){
      float lobes=.58+.42*cos(8.*atan(delta.y,delta.x));
      float flood=(.058+.138*lobes)*(1.-smoothstep(11.,58.,worldBlock.y));
      vec3 bevel=vec3(.126,.163,.151)*smoothstep(47.,54.,worldBlock.y);
      if(surfaceID==34.)bevel*=.47;
      float bowl=1.-smoothstep(52.,61.,worldBlock.y);
      vec3 shaft=mix(vec3(.328,.596,.653),vec3(.784,.765,.659),smoothstep(1.,13.,abs(localPt.y-42.)));
      outgoingLight+=sgNight*(flood*shaft+bevel*bowl)*mix(.361,1.,step(surfaceID,31.5));
    }
`
const concrete=`
    vec2 xz=localPt.xz;
    float d=distance(worldBlock,cameraPosition);
    float grain=texture2D(sgGrain,xz*.318).g;
    float stone=texture2D(sgGrain,xz*.071).b;
    float worn=texture2D(sgGrain,xz*.0165).b;
    vec2 uv=xz*vec2(.181,.189);
    float n=lot(floor(uv));
    vec2 joint=abs(fract(uv+.5)-.5);
    vec2 a=fwidth(uv);
    float edge=1.-min(smoothstep(.001,.007+a.x,joint.x),smoothstep(.001,.007+a.y,joint.y));
    float thin=1.-smoothstep(.007,.112,max(a.x,a.y));
    float fleck=1.+.532*(grain-.513)+.863*(stone-.531)+.497*(worn-.487);
    float slab=layer<37.5?1.:.16;
    float tone=1.-slab*((.496-n)*.131+edge*thin*.513);
    vec3 view=normalize(cameraPosition-worldBlock);
    float wet=sgWet*clamp(1.6*stone+1.2*worn-.719,0.,1.);
    float spread=1.-smoothstep(.0,.63,view.y);
    outgoingLight*=fleck*tone*(1.-.261*wet);
    outgoingLight+=vec3(.081,.105,.131)*(.61+.4*worn)*wet*spread*(.08+.791*sgDay);
    if(layer>37.5){
      float rx=xz.x>0.?871.694+(xz.y-1362.4)*.001747:-772.68+(xz.y-427.)*.00228;
      float centre=xz.x-rx;
      float stripes=abs(abs(centre)-4.72);
      vec2 ends=xz.x>0.?vec2(-590.6,3392.2):vec2(-2327.4,1670.9);
      float pos=min(xz.y-ends.x,ends.y-xz.y);
      float zone=smoothstep(168.,376.,pos)*(1.-smoothstep(519.,1030.,pos));
      float streak=texture2D(sgGrain,xz*vec2(.337,.019)).r;
      outgoingLight*=1.-zone*(1.-smoothstep(.146,4.099,stripes))*(.116+streak*.354);
    }else{
      // Pools of amber under the mast lights at the terminal stands.
      if(sgNight>.01)outgoingLight+=standFlood(worldBlock)*vec3(.184,.171,.146);
    }
`
export function apronFinish(sg,kind){
 const paint=kind==='paint',floor=kind==='base'||paint
 const mat=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,
    shininess:floor?23:74,specular:floor?0x070807:0x1d2021,
    polygonOffset:paint,polygonOffsetFactor:paint?-1:0,polygonOffsetUnits:paint?-3:0})
 mat.customProgramCacheKey=()=> 'Changi / '+kind
 mat.onBeforeCompile=s=>{
   blockUniforms(s,sg)
   s.uniforms.seconds=landmarkTime
   s.uniforms.sgMastLight={value:floodlight()}
   s.vertexShader=fields+`
    varying vec3 worldBlock;
    varying float facadeShade;
    attribute float surface;
   `+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     localPt=transformed;
     layer=surface;
     vec4 p=vec4(transformed,1.);
     #ifdef USE_INSTANCING
       p=instanceMatrix*p;
     #endif
     worldBlock=(modelMatrix*p).xyz;
     facadeShade=0.;
   `).replace('#include <color_vertex>',`
      #include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        vColor.rgb=surface==41.?instanceColor.rgb:color.rgb;
      #endif
   `)
   if(kind==='aircraft')s.vertexShader=s.vertexShader
     .replace('attribute float surface;', 'attribute float surface;\n'+articulation)
     .replace('#include <beginnormal_vertex>',`
       #include <beginnormal_vertex>
       objectNormal=animatePlane(objectNormal,false);
     `).replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed=animatePlane(transformed,true);
     `)
   const finish=floor?(paint?'outgoingLight*=.834+.317*texture2D(sgGrain,localPt.xz*.359).g;':concrete):enamel
   s.fragmentShader=blockFragment+fields+flood+s.fragmentShader.replace('#include <opaque_fragment>',finish+'\n#include <opaque_fragment>')
 }
 return mat
}
