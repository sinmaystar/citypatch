import {faceDirection} from '../render/face.js'
import {leafYear,orchardYear} from './year.js'
import * as T from 'three'
import {plate,ready as surfacesReady} from '../../../src/models/materials/stone.js'
import {crownDither,meshBand} from '../../../src/models/plants/lod.js'
import leavesURL from './leaves.webp'
import crownsURL from './crowns.webp'
import barkURL from '../../../art/sg-flora/bark.jpg'

export const overlap=16
// At a steep angle the overhead view covers more of the tree. Count
// the vertical separation twice in both passes and in localPlants.
export const crownWeight=/* glsl */`
  float crownWeight(vec3 delta,float radius){
    return smoothstep(radius-${overlap}.,radius+${overlap}.,length(vec4(delta,delta.y)));
  }
`
// Keep individual twigs in the shadow map for the canopy overhead.
// Beyond that distance the same forks carry broader sprays.
export const depthRadius=17
let maps
export function textures(){
  if(!maps){
    const loader=new T.TextureLoader()
    const pending=[]
    function load(url){
      let texture
      pending.push(new Promise((ready,fail)=>{texture=loader.load(url,ready,undefined,fail)}))
      texture.colorSpace=T.SRGBColorSpace
      texture.anisotropy=4
      return texture
    }
    const leaves=load(leavesURL),bark=load(barkURL),crowns=load(crownsURL)
    bark.wrapS=bark.wrapT=T.RepeatWrapping
    const stone=plate('rock')??bark
    maps={leaves,bark,crowns,stone,ready:Promise.all([...pending,surfacesReady()])}
  }
  return maps
}

const vertex=shadow=>/* glsl */`
  #include <begin_vertex>
  vec3 root=instanceMatrix[3].xyz;
  float range=distance(root,eye);
  float cut=${shadow?depthRadius+'.':'ranges.x'};
  // Exchange a constant fraction per metre across this short band.
  float mid=clamp(.5+.5*(range-cut)/${meshBand},0.,1.);
  float far=crownWeight(root-eye,ranges.y);
  band=first>0.?vec2(mid,1.):vec2(far,mid);
  if(growth.z<=-4.){
    float rank=fract(-growth.z+dot(root.xz,vec2(.0171,.1924)));
    if(rank>=-fruiting(root))band.x=1.;
  }else if(growth.z>.5){
    float order=fract(growth.z);
    bool bloom=xaMonth==3.&&growth.z>=10.&&vMapUv.x>.75&&order<fruiting(root);
    if(bloom){
      vMapUv.x+=.125;
      ${shadow?'':'vColor.rgb=vec3(vColor.g);'}
    }else if(order<dormant(root)*shed(floor(growth.z)-1.))band.x=1.;
  }
  vec3 branch=(instanceMatrix*vec4(position,1.)).xyz;
  float seed=dot(root.xz,vec2(.632,1.428));
  float rise=smoothstep(1.2,9.8,position.y);
  transformed.xz+=rise*(vec2(sin(seed),cos(seed*1.2))*.49+.09*position.xz*sin(seed+position.y*.6));
  transformed.y+=rise*.072*dot(position.xz,vec2(sin(seed*.5),cos(seed*.37)));
  float phase=dot(branch.xz,vec2(.238,.391));
  float wave=sin(skyTime*1.56-phase)+.38*sin(skyTime*2.94-2.56*phase);
  float gust=1.+sgRain*1.19;
  float twig=0.;
  float flutter=max(0.,growth.y);
  float wind=(.044*rise+flutter)*wave*gust;
  // Subpixel bare twigs alternate between solid black and holes. Gently
  // widen the narrow ends in perspective as the leaves fall.
  if(growth.y<0.&&growth.y>-.073&&projectionMatrix[3][3]==0.){
    float width=length(instanceMatrix[0].xyz);
    float pixel=1.19/max(512.,xaRaster);
    float apparent=min(.066,pixel*range/(width*projectionMatrix[1][1]));
    float extra=max(0.,apparent+growth.y)*dormant(root);
    transformed+=normal*extra;
    twig=extra/max(.001,apparent);
  }
  transformed.x+=wind;transformed.z+=.52*wind;
  transformed.y+=flutter*.37*sin(skyTime*4.12-phase*7.73+position.y);
  blade=vec4(growth.x*(1.+.41*twig),growth.z,position.y,2.);
  ${shadow?'':`
    if(vColor.g<0.){
      vColor.g=-vColor.g;
      blade.w=position.y*instanceMatrix[1].y+.09*sin(seed);
    }
    if(growth.z<=0.&&growth.z>=-3.){
      vColor.rgb=mix(vColor.rgb,vec3(vColor.g),.56);
      if(growth.z>-3.)vMapUv.y+=.63*sin(seed);
    }
  `}
`

