import {CanvasTexture,DoubleSide,MeshBasicMaterial,SRGBColorSpace} from 'three'
import {paint} from '../heritage/finishes.js'
import {signs} from './art.js'

const row=(layer,a,b)=>({p:paint(0xffffff,0,layer),uv:[0,1-b/1024,1,1-a/1024]})
export const artwork={
  display:row(1,1,575),
  gold:row(2,588,822),
  rim:row(3,588,822),
  grocer:row(4,834,1022)
}

let texture
const cache=new WeakMap()
export function signage(u){
  if(cache.has(u))return cache.get(u)
  const mat=new MeshBasicMaterial({side:DoubleSide})
  mat.customProgramCacheKey=()=> 'Xiaozhai LED panel and raised lettering'
  mat.onBeforeCompile=s=>{
    if(!texture){
      texture=new CanvasTexture(signs())
      texture.colorSpace=SRGBColorSpace
      texture.anisotropy=8
    }
    s.uniforms.xzPoster={value:texture}
    s.uniforms.xzNight=u.sgNight
    const decl='varying vec3 xzPanel;\n'
    s.vertexShader=decl+'attribute vec4 inlay;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      xzPanel=vec3(uv,inlay.x);
    `)
    s.fragmentShader=decl+'uniform sampler2D xzPoster; uniform float xzNight;\n'+
      s.fragmentShader.replace('#include <color_fragment>',`
        vec4 ink=texture2D(xzPoster,xzPanel.xy);
        if(ink.a<.336)discard;
        float mode=xzPanel.z;
        if(mode<1.5){
          float fade=1.-smoothstep(.0011,.0037,fwidth(xzPanel.y));
          float stripe=.84+.18*sin(1456.*xzPanel.y);
          diffuseColor.rgb=ink.rgb*mix(.855,1.77,xzNight)*mix(1.,stripe,fade);
        }else if(mode<2.5){
          diffuseColor.rgb=ink.rgb*vec3(.932,.812,.628)*mix(.816,1.282,xzNight);
        }else if(mode<3.5){
          diffuseColor.rgb=vec3(.061,.034,.016);
        }else{
          diffuseColor.rgb=ink.rgb*mix(1.036,1.52,xzNight);
        }
      `)
  }
  cache.set(u,mat)
  return mat
}
