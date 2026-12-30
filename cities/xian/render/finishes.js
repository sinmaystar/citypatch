import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {asphaltGrain,layers,surfacePaint} from '../streets/paint.js'
import {relief,groundLights,cloudReflection} from './roofs.js'
import {plotVertex,plotFragment,planting} from './plots.js'
import {stairwell} from '../passage/openings.js'

const cache=new WeakMap()
function cached(uniforms,key,create){
  let set=cache.get(uniforms)
  if(!set)cache.set(uniforms,set=new Map())
  if(!set.has(key))set.set(key,create())
  return set.get(key)
}

const vertex=`
varying vec3 xaPoint;
`
const surface=`
uniform sampler2D xaFine,xaChip;
varying vec3 xaPoint;
float xaNoise(vec2 p){
 vec3 h=fract(p.xyx*vec3(.1197,.1047,.1005));
 h+=dot(h,h.yzx+19.19);
 return fract((h.x+h.z)*h.y);
}
float xaLine(float d,float w){
 float aa=max(.001,.67*fwidth(d));
 return 1.-smoothstep(w-aa,w+aa,abs(d));
}
`
const asphalt=`
 ${asphaltGrain}
 float radial=length(p-vec2(-61.494,-.272));
 float tread=abs(fract((radial-45.87)*.281)-.5);
 float track=smoothstep(.102,.207,tread)*(1.-smoothstep(.225,.347,tread));
 float oil=(1.-smoothstep(8.1,9.1,abs(radial-54.78)))*track;
 float paint=smoothstep(.16,.5,diffuseColor.r);
 diffuseColor.rgb*=mix(bitumen,vec3(1.),paint);
 float scar=paint*smoothstep(.058,.194,.4*chips-grains.b-crack*.65);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.128,.122,.119),.7*scar);
 diffuseColor.rgb*=wear*(1.-.12*oil)*(1.-.184*sgWet);
 float flood=1.-smoothstep(8.6,31.,abs(radial-54.78));
 vec3 ambient=vec3(.086,.069,.061)+vec3(.128,.162,.225)*flood;
 totalEmissiveRadiance+=sgNight*diffuseColor.rgb*(ambient+paint*.085);
`
// A dry plane still reflects a band of twilight at grazing angles.
// White paint and raised lane reflectors retain their separate finish.
const roadTwilight=`
 float civil=smoothstep(-.158,-.069,sgSolar.y)*(1.-smoothstep(-.016,.057,sgSolar.y));
 float blacktop=1.-smoothstep(.156,.331,diffuseColor.r);
 float blue=civil*blacktop*(1.-sgOvercast)*(1.-.74*sgWet);
 outgoingLight*=mix(vec3(1.),vec3(.39,.676,.872),blue);
 outgoingLight+=sgAir*blue*(.024+.068*grazing*grazing)*(.86+grains.b*.48);
 // A shaded road can still see the illuminated band of sky above
 // the opposite roofs. Below a canopy the visible strip contracts.
 float openSky=smoothstep(.61,1.,xaShade.y);
 float west=1.-smoothstep(-.59,.38,sgSolar.x);
 float skyBand=duskDust*west*(1.-xaSunVisibility)*openSky*(1.-.63*sgWet);
 vec3 horizon=mix(sgAir,sgSunTint,.42);
 outgoingLight+=horizon*skyBand*(.043+.178*grazing)*(.84+.16*wear+.42*diffuseColor.r);
`
const stone=`
 vec2 p=xaPoint.xz;
 vec3 wall=abs(cross(dFdx(xaPoint),dFdy(xaPoint)));
 if(wall.y<max(wall.x,wall.z))p=vec2(wall.x>wall.z?xaPoint.z:xaPoint.x,xaPoint.y);
 vec3 grains=texture2D(xaChip,p*.372).rgb-.501;
 float fleck=texture2D(xaFine,p*.37).b-.5;
 vec2 blocks=p*vec2(1./1.18,1./.59);
 blocks.x+=floor(blocks.y)*.5;
 float pattern=xaNoise(floor(blocks));
 vec2 edge=.5-abs(fract(blocks)-.5);
 float seam=min(edge.x,edge.y*.5);
 float focus=1.-smoothstep(.016,.09,length(fwidth(p)));
 float joint=1.-smoothstep(.0007,.0069,seam);
 float lip=smoothstep(.003,.008,seam)*(1.-smoothstep(.008,.015,seam));
 diffuseColor.rgb*=.909+.138*pattern+1.08*grains.z+.74*fleck;
 diffuseColor.rgb*=1.+(.094*lip-.375*joint)*focus-.142*sgWet;
 diffuseColor.rgb*=mix(vec3(.973,.992,1.009),vec3(1.028,1.,.984),pattern);
`