const map=/* glsl */`
  float relief=0.;
  if(blade.y>.5){
    vec4 sprig=texture2D(map,vMapUv,-.28);
    diffuseColor.rgb*=sprig.rgb*(1.-.18*sgWet);
    vec3 face=surfaceFace(vViewPosition);
    float angle=abs(dot(face,normalize(vViewPosition)));
    // Preserve the coverage of the small leaves when a whole spray
    // spans just a few pixels. Tall, open crowns need the most help.
    float species=floor(blade.y)-1.;
    if(species<6.||species>=8.){
      float boost=.43;
      if(species==2.)boost=.81; // ginkgo
      if(species==4.)boost=1.12; // needles
      if(species==5.)boost=1.47; // poplar
      if(species==8.)boost=.68; // oak
      if(species==9.)boost=vMapUv.x>.875?.52:.83;
      vec2 u=dFdx(vMapUv),v=dFdy(vMapUv);
      float footprint=abs(u.x*v.y-u.y*v.x)*(species==9.&&vMapUv.x>.75?40.:20.);
      sprig.a*=1.+boost*smoothstep(.001,.023,footprint);
    }
    diffuseColor.a*=sprig.a*smoothstep(.035,.29,angle);
  }else if(blade.y< -3.5){
    float rank=fract(-blade.y);
    float skin=texture2D(stone,vMapUv*vec2(1.,.37)).b;
    float gold=.47*rank+.26*skin+.27*vMapUv.y;
    vec3 ruby=mix(vec3(.67,.039,.019),vec3(.895,.376,.091),smoothstep(.48,.79,gold));
    ruby=mix(ruby,vec3(.23,.077,.03),smoothstep(.79,.891,vMapUv.y));
    diffuseColor.rgb*=mix(vec3(.097,.071,.034),ruby,smoothstep(.224,.321,vMapUv.y))*(.81+.52*skin);
  }else{
    vec2 uvBark=vMapUv;
    vec3 bark=texture2D(rind,uvBark).rgb;
    float grit=texture2D(rind,uvBark*vec2(3.,1.65)).g;
    float crust=texture2D(stone,uvBark*vec2(1.,.522)).b;
    relief=bark.g+.26*grit;
    bark=mix(bark,vec3(bark.g),.36)*(.99+1.5*grit);
    if(blade.y< -2.5){
      float ring=2.*length(uvBark-vec2(.51,.47))+.16*grit+.23*crust;
      float annulus=sin(53.*ring+3.*crust);
      vec3 cut=vec3(.159,.109,.069)*(.57+grit+crust+.11*annulus);
      bark=mix(cut,bark,smoothstep(.57,.77,ring));
      relief=.16*crust+.14*ring+.012*annulus;
    }else if(blade.y< -1.5){
      float chalk=1.-smoothstep(1.86,1.94,blade.z+.27*crust);
      chalk*=smoothstep(.071,.67,xaSeason.y+.34*xaSeason.x);
      bark=mix(bark,vec3(.74,.711,.641)*(.61+1.2*relief),chalk*.91);
    }else if(blade.y<-.5){
      // The exfoliating patches run around the limb. Move the
      // discontinuity of each projection under the other one.
      vec2 wrap=uvBark*vec2(.243,.341);
      vec2 offset=vec2(.648-.243*step(.5,uvBark.x),0.);
      float panel=texture2D(stone,wrap,.83).b;
      float rim=texture2D(stone,wrap+offset,.83).b;
      float pigment=mix(panel,rim,smoothstep(.317,.464,abs(uvBark.x-.5)))+.071*grit;
      vec3 light=mix(vec3(.283,.264,.169),vec3(.563,.526,.373),smoothstep(.548,.573,pigment));
      bark=mix(.72*bark+.072,light,smoothstep(.465,.496,pigment))*(.847+.67*relief);
      float scale=1.-smoothstep(.001,.014,abs(pigment-.487));
      bark*=1.-scale*.18;
      relief=relief*.4-.1*scale;
    }else{
      float mint=smoothstep(.607,.67,crust+.19*grit);
      bark=mix(bark,vec3(.28,.31,.226),.36*mint);
    }
    // Road crews renew the lime wash in the cold season. A summer
    // residue remains on the lower bark. Heights are in world metres.
    if(blade.w<1.5){
      float fresh=smoothstep(.04,.71,xaSeason.y+.45*xaSeason.x);
      float edge=1.-smoothstep(1.19,1.24,blade.w+.17*crust-.09*relief);
      float wear=smoothstep(.07,.36,relief+.24*crust);
      float coat=mix(.13+.63*wear,.91,fresh)*edge;
      vec3 chalk=vec3(.82,.811,.742)*(.43+.79*relief+.35*crust);
      bark=mix(bark,chalk,coat);
    }
    diffuseColor.rgb*=bark*(1.-sgWet*(.44-.4*relief));
  }
  diffuseColor.rgb*=blade.x;
`

