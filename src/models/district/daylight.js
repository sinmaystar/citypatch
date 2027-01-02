import {Reflector} from 'three/addons/objects/Reflector.js'
import {windSpectrum,slopes} from '../materials/wind.js'
import * as T from 'three'
import {plate} from '../materials/stone.js'
import {quayLevel} from '../../engine/quay.js'
import {V} from '../../engine/math.js'

export const skySample=`
  uniform sampler2D skyMap;
  uniform float skyTime;
  vec3 skyLight(vec3 ray){
    float h=max(0.,ray.y);
    vec2 uv=vec2(atan(ray.x,-ray.z)*.159154943+1.035,
      asin(clamp(h,0.,1.))*.63661977);
    uv.x+=skyTime*.000064*smoothstep(0.,.24,h);
    vec2 gradX=dFdx(uv),gradY=dFdy(uv);
    gradX.x-=round(gradX.x);
    gradY.x-=round(gradY.x);
    vec3 cloud=textureGrad(skyMap,uv,gradX,gradY).rgb;
    return mix(vec3(.65,.8,.9),cloud*1.37,smoothstep(-.05,.14,ray.y));
  }
`
const encode=`
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
`

function water(scene,uniforms,plan,reflect){
  const {west,east,north,south}=plan.bounds
  // At a level, low eye, a city-wide triangle can collapse to a fraction
  // of a pixel at the horizon and cover the cockpit on software WebGL.
  const segments=plan.data?32:1
  const tile=new T.PlaneGeometry(east-west+3800,south-north+3800,segments,segments)
  const shader={
    uniforms:Reflector.ReflectorShader.uniforms,
    vertexShader:`varying vec3 pos;
      uniform mat4 textureMatrix;
      varying vec4 projected;
      void main(){
        pos=(modelMatrix*vec4(position,1.)).xyz;
        projected=textureMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:skySample+'uniform sampler2D windField;\n'+slopes+`
      varying vec3 pos;
      varying vec4 projected;
      uniform sampler2D tDiffuse;
      uniform float reflection;
      uniform vec4 shore;
      uniform float surveySea;
      uniform vec3 sgLightDir;
      void main(){
        vec2 p=pos.xz;
        float reach=length(pos-cameraPosition);
        float crest;
        vec2 d=slopes(p,skyTime,crest);
        // Projected filtering in the shared spectrum attenuates ripples.
        // Keep long waves visible across the fairway on glancing views.
        vec4 swell=texture2D(windField,p*.0086+vec2(.004,-.008)*skyTime)-.502;
        d=d*.73+(swell.xy+.39*swell.zw)*.24;
        vec3 normal=normalize(vec3(-d.x,1.,-d.y));
        vec3 eye=normalize(cameraPosition-pos);
        vec3 ref=reflect(-eye,normal);
        vec3 sky=skyLight(ref);
        if(reflection>.0){
          vec2 q=projected.xy/max(projected.w,.001);
          q+=vec2(d.x*.049,d.y*.185)*(.35+.65*smoothstep(2.,15.,reach));
          vec2 edge=min(q,1.-q);
          float inside=smoothstep(.001,.066,min(edge.x,edge.y));
          sky=mix(sky,texture2D(tDiffuse,clamp(q,.001,.999)).rgb,reflection*inside);
        }
        float edge=max(max(shore.x-p.x,p.x-shore.y),max(shore.z-p.y,p.y-shore.w));
        if(surveySea>.5)edge=42.;
        float first=smoothstep(0.,2.,edge);
        float fresnel=.046+.922*pow(1.-clamp(dot(normal,eye),0.,1.),4.2);
        vec3 body=mix(vec3(.013,.22,.19),vec3(.014,.108,.14),smoothstep(1.,57.,edge));
        vec3 color=mix(body*(.96+crest*.16),sky*.68,fresnel);
        float shine=max(0.,dot(ref,sgLightDir));
        color+=vec3(1.,.87,.61)*(2.1*pow(shine,420.)+.25*pow(shine,67.));
        color*=.48+.52*first;
        color+=.41*(1.-smoothstep(.33,.52,edge+dot(d,vec2(.9,1.))));
        gl_FragColor=vec4(mix(color,vec3(.585,.74,.808),mix(smoothstep(40.,700.,reach),smoothstep(750.,7200.,reach),surveySea)),1.);
        `+encode+'}'
  }
  const sea=reflect?new Reflector(tile,{textureWidth:680,textureHeight:408,multisample:0,shader}):
    new T.Mesh(tile,new T.ShaderMaterial({...shader,uniforms:T.UniformsUtils.clone(shader.uniforms)}))
  if(!reflect)sea.material.uniforms.textureMatrix.value=new T.Matrix4()
  const reflection={value:0}
  Object.assign(sea.material.uniforms,uniforms,{
    reflection,windField:{value:windSpectrum()},surveySea:{value:plan.data?1:0},
    shore:{value:new T.Vector4(west,east,north,south)}
  })
  sea.rotation.x=-Math.PI/2
  sea.position.set((west+east)/2,plan.data?0:quayLevel,(north+south)/2)
  sea.frustumCulled=false
  scene.add(sea)
  if(!reflect)return
  // Reflect only the main eye near navigable water. A second scene pass
  // from inside an actual wing mirror is wasteful and feeds stale UVs.
  const capture=sea.onBeforeRender
  sea.onBeforeRender=function(renderer,scene,camera){
    reflection.value=0
    if(renderer.getRenderTarget())return
    const {x,y,z}=camera.position
    if(y<=sea.position.y||y>150)return
    let nearest=Infinity
    for(const r of [0,12,32,64,96]){
      for(let i=0;i<(r?10:1);i++){
        const a=i*Math.PI*.2,u=x+Math.sin(a)*r,v=z+Math.cos(a)*r
        if(plan.land(u,v)<sea.position.y-.18){nearest=r;break}
      }
      if(Number.isFinite(nearest))break
    }
    if(!Number.isFinite(nearest))return
    capture.call(this,renderer,scene,camera)
    reflection.value=.94*(1-T.MathUtils.smoothstep(y,55,150))*(1-T.MathUtils.smoothstep(nearest,33,112))
  }
}

export function daylight(scene,renderer,plan,lightweight,software=false){
  const direction=V(-.64,.865,.62).normalize()
  const skyMap=plate('sky')
  skyMap.colorSpace=T.SRGBColorSpace
  const uniforms={skyMap:{value:skyMap},skyTime:{value:0},sgLightDir:{value:direction},
    sgRain:{value:0},sgWet:{value:.08},sgDay:{value:1},sgNight:{value:0},sgDirect:{value:.86}}
  const dome=new T.Mesh(new T.SphereGeometry(1180,50,30),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 direction;
      void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:skySample+`varying vec3 direction;
      void main(){gl_FragColor=vec4(skyLight(normalize(direction)),1.);
      `+encode+'}'
  }))
  dome.renderOrder=-2
  dome.frustumCulled=false
  scene.add(dome)
  water(scene,uniforms,plan,!lightweight&&!software&&renderer.extensions.has('EXT_color_buffer_float'))
  const sun=new T.DirectionalLight(0xffedd7,3.34)
  const fill=new T.HemisphereLight(0xc3deff,0xd2b898,1.13)
  scene.add(sun,sun.target,fill)
  scene.fog=new T.FogExp2(0xc2d5dd,plan.data?(software?.00054:.000261):.00391)
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.01
  renderer.shadowMap.enabled=!software
  renderer.shadowMap.type=T.PCFShadowMap
  sun.castShadow=!software
  const extent=lightweight?25:34,res=lightweight?1536:3072
  const shadow=sun.shadow
  Object.assign(shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:1,far:270})
  shadow.camera.updateProjectionMatrix()
  shadow.mapSize.set(res,res)
  shadow.bias=-.000047
  shadow.normalBias=.014
  shadow.radius=1.66
  const right=V(0,1,0).cross(direction).normalize(),up=direction.clone().cross(right).normalize()
  const pixels=2*extent/res
  function update(t,camera,player){
    dome.position.copy(camera.position)
    uniforms.skyTime.value=t
    // Anchor the map in light space, so crossing a tile never slides shadows
    // along the trim or across a textured court.
    sun.target.position.copy(player)
    for(const axis of [right,up]){
      const offset=player.dot(axis)
      sun.target.position.addScaledVector(axis,Math.round(offset/pixels)*pixels-offset)
    }
    sun.position.copy(sun.target.position).addScaledVector(direction,123)
  }
  function environment(){
    const c=document.createElement('canvas')
    c.width=1024;c.height=512
    const ctx=c.getContext('2d')
    ctx.drawImage(skyMap.image,0,0,1024,256)
    const ramp=ctx.createLinearGradient(0,256,0,512)
    ramp.addColorStop(0,'#a2bbca')
    ramp.addColorStop(.13,'#5d787c')
    ramp.addColorStop(1,'#786759')
    ctx.fillStyle=ramp;ctx.fillRect(0,256,1024,256)
    const texture=new T.CanvasTexture(c)
    texture.mapping=T.EquirectangularReflectionMapping
    texture.colorSpace=T.SRGBColorSpace
    scene.environment=texture
    scene.environmentIntensity=.3
    scene.environmentRotation.y=.22
  }
  return {uniforms,update,environment}
}