function ground(uniforms,kind,apron=false){
  return cached(uniforms,apron?'circle':kind,()=>{
    const road=kind==='street'
    const portal=kind==='stone-cut'
    const plots=kind==='plots'
    const finish=plots?'vec3 bedColour=diffuseColor.rgb;'+stone+planting:road?surfacePaint:portal?'if(bellOpening(xaPoint))discard;\n'+stone:kind==='stone'?stone:asphalt
    // At the Bell Tower the surveyed road continues underneath the
    // flared paving. Two extra depth units keep it hidden from above.
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,
      polygonOffset:true,polygonOffsetFactor:-.47,polygonOffsetUnits:apron?-2.8:-.8})
    if(road)mat.defaultAttributeValues={waymarks:[0,0,0,0]}
    mat.customProgramCacheKey=()=>kind
    mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,uniforms,{xaFine:{value:plate('asphalt')},xaChip:{value:plate('rock')}})
      const attr=plots?plotVertex:road?layers+'attribute vec4 ribbon; attribute vec4 gaps; attribute vec2 lampRow; attribute vec4 waymarks;\n':''
      s.vertexShader=attr+vertex+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nxaPoint=position;'+(plots?'xaBed=bedding;':road?'run=ribbon;clearPaint=gaps;litRow=lampRow;guide=waymarks;':''))
      s.fragmentShader=(plots?plotFragment:road?layers:portal?stairwell:'')+atmosphereFields+relief+surface+s.fragmentShader
        .replace('#include <common>','#include <common>\n'+cloudReflection)
        .replace('#include <color_fragment>','#include <color_fragment>\n'+finish)
        .replace('#include <lights_fragment_begin>',`
          vec2 xaShade=xaProjection(xaPoint);
          float xaSunVisibility=xaShade.x;
          ${groundLights}
        `)
        .replace('#include <normal_fragment_maps>',`
          #include <normal_fragment_maps>
          normal=normalize(normal+mat3(viewMatrix)*vec3(grains.x,0.,grains.y)*.625);
        `)
        .replace('#include <opaque_fragment>',`
          vec3 eye=normalize(vViewPosition);
          vec3 light=mat3(viewMatrix)*sgLightDir;
          float incidence=max(0.,dot(normal,eye));
          float spec=pow(max(0.,dot(normal,normalize(eye+light))),28.+88.*sgWet);
          outgoingLight*=xaShade.y;
          ${plots?'vec3 roughEarth=outgoingLight;':''}
          outgoingLight=pavingUnderCloud(outgoingLight,normal,incidence,xaShade.y,${road||kind==='asphalt'});
          float duskDust=sgDay*sgDirect*(1.-smoothstep(.148,.51,sgSolar.y));
          // The broad warm lobe on dry aggregate vanishes in shade.
          // The tighter wet highlight below it tracks surface normals.
          float grazing=1.-incidence;
          float spread=.168+.175*grazing;
          float reflection=pow(max(0.,dot(reflect(-eye,normal),light)),4.);
          float scatter=duskDust*grazing*xaSunVisibility*(.72+.28*grains.b);
          outgoingLight+=sgSunTint*vec3(1.,.744,.42)*(spread+.381*reflection)*scatter*(1.-.63*sgWet);
          outgoingLight+=vec3(.009,.012,.019)*duskDust*grazing*(1.-xaSunVisibility);
          outgoingLight+=xaSunVisibility*sgDirect*sgSunTint*spec*(.021+.129*sgWet);
          outgoingLight+=sgAir*(.006+.108*sgWet)*pow(max(0.,1.-incidence),3.);
          ${road||kind==='asphalt'?roadTwilight:''}
          ${plots?'outgoingLight=mix(outgoingLight,roughEarth,earth*(.856-.253*coarse));':''}
          #include <opaque_fragment>
          #ifndef TONE_MAPPING
            gl_FragColor.a=.125;
          #endif
        `)
    }
    return mat
  })
}

export const bitumen=(u,apron=false)=>ground(u,'asphalt',apron)
export const plantedPlots=u=>ground(u,'plots')
export const granite=(u,portal=false)=>ground(u,portal?'stone-cut':'stone')
export const roadway=u=>ground(u,'street')

export function luminous(u,strength=1.6){
  return cached(u,'lamp'+strength,()=>{
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    mat.customProgramCacheKey=()=> 'xa-lamp'+strength
    mat.onBeforeCompile=s=>{
      s.uniforms.sgNight=u.sgNight
      s.fragmentShader='uniform float sgNight;\n'+s.fragmentShader.replace('#include <color_fragment>',
        '#include <color_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*sgNight*'+strength.toFixed(3)+';')
    }
    return mat
  })
}
