import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {paint} from '../heritage/finishes.js'
import {haze} from '../terrain/outlook.js'
import {groundLights,relief} from '../render/roofs.js'
import {marks,page} from './patterns.js'

export const P={
  slate:paint(0x716c61,.045,7,.08),
  clay:paint(0xa4463a,.061,4,.24),terracotta:paint(0x8b4135,.075,1,.21),
  ash:paint(0x7b7973,.03,4,.22),lead:paint(0x494847,0,4,.19),
  gold:paint(0xf8ae38,.09,4,.6),roll:paint(0xfec753,.11,1,.51),
  edge:paint(0x999388,.035,1,.25),gilt:paint(0xe2b45c,.13,1,.64),
  bronze:paint(0x816447,.05,1,.56),dark:paint(0x3d3026,.03,1,.24),
  scarlet:paint(0xad3325,.09,5,.29),rust:paint(0x893326,.06,5,.21),
  oxblood:paint(0x682018,.035,5,.18),larch:paint(0x564035,.045,5,.11),
  teal:paint(0x295a60,.05,5,.22),blue:paint(0x204474,.08,5,.27),
  chalk:paint(0xe3dbc8,.05,1),cream:paint(0xe0dbcd,.06,1,.13),
  stone:paint(0xaaa499,.035,1,.11),wall:paint(0x928c80,.015,2,.07),
  brick:paint(0xc2b39a,.05,6,.09),marl:paint(0xa6a294,.02,6,.072),
  paving:paint(0xb6afa1,.035,3,.16),sill:paint(0x7c746a,.02,1),
  pane:paint(0x353d40,.18,0,.46),shade:paint(0x2e231f,.01),
  frieze:paint(0xffffff,.11,10,.15),fret:paint(0xffffff,.09,11,.15),
  shutter:paint(0xffffff,.15,12),vine:paint(0xffffff,.11,13,.26),
  lattice:paint(0xffffff,.24,14,.18),carving:paint(0xfdfcf8,.04,15,.13)
}
export const tablet=id=>paint(0xffffff,.13,page(id),.17)

