import * as T from 'three'
import {lagoon,openWater} from './lagoon.js'
import {weather} from './weather.js'
import {clouds} from '../../../src/models/atmosphere/clouds.js'
import {cloudField} from '../../../src/models/atmosphere/cloudshade.js'
import {V} from '../../../src/engine/math.js'
import {plate,ready} from '../../../src/models/materials/stone.js'

export function atmosphere(scene,renderer,sg){
  const panorama=plate('sky')
  const texture=panorama||(typeof __SKY__==='string'?new T.TextureLoader().load(__SKY__):new T.Texture())
  if(panorama){
    texture.colorSpace=T.SRGBColorSpace
    // A lower-resolution irradiance source keeps the specular environment
    // independent of the full resolution sky. A muted green-blue lower
    // hemisphere approximates diffuse light from the sea and shoreline.
    const env=document.createElement('canvas')
    env.width=512;env.height=256
    const c=env.getContext('2d')
    const ramp=c.createLinearGradient(0,128,0,256)
    ramp.addColorStop(0,'#9ebac6');ramp.addColorStop(.15,'#577886');ramp.addColorStop(1,'#4b5d54')
    c.fillStyle=ramp;c.fillRect(0,127,512,129)
    const bake=()=>{
      c.drawImage(texture.image,0,0,512,128)
      const t=new T.CanvasTexture(env)
      t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace
      scene.environment=t;scene.environmentIntensity=.39
      scene.environmentRotation.y=-.303
    }
    if(texture.image)bake()
    else ready().then(bake)
  }
  texture.wrapS=T.RepeatWrapping
  texture.anisotropy=4
  const sky=new T.Mesh(new T.SphereGeometry(11200,48,28), new T.ShaderMaterial({
    uniforms:{cloud:{value:texture},airMass:{value:cloudField()},clock:{value:0}},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;
    uniform sampler2D cloud;
    uniform float clock;
    ${clouds}
    ${openWater}
    void main(){
      vec3 d=normalize(dir);
      float h=max(0.,d.y);
      ${panorama?`
      float azimuth=atan(d.x,-d.z)*.159154943+.95216;
      float shallow=max(.12,h);
      azimuth+=.000083*clock*smoothstep(.0,.16,h)*(.531+.469*h);
      azimuth+=dot(cameraPosition.xz,vec2(-d.z,-d.x))*.000017*shallow;
      float altitude=asin(clamp(h,0.,1.))*.63661977;
      float wind=.0016*sin(clock*.136+altitude*11.)*smoothstep(.1,.34,h)*(1.-smoothstep(.51,.7,h));
      vec2 st=vec2(azimuth+wind,altitude-.0293*sin(altitude*3.14159));
      vec2 sx=dFdx(st),sy=dFdy(st);
      sx.x-=round(sx.x);sy.x-=round(sy.x);
      vec3 c=textureGrad(cloud,st,sx,sy).rgb;
      float cloudCover=smoothstep(.027,.562,c.r-.19*c.b);
      c=seasonalSky(d,c);
      c=ceiling(c,d);
      c=moonGlow(c,d,cloudCover);
      `:`
      vec3 c=mix(vec3(.85,.917,.945),vec3(.078,.416,.964),smoothstep(-.065,.32,h));
      c=mix(c,vec3(.021,.166,.595),smoothstep(.2,.92,h));
      float s=max(0.,dot(d,normalize(vec3(-.49,.75,.39))));
      c+=vec3(1.,.79,.52)*(.21*pow(s,12.)+.4*pow(s,240.)+1.4*smoothstep(.9985,.9988,s));
      float u=atan(d.x,-d.z)*.159154943+clock*.000196+0.181;
      float v=asin(h)*1.27324;
      vec2 uv=vec2(u,v);
      vec2 dx=dFdx(uv),dy=dFdy(uv);
      dx.x-=round(dx.x);dy.x-=round(dy.x);
      vec4 puff=textureGrad(cloud,uv,dx,dy);
      vec3 shade=mix(vec3(.322,.532,.888),vec3(.828,.92,1.03),smoothstep(.112,.726,puff.r));
      shade=mix(shade,vec3(1.14,1.093,1.018),smoothstep(.54,.99,puff.r));
      shade+=vec3(.96,.71,.4)*pow(s,12.)*.5;
      float opacity=puff.a*smoothstep(.025,.158,h)*(1.-smoothstep(.83,1.,v));
      c=mix(c,shade,opacity);
      `}
      c=mix(openWater(d),c,smoothstep(-.007,.006,d.y));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
  }))
  sky.renderOrder=-6;sky.frustumCulled=false;scene.add(sky)
  scene.background=new T.Color(0xb1e5ee)
  scene.fog=new T.FogExp2(0xb9d3e0,.00041)
  const sun=new T.DirectionalLight(0xffefd8,2.53)
  const hemi=new T.HemisphereLight(0xeaf4ff,0xc1ac9f,1.52)
  scene.add(hemi,sun,sun.target)
  sun.castShadow=true
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  Object.assign(sun.shadow.camera,{left:-39,right:39,bottom:-39,top:39,near:1,far:545})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.bias=-.000075;sun.shadow.normalBias=.022;sun.shadow.radius=2
  const climate=weather(scene,hemi,sun,sg)
  Object.assign(sky.material.uniforms,climate.uniforms)
  const ocean=lagoon(scene,sg)
  const lightDirection=V(-49,75,39).multiplyScalar(3.85),normal=lightDirection.clone().normalize()
  const right=V(0,1,0).cross(normal).normalize(),up=normal.clone().cross(right).normalize()
  const texel=78/2048
  const birds=[]
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([0,0,-.12,.47,.1,0,.88,-.05,.19,0,0,-.12,.88,-.05,.19,.19,0,.12],3));geo.computeVertexNormals()
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide,color:0xfff8db})
  for(let i=0;i<22;i++){
   const root=new T.Group()
   for(let j of [-1,1]){const wing=new T.Mesh(geo,mat);wing.scale.x=j;root.add(wing)}
   birds.push(root);scene.add(root)
  }
  return (t,camera,focus)=>{
    climate.update(t,focus)
    normal.copy(climate.uniforms.sgLightDir.value)
    right.set(0,1,0).cross(normal).normalize()
    up.copy(normal).cross(right).normalize()
    lightDirection.copy(normal).multiplyScalar(391)
    sky.position.copy(camera.position);sky.material.uniforms.clock.value=t
    ocean(t,camera)
    const anchor=sun.target.position.copy(focus)
    for(const axis of [right,up]){
      const d=focus.dot(axis)
      anchor.addScaledVector(axis,Math.round(d/texel)*texel-d)
    }
    sun.position.copy(anchor).add(lightDirection)
    birds.forEach((g,i)=>{
      g.visible=climate.night<.6&&climate.rain<.7
      const a=i*2.6+t*(.12+(i%5)*.02),r=16+i%6*4
      g.position.set((i<7?4:Math.cos(i)*113)+Math.cos(a)*r,9+i%7*2+Math.sin(a*3), (i<7?49:Math.sin(i)*94)+Math.sin(a)*r)
      // Climb around the camera corridor, reserving a short lens clearance
      // even when the pilot turns rapidly in mid-air.
      const d=Math.hypot(g.position.x-camera.position.x,g.position.z-camera.position.z)
      const dodge=1-T.MathUtils.smoothstep(d,2.6,12)
      const above=camera.position.y+4.67-g.position.y
      g.position.y+=dodge*Math.max(0,above)*(1-T.MathUtils.smoothstep(above,7,14))
      g.scale.setScalar(T.MathUtils.smoothstep(g.position.distanceTo(camera.position),1.54,5.25))
      g.rotation.y=-a+Math.PI;g.rotation.z=.27
      g.children[0].rotation.z=-(g.children[1].rotation.z=Math.sin(t*5+i)*.42*Math.max(.08,Math.sin(a*2))+.16)
    })
  }
}