const normal=/* glsl */`
  #include <normal_fragment_begin>
  if(blade.y>.5)normal=normalize(vNormal);
  else {
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 u=cross(dy,normal),v=cross(normal,dx);
    float det=dot(dx,u);
    float gain=.018*(1.-smoothstep(.018,.096,length(dx)+length(dy)));
    vec3 slope=dFdx(relief)*u+dFdy(relief)*v;
    slope*=gain*sign(det)/max(1.e-9,abs(det));
    normal=normalize(normal-slope*min(1.,.57/max(.001,length(slope))));
  }
`
const lighting=/* glsl */`
  if(blade.y>.5){
    vec3 sun=mat3(viewMatrix)*sgLightDir;
    vec3 eyeDir=normalize(vViewPosition);
    float through=max(0.,-dot(normal,sun));
    float rim=pow(max(0.,-dot(eyeDir,sun)),7.);
    float dew=pow(max(0.,dot(normal,normalize(eyeDir+sun))),21.);
    // Direct diffuse already includes the sun shadow. Use it to gate
    // the yellow-green glints on lit leaves, even on a shaded branch.
    float exposed=smoothstep(.009,.164,reflectedLight.directDiffuse.g);
    vec3 sunlit=vec3(1.24,1.16,.52)*reflectedLight.directDiffuse;
    float scatter=smoothstep(.073,.421,diffuseColor.g)*(.019+.104*max(0.,dot(normal,sun)));
    outgoingLight+=sgDay*exposed*(sunlit+vec3(.98,.96,.46)*(.094+.27*dew));
    // Light transmitted by the thin lamina reaches the underside
    // even when this spray casts its direct shadow on the next one.
    float veil=smoothstep(.11,.47,sgLightDir.y)*(1.-.73*exposed);
    float thin=smoothstep(.009,.086,diffuseColor.g);
    float sky=abs(dot(normal,mat3(viewMatrix)[1]));
    float soft=veil*(.156+.463*sgWet+.186*(1.-sgDirect));
    outgoingLight-=sgDay*(.49-soft)*reflectedLight.indirectDiffuse;
    outgoingLight+=sgDay*diffuseColor.rgb*(.032+soft*vec3(.86,.66,.27));
    outgoingLight+=sgDay*soft*vec3(.164,.145,.063)*thin*(.31+sky);
    outgoingLight+=sgDirect*sgDay*(vec3(1.17,.99,.47)*diffuseColor.rgb*(.23*through+.21*rim)
      +vec3(1.,.91,.34)*scatter+vec3(.91,1.,.86)*dew*(.012+.054*sgWet));
  }
  outgoingLight+=sgNight*vec3(.104,.051,.019)*diffuseColor.rgb*(1.-smoothstep(2.,8.,blade.z));
  #include <opaque_fragment>
`

// The compact beauty target can be single-sampled even when its canvas
// uses MSAA. Recheck the target when switching detail or taking a photo.
export function coverage(material){
  let canvasMSAA
  material.onBeforeRender=renderer=>{
    const target=renderer.getRenderTarget()
    const msaa=target?target.samples>0:(canvasMSAA??=renderer.getContext().getContextAttributes().antialias)
    if(msaa===material.alphaToCoverage)return
    material.alphaToCoverage=msaa
    material.blending=msaa?T.CustomBlending:T.NormalBlending
    if(msaa){
      // Covered samples must stay opaque when a photo includes the sky.
      material.blendSrc=T.OneFactor
      material.blendDst=T.ZeroFactor
      material.blendDstAlpha=T.OneMinusSrcAlphaFactor
    }
    material.needsUpdate=true
  }
  return material
}

export function materials(u,eye,ranges,near){
  const {leaves,bark,stone}=textures()
  const options={map:leaves,side:T.DoubleSide,alphaTest:.278}
  const material=coverage(new T.MeshLambertMaterial(options))
  const depth=new T.MeshDepthMaterial({...options,depthPacking:T.RGBADepthPacking})
  for(const target of [material,depth]){
    const shadow=target===depth
    target.customProgramCacheKey=()=>shadow?'xian-tree-shadow':'xian-tree'
    target.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{xaRaster:{value:720},xaMonth:{value:7}},u,{rind:{value:bark},stone:{value:stone},eye,ranges,first:{value:near?1:0}})
      const shared='varying vec4 blade; varying vec2 band;\n'
      s.vertexShader=shared+crownWeight+leafYear+orchardYear+'uniform vec3 eye; uniform vec2 ranges; uniform float first,skyTime,sgRain,xaRaster; attribute vec3 growth;\n'+
        s.vertexShader.replace('#include <begin_vertex>',vertex(shadow))
      if(!shadow)s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`
        #include <color_vertex>
        if(growth.z>.5){
          float kind=floor(growth.z)-1.;
          vColor.rgb*=foliage(kind,instanceMatrix[3].xyz);
        }
      `)
      s.fragmentShader=shared+faceDirection+crownDither+'uniform vec3 sgLightDir,xaSeason; uniform float sgNight,sgDay,sgWet,sgDirect; uniform sampler2D rind,stone;\n'+
        s.fragmentShader.replace('#include <map_fragment>',shadow?
          'if(blade.y>.5)diffuseColor.a*=step(.55,texture2D(map,vMapUv).a);':map)
        .replace('#include <alphatest_fragment>',`
          #include <alphatest_fragment>
          float pixel=treePixel();
          if(pixel<band.x||pixel>=band.y)discard;
        `)
      if(!shadow)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',normal)
        .replace('#include <opaque_fragment>',lighting)
    }
  }
  return {material,depth}
}
