import {DoubleSide,ShaderMaterial,Vector2,Vector3,Vector4} from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields,skyCurve} from '../../../src/models/atmosphere/weather.js'
import {polishedGlass} from '../render/water.js'
import {haze} from '../terrain/outlook.js'
import {Masonry} from '../heritage/mesh.js'
import {frame} from '../zhonglou/architecture.js'
import {M} from '../mall/material.js'
import {terrace} from './decks.js'

const vertexShader=`
  varying vec3 wp;
  void main(){
    wp=position;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }
`

const fragmentShader=`
  ${atmosphereFields}
  ${skyCurve}
  ${haze}
  varying vec3 wp;
  uniform vec3 tower;
  uniform vec4 storeys[7];
  uniform vec2 cap[SECTIONS];
  uniform sampler2D skyPlate,rock;

  // West and south facades are both visible. Intersect the two front
  // planes of each receding storey, not a billboard facing the camera.
  vec3 daylight(vec3 ray,vec3 sky,float blur){
    if(ray.x<.29||ray.z>-.28||ray.y<.001)return sky;
    vec3 a=wp-tower;
    float axis=-dot(a.xz,ray.xz)/dot(ray.xz,ray.xz);
    vec3 centre=a+axis*ray;
    if(length(centre.xz)>19.||centre.y>66.)return sky;
    vec2 inv=1./ray.xz;
    for(int i=0;i<7;i++){
      vec4 layer=storeys[i];
      float radius=layer.y;
      vec2 front=(vec2(-radius,radius)-a.xz)*inv;
      float near=max(front.x,front.y);
      vec3 hit=a+near*ray;
      float h=hit.y-layer.x;
      float outward=front.x>front.y?hit.z:hit.x;
      float lip=smoothstep(layer.z,layer.z+1.25,h);
      float w=radius+.64*lip;
      if(h<-.09||h>=layer.w-layer.x||abs(outward)>w+blur)continue;
      vec3 n=front.x>front.y?vec3(-1.,0.,0.):vec3(0.,0.,1.);
      float sun=max(.0,dot(n,sgSolar))*sgDirect;
      float port=length(vec2(outward,max(.0,h-1.94+.1*float(i))));
      float opening=1.-smoothstep(.84-.046*float(i)-blur,1.07-.046*float(i)+blur,port);
      float ledge=smoothstep(layer.z-.34,layer.z+.25,h)*(1.-smoothstep(layer.z+1.49,layer.z+2.12,h));
      float noise=textureLod(rock,vec2(outward,h)*.173,1.4).b-.5;
      float joints=abs(fract((abs(outward)-1.59)/(w*.358))-.5);
      float column=smoothstep(.36,.47,joints);
      float tile=1.-.53*ledge-.12*column-.137*lip+noise*.75;
      float side=front.x>front.y?.82:1.;
      vec3 shade=vec3(.501,.314,.211)*(.63*sgDay*side+sun*.781);
      vec3 halogen=vec3(1.062,.412,.136)*sgNight*(.467+.218*exp(-h*.71));
      vec3 wall=tile*(shade+halogen);
      wall=mix(wall,vec3(.016,.009,.003)+sgNight*vec3(1.47,.715,.144),opening);
      wall=airColor(wall,hit+tower,near);
      return mix(wall,sky,smoothstep(w-blur,w+blur,abs(outward)));
    }
    if(centre.y<cap[0].x-.68)return sky;
    for(int j=1;j<SECTIONS;j++){
      vec2 low=cap[j-1],high=cap[j];
      if(centre.y>high.x)continue;
      float radius=mix(low.y,high.y,clamp((centre.y-low.x)/(high.x-low.x),0.,1.));
      float d=length(centre.xz);
      vec3 brick=sgDay*vec3(.233,.126,.082)+sgNight*vec3(.495,.207,.073);
      return mix(brick,sky,smoothstep(radius-blur,radius+blur,d));
    }
    return sky;
  }

  void main(){
    vec3 eye=normalize(wp-cameraPosition);
    vec3 ray=vec3(eye.x,abs(eye.y),eye.z);
    float blur=clamp(length(fwidth(ray))*76.,.057,.91);
    vec2 uv=vec2(atan(ray.x,-ray.z)*.15915494+1.033+sgTime*.000047,asin(clamp(ray.y,.0,1.))*.63662);
    vec3 sky=seasonalSky(ray,textureLod(skyPlate,uv,1.68).rgb);
    vec3 image=daylight(ray,sky,blur);
    vec3 tint=vec3(.033,.049,.056)*(.223+.77*sgDay);
    float fresnel=.122+.862*pow(1.-ray.y,2.21);
    vec3 colour=mix(tint,image*vec3(.898,.876,.89),fresnel);
    vec2 plane=(wp.xz-vec2(1395.38,4679.7))/1.5;
    vec2 span=max(fwidth(plane),vec2(.0001));
    vec2 delta=fract(plane+.5)-.5;
    // Integrate the black gasket across the pixel. Leaving geometric
    // gaps here also corrupts the reflection tag under multisampling.
    vec2 opacity=clamp((min(vec2(.004),delta+.5*span)-
      max(vec2(-.004),delta-.5*span))/span,0.,1.);
    colour=mix(colour,tint*.371,max(opacity.x,opacity.y)*.87);
    gl_FragColor=vec4(airColor(colour,wp,length(wp-cameraPosition)),1.);
    #ifndef TONE_MAPPING
      gl_FragColor.a=${polishedGlass};
    #endif
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

const cache=new WeakMap()
function glass(data,uniforms){
  if(cache.has(uniforms))return cache.get(uniforms)
  const tower=data.heritage.find(f=>f.id==='great')
  const cap=tower.crown.concat(tower.finial.slice(1)).map(a=>new Vector2(...a))
  const storeys=tower.sections.map(({y,r,h,top})=>new Vector4(y,r,h,top))
  const m=new ShaderMaterial({
    uniforms:{...uniforms,
      tower:{value:new Vector3(tower.x,tower.y,tower.z)},storeys:{value:storeys},cap:{value:cap},
      rock:{value:plate('rock')},skyPlate:{value:plate('sky')}},
    defines:{SECTIONS:cap.length},side:DoubleSide,vertexShader,fragmentShader
  })
  cache.set(uniforms,m)
  return m
}

export function overlook(root,data,batch,uniforms){
  const panels=new Masonry(batch.level)
  const m=frame(batch,1395.38,terrace,4679.7)
  const s=frame(panels,1395.38,terrace,4679.7)
  m.floor(-.059,-.059,9.059,10.559,.012,M.charcoal)
  s.floor(0,0,9,10.5,.018,M.alloy)
  const mirror=panels.mesh(glass(data,uniforms))
  mirror.name='Joy City / Dayan overlook'
  mirror.castShadow=mirror.receiveShadow=false
  root.add(mirror)
}
