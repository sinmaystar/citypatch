import * as T from 'three'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {depthPrelude,gather,surfaceLookup} from '../../../src/models/atmosphere/depth.js'
import {pavementFilm} from '../../../src/models/atmosphere/puddles.js'
import {plate} from '../../../src/models/materials/stone.js'
import {spill,lampFields} from './spill.js'
import {districtShadow,relief} from './district-shadow.js'
import {waterFilm} from './water.js'
import {colour} from './colour.js'
import {compactLighting,resolveEdges} from './compact.js'

const vertex=`
  varying vec2 coord;
  void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
`

// The final pass already needs mipmaps for bloom. Read the footprint
// of a 5 × 3 matrix in the four corners of the screen quad. A passing
// headlamp or a small patch of sky shouldn't close the aperture.
const meter=`
  varying vec2 coord;
  varying float sceneKey;
  uniform sampler2D beauty;
  void main(){
    coord=uv;
    gl_Position=vec4(position.xy,0.,1.);
    vec2 area=vec2(textureSize(beauty,0))/vec2(5.,3.);
    float level=max(0.,log2(min(area.x,area.y)));
    float stops=0.;
    for(int y=0;y<3;y++)for(int x=0;x<5;x++){
      vec2 cell=(vec2(x,y)+.5)/vec2(5.,3.);
      vec3 rgb=textureLod(beauty,cell,level).rgb;
      float l=dot(rgb,vec3(.2126,.7152,.0722));
      stops+=log2(clamp(l,.016,.42));
    }
    sceneKey=exp2(stops/15.);
  }
`

const contacts=`
  layout(location=0) out vec4 shaded;
  layout(location=1) out vec4 distanceLayer;
  ${atmosphereFields}
  ${depthPrelude}
  ${gather}
  ${lampFields}
  void main(){
    vec2 st=(floor(coord*dims)+.5)/dims;
    vec3 eye=viewPoint(st);
    float z=-eye.z;
    distanceLayer=vec4(z,.0,.0,1.);
    shaded=vec4(.0);
    if(z>118.)return;
    vec3 normal=eyeNormal(st,eye);
    float ao=z<87.?visibility(st,eye,normal,noise(gl_FragCoord.xy)):.0;
    vec3 light=vec3(0.);
    if(sgNight>.002){
      vec3 p=mat3(world)*eye+world[3].xyz;
      light=lampLight(p,mat3(world)*normal)*sgNight;
    }
    shaded=vec4(light,ao);
  }
`

const exposure=(compact,singleSample)=>`
  ${atmosphereFields}
  ${depthPrelude}
  ${colour}
  ${compact?'':relief}
  uniform sampler2D beauty;
  uniform float roof;
  ${compact?lampFields+compactLighting:surfaceLookup}
  ${singleSample?resolveEdges:''}
  float rainCeiling(vec2 point){
    return mix(roof,-10.,smoothstep(3.,9.,length(point-world[3].xz)));
  }
  ${pavementFilm}
  ${waterFilm}
  vec3 diffuser(float level){
    vec3 hot=textureLod(beauty,coord,level).rgb;
    float luminance=dot(hot,vec3(.216,.683,.101));
    return min(vec3(3.26),hot)*smoothstep(.82,.96,luminance*(1.+sgNight*5.7));
  }
  void main(){
    float z=zAt(coord);
    vec4 base=textureLod(beauty,coord,0.);
    vec3 color=max(vec3(.0),base.rgb);
    ${singleSample?'color=resolveEdges(color);':''}
    ${compact?'':'color=districtLight(color,z);'}
    if(z<118.){
      vec4 ambient=incidentLight(z)*(1.-smoothstep(86.,118.,z));
      vec3 diffuse=sqrt(min(vec3(.73),color))*.775+.081;
      color+=ambient.rgb*diffuse*.537;
      color*=mix(.367,1.,exp(-4.83*ambient.a));
    }
    if(sgWet>.01&&z<75.&&base.a>.087&&base.a<.81){
      vec3 eye=beam(coord)*z;
      vec3 ray=mat3(world)*eye;
      vec3 p=world[3].xyz+ray;
      vec3 n=mat3(world)*eyeNormal(coord,eye);
      color=wetSurface(color,p,n,ray,z);
    }
    if(z<338.&&surfaceWater(base.a))color=reflectedBank(color,z,base.a);
    color=streetscape(color,z);
    vec3 halo=diffuser(2.)*.47+diffuser(3.6)*.31+diffuser(5.1)*.22;
    color+=halo*(.042+sgNight*.235+sgRain*.069);
    float warm=smoothstep(-.07,.03,sgSolar.y)*(1.-smoothstep(.03,.33,sgSolar.y));
    color*=mix(vec3(1.),vec3(1.038,.992,.957),warm*(1.-sgOvercast));
    float lens=dot(coord-.5,coord-.5);
    color*=1.025-.218*lens;
    gl_FragColor=vec4(printColour(color),1.);
    #include <colorspace_fragment>
  }
`