const fields=`
  varying vec3 site;
  varying vec2 chart;
  varying vec4 baseDye,facing;
`
const surface=`
  uniform sampler2D grit,wood;
  uniform highp sampler2DArray ornament;
  float joint(vec2 cell,vec2 seam){
    vec2 pixel=max(fwidth(cell),vec2(.0001));
    vec2 edge=abs(fract(cell+.5)-.5);
    vec2 dark=(1.-smoothstep(seam-.5*pixel,seam+.5*pixel,edge))*min(vec2(1.),seam*4./pixel);
    return max(dark.x,dark.y);
  }
  vec3 facingColour(vec3 n,inout vec3 dye){
    float kind=facing.x;
    vec3 sampleAt=site-vec3(3000.,1650.,29850.);
    vec2 uv=abs(n.y)>.68 ? sampleAt.xz : vec2(abs(n.z)>.67?sampleAt.x:sampleAt.z,sampleAt.y);
    vec3 worn=texture2D(grit,uv*.61).rgb-.5;
    vec3 fine=texture2D(grit,uv*4.13).rgb-.5;
    float weather=clamp(1.+.91*worn.b+1.25*fine.r,.58,1.33);
    if(kind>9.5){
      vec2 ink=vec2(chart.x,1.-chart.y);
      dye*=texture(ornament,vec3(ink,kind-10.),kind>16.5?-1.42:-.28).rgb*mix(1.,weather,.48);
    }else if(kind>7.5){
      // Narrow gold selvedge and lobed knots on some votive bands.
      float weave=cos(chart.x*202.)*(1.-smoothstep(.004,.023,fwidth(chart.x)));
      dye*=.93+.085*weather+.079*weave;
      if(kind<8.5){
        vec2 q=vec2(abs(chart.x-.5),abs(fract(chart.y*4.73)-.5));
        float edge=abs(q.x-.421);
        float loop=abs(length(q-vec2(.103))-.101);
        float pixel=max(fwidth(chart.x),4.73*fwidth(chart.y));
        float floss=1.-smoothstep(.006,.024+pixel*.42,min(edge,loop));
        dye=mix(dye,vec3(.915,.459,.102),floss*(1.-smoothstep(.046,.179,pixel))*.85);
      }
    }else if((kind>5.5&&kind<6.5)||(kind>1.5&&kind<3.5)){
      vec2 tile=kind>5.5?vec2(.285,.079):kind<2.5?vec2(.612,.296):vec2(.77,.52);
      vec2 cell=chart/tile+worn.xy*.015;
      cell.x+=.5*mod(floor(cell.y),2.);
      float gap=joint(cell,.0047/tile);
      float stone=fract(52.982*fract(dot(floor(cell),vec2(.06711,.00584))))-.5;
      dye*=weather*(1.+.217*stone)*(1.-gap*.51);
      return (worn+fine)*.38+.065*gap;
    }else if(kind>4.5&&kind<5.5){
      vec3 grain=texture2D(wood,uv*vec2(1.43,.37)).rgb;
      dye*=clamp(.76+.72*grain.g+.11*weather,.59,1.39);
    }else if(kind>3.5){
      vec2 tiles=chart/vec2(.184,.307);
      if(kind>6.5){
        float crust=texture2D(grit,uv*.136).g;
        float specks=fract(52.982*fract(dot(floor(tiles),vec2(.06711,.00584))));
        dye*=mix(vec3(.76),vec3(1.2),specks);
        dye=mix(dye,vec3(.089,.111,.031),smoothstep(.51,.79,crust+.54*worn.b));
      }
      float sharp=1.-smoothstep(.16,.79,fwidth(tiles.x));
      float ridge=6.28318*tiles.x;
      float rib=cos(ridge)*sharp;
      float lip=joint(tiles+vec2(0.,.021*worn.x),vec2(.016,.025));
      dye*=clamp(.76+.24*weather+.217*rib-.31*lip,.28,1.36);
      return vec3(sin(ridge),rib*.55,.5*sin(ridge))*sharp*.172;
    }else if(kind>.5){
      dye*=weather;
      return (worn+fine)*.36;
    }
    return vec3(0.);
  }
`
const materials=new WeakMap()
let decoration
export function finish(uniforms){
  if(materials.has(uniforms))return materials.get(uniforms)
  const m=new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:true})
  m.customProgramCacheKey=()=> 'Nanwutai glazed tile and masonry'
  m.onBeforeCompile=s=>{
    decoration??=marks()
    Object.assign(s.uniforms,uniforms,{ornament:{value:decoration},
      grit:{value:plate('rock')},wood:{value:plate('wood')}})
    s.vertexShader=fields+'attribute vec4 pigment,inlay; uniform float sgTime;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        if(inlay.w==12.){
          float phase=sgTime*2.32+position.x*1.6-position.z*2.54-uv.y*1.6;
          transformed.xz+=uv.y*uv.y*vec2(.074,.043)*sin(phase);
        }
        site=transformed;
        chart=uv;
        facing=inlay;
        baseDye=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
      `)
    s.fragmentShader=fields+atmosphereFields+haze+relief+surface+s.fragmentShader
      .replace('#include <normal_fragment_maps>',`
        vec3 dye=baseDye.rgb;
        vec3 bump=facingColour(inverseTransformDirection(normal,viewMatrix),dye);
        normal=normalize(normal+mat3(viewMatrix)*bump);
        diffuseColor.rgb=dye*baseDye.a*(1.-sgWet*.24);
        totalEmissiveRadiance+=dye*facing.y*.029*sgNight*vec3(1.,.82,.62);
      `)
      .replace('#include <lights_fragment_begin>',`
        vec2 xaShade=xaProjection(site);
        float xaSunVisibility=xaShade.x;
        ${groundLights}
      `)
      .replace('#include <opaque_fragment>',`
        float gloss=facing.z/255.+sgWet*.38;
        vec3 sight=normalize(vViewPosition);
        float rim=pow(1.-clamp(dot(normal,sight),0.,1.),4.);
        float shine=pow(max(0.,dot(normal,normalize(mat3(viewMatrix)*sgLightDir+sight))),66.);
        outgoingLight*=xaShade.y;
        outgoingLight+=gloss*(sgAir*(.011+.21*rim)+sgDirect*sgSunTint*xaSunVisibility*shine*.39);
        outgoingLight=airColor(outgoingLight,site,distance(cameraPosition,site));
        #include <opaque_fragment>
      `)
      .replace('#include <fog_fragment>','')
  }
  materials.set(uniforms,m)
  return m
}
