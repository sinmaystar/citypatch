import * as T from 'three'
import {bounds as lane} from './night-prints.js'
import {paint} from '../heritage/finishes.js'
import {layers as L,prints,gateBase} from './prints.js'

export const M={
  brick:paint(0x9e9b95,.46,L.brick,.047),dark:paint(0x716963,.19,L.brick),
  stone:paint(0xaba79f,.31,L.mottle,.12),pale:paint(0xeae2d3,.61,L.mottle,.14),
  walk:paint(0xaeaaa6,.4,L.walk,.13),courtyard:paint(0xbcb7ac,.26,L.stone,.075),
  roof:paint(0x8a8887,.24,L.roof,.38),cap:paint(0x615d58,.24,L.mottle,.13),
  drip:paint(0xdfd6c5,.28,L.drip,.072),pine:paint(0xd79868,.44,L.grain,.13),
  wood:paint(0x966149,.62,L.grain,.16),beam:paint(0x724537,.47,L.grain,.13),
  deep:paint(0x513126,.33,L.grain,.17),brown:paint(0x442d24,.3,L.grain,.074),
  cedar:paint(0xa53d26,1.17,L.mottle,.25),ochre:paint(0xf4af46,.75,L.mottle,.13),
  vermilion:paint(0xad3824,.62,L.mottle,.13),wall:paint(0xeedccb,.5,L.mottle,.038),
  polychrome:paint(0xfaf9ec,1.08,L.beam,.28),jade:paint(0x306757,.97,L.mottle,.2),
  latch:paint(0xe6b35d,1.14,L.mottle,.89),steel:paint(0x736960,.23,L.mottle,.54),
  bronze:paint(0x8c764f,.46,L.mottle,.43),patina:paint(0x546d5f,.49,L.mottle,.28),
  bar:paint(0xfff2d3,.62,L.bar,.18),blind:paint(0xf8ecd6,.21,L.blind,.098),
  grate:paint(0x968d80,.2,L.mesh,.45),carbon:paint(0x221e1b,.13),
  glass:paint(0x45535a,.21,0,.49,3),window:paint(0xf9eeda,1.21,L.window,.2,3),
  fret:paint(0xeed6b7,.69,L.fret,.16),door:paint(0xeed6b7,.91,L.door,.27),
  lantern:paint(0xf6381c,3.68,L.mottle,.18,4),lamp:paint(0xffdd9c,5.4),
  led:paint(0xffebbb,3.71,0,0,1),cafe:paint(0xffc376,3.94,0,0,2),
  limestone:paint(0x746c62,.45,L.mottle,.12),slab:paint(0x68645e,.53,L.mottle,.12),
  relief:paint(0xc5bfb6,.67,L.lotus,.096),vellum:paint(0xffedcb,.8,L.mottle,.07),
  water:paint(0x669294,.21,L.water,.74,5),grass:paint(0x49572b,.19,L.mottle),
  earth:paint(0x725237,.15,L.mottle),cloth:paint(0xd5b381,1.1,L.mottle),
  shadows:paint(0x28201b,.12),ink:paint(0x191815,.14,L.mottle,.46)
}

