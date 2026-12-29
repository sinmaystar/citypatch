import {MeshLambertMaterial,DoubleSide,Uint8BufferAttribute} from 'three'
import {CityKit} from '../../../src/models/structures/kit.js'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'

const shaders=new WeakMap()

const axis='varying vec3 railGround,railSection;'
const fields=`
  ${axis}
  uniform sampler2D xaChips,xaFine;
  uniform vec4 xaNose,xaRear;
  float shadeOnRail(vec2 p,vec4 line){
    vec2 delta=line.zw-line.xy;
    float t=clamp(dot(p-line.xy,delta)/max(.1,dot(delta,delta)),0.,1.);
    float d=length(p-(line.xy+delta*t));
    return 1.-smoothstep(.68,2.396,d);
  }
`

const surface=`
  #include <color_fragment>
  vec2 point=railGround.xz;
  vec3 grain=texture2D(xaFine,point*.234).rgb-.5;
  vec3 chip=texture2D(xaChips,point*1.061).rgb-.5;
  float part=railSection.z;
  vec2 panel=railSection.xy-.5;
  float dust=1.-step(.5,part);
  float oxide=clamp(.89+grain.b*1.82+chip.b*1.22,.32,1.29);
  float gravel=clamp(.85+chip.g*2.17+grain.g*2.6,.21,1.41);
  float contact=max(shadeOnRail(point,xaNose),shadeOnRail(point,xaRear));
  float wet=1.-sgWet*.211;
  float shade=wet*(1.-.821*contact);
  if(part==1.){
    float lip=smoothstep(.301,.463,abs(panel.y));
    diffuseColor.rgb=mix(vec3(.348,.352,.326),diffuseColor.rgb,lip);
    totalEmissiveRadiance+=sgAir*.17*(1.-lip)*shade;
  }else if(part==3.){
    float seat=abs(panel.y)*2.3-.7175;
    float pad=1.-smoothstep(.136,.165,abs(seat));
    float bolt=1.-smoothstep(.026,.049,length(vec2(abs(seat)-.113,panel.x*.191)));
    float rim=max(abs(panel.x),abs(panel.y));
    float bevel=.82+.18*(1.-smoothstep(.29,.49,rim));
    diffuseColor.rgb*=bevel*(1.-.65*pad);
    diffuseColor.rgb+=vec3(.095,.064,.047)*bolt;
  }
  diffuseColor.rgb*=mix(oxide,gravel,dust)*shade;
  totalEmissiveRadiance+=diffuseColor.rgb*vec3(.126,.098,.061)*sgNight;
`

function trackFinish(u){
  if(shaders.has(u))return shaders.get(u)
  const mat=new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
  mat.customProgramCacheKey=()=> 'xian-track-bed'
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,{xaChips:{value:plate('rock')},xaFine:{value:plate('asphalt')}})
    s.vertexShader=axis+' attribute vec3 trackStrip;\n'+s.vertexShader
      .replace('#include <begin_vertex>','#include <begin_vertex>\nrailGround=position;railSection=trackStrip;')
    s.fragmentShader=atmosphereFields+fields+s.fragmentShader
      .replace('#include <color_fragment>',surface)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(normal+mat3(viewMatrix)*vec3(chip.x,0.,chip.y)*.82*dust);
      `)
  }
  shaders.set(u,mat)
  return mat
}

export class Ballast extends CityKit{
  sections=[]
  strip(kind,color,a,b,c,d){
    this.face(color,a,b,c,d)
    this.sections.push(0,0,kind,1,0,kind,1,1,kind,0,1,kind)
  }
  draw(root,u){
    const obj=this.put(root,'Ballast, sleepers and rail heads',false,trackFinish(u))
    if(obj)obj.geometry.setAttribute('trackStrip',new Uint8BufferAttribute(this.sections,3))
  }
}
