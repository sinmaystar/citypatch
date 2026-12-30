import {BufferAttribute,MeshLambertMaterial,DoubleSide} from 'three'
import {CityKit} from '../../../src/models/structures/kit.js'
import {plate} from '../../../src/models/materials/stone.js'

const finishes=new WeakMap()
const vertex='varying vec4 girder;\n'
const fragment=`
  float steelShade=0.;
  float profile=abs(girder.z);
  if(profile>1.5){
    float d=girder.x,v=girder.y;
    float fade=1.-smoothstep(.018,.26,fwidth(v));
    float dirt=texture2D(steelGrain,vec2(.174*d,.749*v),.59).b-.5;
    float groove=texture2D(steelGrain,vec2(.141*d,7.345*v),.61).b-.5;
    float phase=fract(d/9.+.5);
    float joint=1.-smoothstep(.0005,.0021,abs(phase-.5));
    float facing=clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.);
    float frost=pow(facing,4.);
    if(profile<2.5){
      float side=abs(v-.165);
      float scuff=1.-smoothstep(.053,.133,side+.122*groove);
      float rim=1.-smoothstep(.012,.024,.165-side);
      float polished=(.48+.52*scuff)*(1.+dirt*.66+groove*.45);
      diffuseColor.rgb*=.71+.43*polished;
      diffuseColor.rgb*=1.+.31*rim*fade-.65*joint;
      diffuseColor.rgb+=vec3(.023,.024,.027)*frost*polished*(.32+1.42*sgWet);
    }else if(profile<3.5){
      float overhang=exp(-max(0.,v+.058)*8.);
      float occluded=smoothstep(.03,.57,v);
      float wet=texture2D(steelGrain,vec2(d*2.177,.13*v),.31).b-.5;
      diffuseColor.rgb*=1.-.459*overhang-.383*occluded-.226*sgWet;
      diffuseColor.rgb*=1.+.54*wet+.327*dirt-.237*joint;
      steelShade=occluded*.73;
    }else{
      float slat=abs(fract(d*5.73)-.5);
      float fadeSlat=1.-smoothstep(.038,.137,fwidth(d));
      float seam=(1.-smoothstep(.036,.087,slat))*fadeSlat;
      diffuseColor.rgb*=.881+.514*dirt-.445*seam-.33*joint;
    }
  }else if(profile>.5){
    float x=girder.x,h=girder.y;
    float lower=girder.w-h;
    float cell=fract(x);
    float edge=min(cell,1.-cell);
    vec2 footprint=max(fwidth(girder.xy),vec2(.002));
    float aa=min(.5,.68*footprint.x);
    float seam=1.-smoothstep(.014-aa,.014+aa,edge);
    float rust=texture2D(steelGrain,vec2(x*.346,h*.049),.63).b-.5;
    float zinc=texture2D(steelGrain,vec2(x*.63,h*.51),.92).b-.5;
    float drip=clamp(.202+.425*rust+.165*zinc,.06,.46);
    diffuseColor.rgb*=1.+rust*.279+zinc*.158;
    diffuseColor.rgb*=1.-drip*(1.-smoothstep(.02,.145,edge))-.119*seam;
    diffuseColor.rgb*=1.-.223*exp(-abs(h-.72)*12.)-.31*exp(-lower*5.);
    diffuseColor.rgb*=vec3(.844,.862,.928)+smoothstep(.064,1.01,h)*vec3(.161,.148,.107);
    // Project a stiffener onto its own panel. Limit the length by
    // both its projection from the web and the height of the flange.
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec2 forward=girder.z*vec2(n.z,-n.x);
    float lateral=max(.055,dot(n.xz,sgLightDir.xz));
    float along=dot(forward,sgLightDir.xz);
    float away=along>0.?1.-cell:cell;
    float rise=max(.012,sgLightDir.y);
    float reach=min(.152/lateral,max(0.,h-.118)/rise);
    float penumbra=max(.008,aa);
    float projected=1.-smoothstep(-penumbra,penumbra,away-reach*abs(along));
    float crossbar=h-.726;
    float height=.161*rise/lateral;
    float web=max(.013,footprint.y*.74);
    float band=smoothstep(-web,web,crossbar)*(1.-smoothstep(height-web,height+web,crossbar));
    float lip=1.-smoothstep(-web,web,h-.103-.181*rise/lateral);
    // Once the metre-spaced ribs are smaller than a pixel, integrate
    // the shaded proportion instead of flashing between light and dark.
    float distanceFade=smoothstep(.154,.771,footprint.x);
    float average=clamp(reach*abs(along),0.,1.);
    float ribs=mix(projected,average,distanceFade);
    float shadow=max(max(lip,band),ribs);
    float sun=sgDirect*sgDay;
    steelShade=shadow;
    float detail=1.-distanceFade;
    float side=1.-smoothstep(.18,.53,lateral);
    diffuseColor.rgb*=1.-(.132+.448*sun+.268*side*sun)*shadow;
    diffuseColor.rgb*=1.+detail*sun*(1.-shadow)*vec3(.599,.518,.281);
    diffuseColor.rgb*=1.-.273*sun*side;
    diffuseColor.rgb*=1.-.17*sgWet;
  }
`

function steel(u){
  if(finishes.has(u))return finishes.get(u)
  const m=new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
  m.customProgramCacheKey=()=>'xian-steel-web'
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,{steelGrain:{value:plate('rock')}})
    s.vertexShader='attribute vec4 plating;'+vertex+s.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n girder=plating;')
    s.fragmentShader=vertex+'uniform sampler2D steelGrain;uniform vec3 sgLightDir;uniform float sgWet,sgDirect,sgDay;\n'+s.fragmentShader
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+fragment)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        reflectedLight.directDiffuse*=1.-.968*steelShade;
      `)
  }
  finishes.set(u,m)
  return m
}

// Use the existing bridge batch. Plain slabs in a mixed tile retain
// the original vertex colours and get a zero side flag.
export class Decks extends CityKit{
  webs=[]
  track(a,b,side,near,far,end=near){
    this.webs.push([this.p.length/3,a,b,near,end,side,far])
  }
  plate(x,y,start,end,side){
    this.webs.push([this.p.length/3,x,y,start,end,side])
  }
  draw(root,u,cast){
    const name='Bridge decks and guard rails'
    if(!this.webs.length)return this.put(root,name,cast)
    const mesh=this.put(root,name,cast,steel(u))
    const p=new Float32Array(this.p.length/3*4)
    for(const [i,x,y,a,b,s,v] of this.webs){
      if(v!=null)p.set([x,a,s,0,y,b,s,0,y,v,s,0,x,v,s,0],i*4)
      else p.set([x,-.095,s,a,y,-.095,s,b,y,b,s,b,x,a,s,a],i*4)
    }
    mesh.geometry.setAttribute('plating',new BufferAttribute(p,4))
    return mesh
  }
}