function screen(quad,uniforms,fragmentShader,multiple=false){
  const scene=new T.Scene()
  const shader=new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:multiple?vertex.replace('varying','out'):meter,
    fragmentShader,glslVersion:multiple?T.GLSL3:null
  })
  scene.add(new T.Mesh(quad,shader))
  return scene
}

function optics(renderer,weather,cover,software,touch){
  const quad=new T.PlaneGeometry(2,2)
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
  const gl=renderer.getContext()
  const samples=touch?0:Math.min(software?2:4,...[gl.RGBA16F,gl.DEPTH_COMPONENT24].map(
    format=>gl.getInternalformatParameter(gl.RENDERBUFFER,format,gl.SAMPLES)[0]??0))
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:depth,samples})
  target.texture.generateMipmaps=true
  target.texture.minFilter=T.LinearMipmapLinearFilter
  const shade=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,count:2,depthBuffer:false,
    minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  shade.textures[1].format=T.RedFormat
  const u={...weather,
    dims:{value:new T.Vector2()},clip:{value:new T.Vector2()},focal:{value:1},
    world:{value:new T.Matrix4()},depth:{value:depth},beauty:{value:target.texture},
    shadeDim:{value:new T.Vector2()},softLight:{value:shade.textures[0]},
    softDepth:{value:shade.textures[1]},grit:{value:plate('rock')},roof:cover
  }
  const shadows=districtShadow(renderer,u,software,touch)
  const field=spill(renderer,u)
  const contact=screen(quad,u,contacts,true)
  const finish=screen(quad,u,exposure(false,!samples)),simple=screen(quad,u,exposure(true,true))
  return function paint(scene,eye){
    const full=renderer.shadowMap.enabled
    if(full)shadows(scene,eye)
    renderer.getDrawingBufferSize(u.dims.value)
    const {x:w,y:h}=u.dims.value
    const sampleCount=full?samples:0
    if(target.samples!==sampleCount){
      target.dispose()
      target.samples=sampleCount
    }
    target.setSize(w,h)
    u.clip.value.set(eye.near,eye.far)
    u.focal.value=h*.5*eye.projectionMatrix.elements[5]
    renderer.setRenderTarget(target)
    renderer.render(scene,eye)
    u.world.value.copy(eye.matrixWorld)
    if(u.sgNight.value>.002)field(scene,eye)
    if(full){
      const a=Math.ceil(w*.5),b=Math.ceil(h*.5)
      u.shadeDim.value.set(a,b)
      shade.setSize(a,b)
      renderer.setRenderTarget(shade)
      renderer.render(contact,camera)
    }else shade.setSize(1,1)
    renderer.setRenderTarget(null)
    renderer.render(full?finish:simple,camera)
  }
}

export function pipeline(renderer,weather,cover,software,touch){
  let render
  return function paint(scene,eye){
    if(renderer.getRenderTarget()||!renderer.extensions.has('EXT_color_buffer_float')){
      renderer.render(scene,eye)
      return
    }
    render??=optics(renderer,weather,cover,software,touch)
    const reset=renderer.info.autoReset
    if(reset){
      renderer.info.autoReset=false
      renderer.info.reset()
    }
    try{
      render(scene,eye)
    }finally{
      renderer.info.autoReset=reset
      if(renderer.getRenderTarget())renderer.setRenderTarget(null)
    }
  }
}