const materials=new WeakMap()
let texture
export function material(u){
  if(materials.has(u))return materials.get(u)
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:true})
  mat.customProgramCacheKey=()=> 'xian_stele'
  mat.onBeforeCompile=s=>{
    texture??=prints()
    const {sgNight,sgWet,sgLightDir,sgHour,skyTime}=u
    Object.assign(s.uniforms,{sgNight,sgWet,sgLightDir,sgHour,skyTime,patterns:{value:texture}})
    const varying='varying vec4 coat,tint;varying vec3 point,stoneNormal;varying vec2 coords;\n'
    s.vertexShader=varying+'attribute vec4 pigment,inlay;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      point=position;
      stoneNormal=normalMatrix*normal;
      coords=vec2(uv.x,-uv.y);
      tint=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
      coat=inlay*vec4(1.,.05,.00392157,1.);
    `)
    s.fragmentShader=varying+`
      uniform highp sampler2DArray patterns;
      uniform float sgNight,sgWet,sgHour,skyTime;
      uniform vec3 sgLightDir;
    `+s.fragmentShader.replace('#include <color_fragment>',`
      float layer=floor(coat.x+.5);
      float treatment=floor(coat.w+.5);
      bool water=abs(treatment-5.)<.5;
      bool glass=abs(treatment-3.)<.5;
      bool board=layer>=${gateBase}.&&layer<${L.upper}.;
      vec2 st=coords;
      if(water)st+=.008*vec2(cos(point.z*5.+skyTime),sin(point.x*7.3+skyTime*1.5));
      vec4 field;
      if(layer>=${L.verse}.&&layer<${gateBase}.){
        vec2 block=fract(st)*2.;
        vec2 page=(fract(block)*248.+4.)/256.;
        vec4 tones=textureGrad(patterns,vec3(page,layer),dFdx(st)*(496./256.),dFdy(st)*(496./256.));
        vec2 pair=block.y<1.?tones.rg:tones.ba;
        float value=block.x<1.?pair.x:pair.y;
        field=vec4(vec3(1.,.991,.97)*value,1.);
      }else field=texture(patterns,vec3(st,layer));
      if(layer==${L.granite}.){
        vec3 stone=point*1.354;
        vec3 weight=abs(cross(dFdx(point),dFdy(point)));
        weight/=max(1e-9,weight.x+weight.y+weight.z);
        vec3 grain=texture(patterns,vec3(stone.yz,layer)).rgb*weight.x
          +texture(patterns,vec3(stone.xz,layer)).rgb*weight.y
          +texture(patterns,vec3(stone.xy,layer)).rgb*weight.z;
        field.rgb=mix(grain,vec3(.719),.246);
      }
      if(treatment==9.){
        vec2 face=vec2(point.x+point.z,point.y);
        float speck=texture(patterns,vec3(face*1.637,${L.granite}.)).r;
        field.rgb*=.667+.58*speck;
        field.rgb+=.083*smoothstep(.641,.899,speck);
      }
      if(field.a<.34)discard;
      float gloss=coat.z;
      float power=coat.y;
      if(treatment==1.&&(sgHour<8.5||sgHour>=20.5))power*=.24;
      if(treatment==2.&&sgHour<12.)power*=.15;
      vec3 lamp=vec3(1.08,.714,.395);
      if(glass)lamp=vec3(1.,.68,.43);
      if(water)lamp=vec3(.64,.83,1.);
      if(treatment==7.){
        lamp=vec3(.981,1.,1.119);
        if(sgHour<12.)power*=.08;
      }
      if(layer==7.)field.rgb=mix(field.rgb,vec3(.59),.64);
      vec3 rgb=tint.rgb*field.rgb;
      float relief=dot(field.rgb,vec3(.32,.54,.14));
      bool paved=layer>1.5&&layer<3.5;
      bool weathered=layer>.5&&layer<7.5;
      if(weathered){
        vec2 p=paved?point.xz:vec2(point.x+point.z,point.y);
        float speckle=texture(patterns,vec3(p*.226,7.)).r;
        float wear=texture(patterns,vec3(p*vec2(.051,.136),7.)).r;
        rgb*=.696+.25*speckle+.4*wear;
        relief+=.16*speckle;
        if(paved){
          vec2 pool=cos((point.xz-vec2(4.,5.))*vec2(.45,.37));
          power*=.51+1.19*max(0.,pool.x*pool.y);
          gloss+=sgWet*.64*smoothstep(.33,.58,speckle);
        }
        if(layer==4.)relief+=.38*cos(50.2655*(st.x-.09))*(1.-smoothstep(.015,.047,fwidth(st.x)));
      }
      if(treatment==4.){
        float rib=.5+.5*cos(st.x*100.531);
        rgb*=1.-.47*pow(rib,7.)*(1.-smoothstep(.02,.045,fwidth(st.x)));
      }
      if(treatment==6.){
        vec2 gap=vec2(st.x-.51,st.y+ .59)*vec2(3.73,2.18);
        float light=max(.0,1.-length(gap));
        rgb*=.29+light*light*2.41;
        lamp=vec3(1.96,.99,.42);
      }
      diffuseColor.rgb=rgb*tint.a*(1.-sgWet*.198);
      totalEmissiveRadiance=rgb*power*lamp*tint.a*mix(board?.129:.081,1.,sgNight);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      if(layer==${L.granite}.&&dot(stoneNormal,stoneNormal)>.36)normal=normalize(mix(normal,stoneNormal,.853));
      vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
      vec3 r1=cross(b,normal),r2=cross(normal,a);
      float det=max(abs(dot(a,r1)),.0000001);
      float depth=layer==4.?.038:weathered?.016:water?.024:treatment==9.?-.0067:.0023;
      normal=normalize(normal-depth*(r1*dFdx(relief)+r2*dFdy(relief))/det);
    `).replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition);
      vec3 sun=mat3(viewMatrix)*sgLightDir;
      float spec=pow(max(0.,dot(normal,normalize(sun+eye))),12.+98.*gloss);
      float rim=pow(max(0.,1.-dot(normal,eye)),3.3);
      float shine=gloss+sgWet*.18;
      outgoingLight+=shine*(1.-sgNight*.89)*(.57*spec*vec3(1.,.91,.69)+rim*vec3(.149,.16,.18));
      if(sgNight>.002&&treatment!=7.){
        vec2 origin=vec2(${lane.west}.,${lane.north}.);
        vec2 size=vec2(${lane.width}.,${lane.length}.);
        vec2 street=(point.xz-origin)/size;
        float edge=max(abs(street.x-.5),abs(street.y-.5));
        if(edge<.5){
          float night=sgNight*(1.-smoothstep(.409,.5,edge));
          float hourFactor=sgHour>=12.?1.:.26;
          vec3 light=texture(patterns,vec3(street,${L.pools}.)).rgb;
          if(treatment==8.){
            vec3 up=mat3(viewMatrix)*vec3(0.,1.,0.);
            vec3 flag=normalize(mix(up,normal,.132));
            vec3 ray=inverseTransformDirection(reflect(-eye,flag),viewMatrix);
            float grazing=pow(max(0.,1.-dot(flag,eye)),2.68);
            vec2 wetUV=street+ray.xz*min(14.,2.824/max(.147,ray.y))/size;
            vec3 reflected=textureLod(patterns,vec3(clamp(wetUV,.005,.995),${L.pools}.),1.881).rgb;
            outgoingLight*=mix(vec3(1.),vec3(.68,.61,.78),night);
            outgoingLight+=(light*sqrt(rgb)*.353+reflected*grazing*(.142+.382*sgWet))*night*hourFactor;
          }else{
            vec3 ambient=power>2.5?vec3(.93,.86,.93):vec3(.228,.241,.461);
            outgoingLight*=mix(vec3(1.),ambient,night);
            outgoingLight+=light*sqrt(rgb)*.223*night*hourFactor;
          }
        }
      }
      if(glass||water){
        vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
        float gap=smoothstep(.22,.43,ray.y+.083*sin(12.*ray.x));
        vec3 sky=mix(vec3(.123,.104,.094),vec3(.39,.55,.69),gap);
        if(layer==${L.upper}.){
          vec2 pane=fract(coords);
          float shade=.275+.725*smoothstep(.01,.327,pane.y);
          shade*=.667+.333*smoothstep(.006,.122,min(pane.x,1.-pane.x));
          vec2 reflected=vec2(.632*(ray.x-ray.z)+.073*(point.x+point.z),.587-.643*ray.y);
          vec3 trees=texture(patterns,vec3(reflected,${L.foliage}.)).rgb;
          sky=.132*sky+1.198*trees;
          outgoingLight*=shade*vec3(.744,.931,1.);
          sky*=shade;
        }
        outgoingLight+=sky*(.17+.56*rim)*mix(1.,.13,sgNight);
      }
      #include <opaque_fragment>
    `)
  }
  materials.set(u,mat)
  return mat
}
