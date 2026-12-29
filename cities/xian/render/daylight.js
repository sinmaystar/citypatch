import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {weather} from '../../../src/models/atmosphere/weather.js'
import {cloudField} from '../../../src/models/atmosphere/cloudshade.js'
import {clouds} from '../../../src/models/atmosphere/clouds.js'
import {rain} from '../../../src/models/atmosphere/rain.js'
import {pipeline} from './optics.js'
import {season} from './climate.js'
import {streetLife} from '../life/view.js'
import {railTraffic} from '../trains/view.js'

function skyDome(scene,skyMap,u){
  const sky=new T.Mesh(new T.SphereGeometry(2400,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{...u,skyMap:{value:skyMap}},
    vertexShader:`varying vec3 viewRay;
      void main(){
        viewRay=position;
        vec4 clip=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position=clip.xyww;
      }`,
    fragmentShader:`varying vec3 viewRay;
      uniform sampler2D skyMap;
      ${clouds}
      void main(){
        vec3 d=normalize(viewRay);
        float h=max(0.,d.y);
        float angle=atan(d.x,-d.z)*.159154943+1.033;
        float lat=asin(clamp(h,0.,1.))*.63661977;
        vec2 uv=vec2(angle+sgTime*.000047*smoothstep(.015,.38,h),lat);
        vec2 dx=dFdx(uv),dy=dFdy(uv);
        dx.x-=round(dx.x);dy.x-=round(dy.x);
        vec3 photo=textureGrad(skyMap,uv,dx,dy).rgb;
        float cover=smoothstep(.027,.56,photo.r-.19*photo.b);
        vec3 sky=seasonalSky(d,photo*vec3(.93,.965,1.065));
        sky=moonGlow(ceiling(sky,d),d,cover);
        sky=mix(sgAir,sky,smoothstep(-.01,.046,d.y));
        gl_FragColor=vec4(sky,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }))
  sky.name='Guanzhong sky'
  sky.renderOrder=-8
  sky.frustumCulled=false
  scene.add(sky)
  return sky
}

function reflectedSky(scene,image){
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=256
  const c=canvas.getContext('2d')
  c.drawImage(image,0,0,512,128)
  const ramp=c.createLinearGradient(0,128,0,256)
  ramp.addColorStop(0,'#a4b0bc')
  ramp.addColorStop(.18,'#7e8278')
  ramp.addColorStop(1,'#554c42')
  c.fillStyle=ramp
  c.fillRect(0,128,512,128)
  const map=new T.CanvasTexture(canvas)
  map.mapping=T.EquirectangularReflectionMapping
  map.colorSpace=T.SRGBColorSpace
  scene.environment=map
  scene.environmentRotation.y=.207
}

export function daylight(scene,renderer,map,touch,software){
  // Road shaders compile after World.load has awaited the surface library.
  plate('asphalt')
  plate('rock')
  const skyMap=plate('sky')
  skyMap.colorSpace=T.SRGBColorSpace
  const sun=new T.DirectionalLight(),fill=new T.HemisphereLight()
  scene.fog=new T.FogExp2(0xc4d1dc,.00032)
  scene.add(sun,sun.target,fill)
  const state=map.weather=weather(scene,fill,sun,season)
  const u=state.uniforms
  u.airMass={value:cloudField()}
  u.skyTime=u.sgTime
  u.compact={value:software}
  u.xaHeightAGL={value:0}
  u.xaTreeLimit={value:software||touch?1060:1990}
  const residents=streetLife(scene,map.data,u,software||touch)
  const trains=railTraffic(scene,map.data,u)
  const sky=skyDome(scene,skyMap,u)
  const cover={value:-1}
  const wet=rain(scene,{...u,cover},'uniform float cover; float rainCeiling(vec2 p){return cover;}',software?6144:16384)
  renderer.toneMapping=T.LinearToneMapping
  renderer.toneMappingExposure=1
  renderer.shadowMap.enabled=!software
  renderer.shadowMap.type=T.PCFShadowMap
  sun.castShadow=true
  const extent=touch?40:67
  const size=touch||software?1536:3072
  const shadow=sun.shadow
  shadow.mapSize.set(size,size)
  Object.assign(shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:1,far:580})
  shadow.camera.updateProjectionMatrix()
  shadow.bias=-.000052
  shadow.normalBias=.023
  shadow.radius=1.63
  const axis=new T.Vector3(),up=new T.Vector3()
  const texel=2*extent/size
  const local=new T.Vector3()
  const direction=u.sgLightDir.value
  let previous=0
  function illuminate(t){
    state.update(t,local)
    const morning=Math.exp(-.5*((state.hour-6.87)/.78)**2)
    const height=Math.max(0,local.y)
    const density=(.00031+.000054*state.night+.000155*state.cover+.00093*state.rain+.00031*morning)
    scene.fog.density=u.sgHaze.value=density/(1+height*.00206)
    fill.intensity+=.348*state.night
    fill.intensity*=1+.098*state.day
    sun.intensity*=.944
  }
  map.clock={
    read:state.read,
    write(patch){state.set(patch);illuminate(previous);return true}
  }
  function update(t,camera,p){
    previous=t
    const ground=map.land(p.x,p.z)
    local.copy(p)
    local.y-=ground
    u.xaHeightAGL.value=Math.max(0,local.y)
    illuminate(t)
    trains(t,p)
    residents.update(t,camera,p)
    sky.position.copy(camera.position)
    const anchor=sun.target.position.copy(p)
    axis.set(0,1,0).cross(direction).normalize()
    up.copy(direction).cross(axis).normalize()
    for(const d of [axis,up]){
      const station=p.dot(d)
      anchor.addScaledVector(d,Math.round(station/texel)*texel-station)
    }
    sun.position.copy(anchor).addScaledVector(direction,415)
    const eye=camera.position
    map.data.passage?.observe?.(eye)
    cover.value=map.ground(eye.x,eye.z)
    wet(camera,renderer.domElement.height,local.y>1600?0:state.rain)
  }
  illuminate(0)
  function detail(high){
    if(renderer.shadowMap.enabled===high)return
    renderer.shadowMap.enabled=high
    u.compact.value=software&&!high
    const materials=new Set()
    scene.traverse(o=>{
      if(Array.isArray(o.material))for(const m of o.material)materials.add(m)
      else if(o.material)materials.add(o.material)
    })
    for(const m of materials)m.needsUpdate=true
  }
  const paint=pipeline(renderer,u,cover,software,touch)
  return {uniforms:u,update,detail,paint,environment:()=>reflectedSky(scene,skyMap.image)}
}
