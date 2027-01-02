import * as T from 'three'
import {atmosphereFields,weatherUniforms} from './weather.js'
import {glassFocus} from './depth-of-field.js'
import {districtShadow,shadowPrelude} from './sunlight.js'
import {contacts,depthPrelude,surfaceLookup} from './obscurance.js'
import {stability} from '../driving/stability.js'
import {lamplight,daylightRooms} from './illumination.js'
import {puddles} from './puddles.js'
import {aerialLight} from './colour.js'
import {precipitation} from './precipitation.js'
import {shelter} from '../world/shelter.js'
import {plate} from '../../../src/models/materials/stone.js'
import {cloudField} from '../../../src/models/atmosphere/cloudshade.js'
import {poolLens,wetLens} from '../activities/swim/pool-optics.js'
import {waterFinish,roomLighting} from '../places/resort/water-finish.js'
import {jewelMist} from '../places/resort/airlight.js'

// Keep post-processing in linear light up to the display transform.
export function optics(renderer){
 const basin=poolLens()
 const casts=districtShadow(renderer),illum=lamplight()
 const roof=shelter(renderer)
 let drops=null
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:depth,samples:4})
 target.texture.generateMipmaps=true
 target.texture.minFilter=T.LinearMipmapLinearFilter
 const pass=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const shader=new T.ShaderMaterial({
   uniforms:{...basin.uniform,...weatherUniforms(),...illum.fields,...casts.uniforms,...roof.fields,grit:{value:plate('sand')},glass:{value:new T.Vector4(0,0,0,0)},spark:{value:new T.Vector4()},rush:{value:0},world:{value:new T.Matrix4()},clock:{value:0},cover:{value:cloudField()},stabilised:{value:null},beauty:{value:target.texture},depth:{value:depth},dims:{value:new T.Vector2(1,1)},clip:{value:new T.Vector2()},focal:{value:1}},
   depthTest:false,depthWrite:false,
   vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`
   ${atmosphereFields}
   ${shadowPrelude}
   uniform sampler2D beauty,cover,stabilised;
   uniform vec4 spark;
   uniform float rush;
   uniform float clock;
   /* room lamps */
   ${depthPrelude}
   ${glassFocus}
   ${surfaceLookup}
   ${puddles}
   ${aerialLight}
   ${daylightRooms}
   ${jewelMist}
   ${wetLens}
   vec3 scatter(float mip){
     vec3 c=textureLod(beauty,coord,mip).rgb;
     if(any(isnan(c))||any(isinf(c)))return vec3(0.);
     float lum=dot(c,vec3(.25,.65,.1))*(1.+sgNight*1.448);
     return min(c,vec3(3.1))*smoothstep(.52,1.32,lum);
   }
   void main(){
     vec3 color=texture2D(stabilised,coord).rgb;
     float z=zAt(coord);
     if(glass.x>.001)color=rackFocus(color,z);
     vec4 lightBuffer=z<276.?incidentLight(z):vec4(.0);
     // Reconstruct the camera ray in world space. Project toward the
     // sun so a banked airframe and its surroundings cross the same veil.
     vec3 ray=(world*vec4((coord-.5)*dims/focal,-1.,0.)).xyz;
     if(sgLane.w>.5)color=refractedTiles(color,ray,z);
     float mistAmount;
     float transmitted=backgroundTransmission(world[3].xyz,ray,z,mistAmount);
     float ao=lightBuffer.a*transmitted;
     color*=exp(-vec3(2.694,2.553,2.334)*ao);
     vec3 p=world[3].xyz+ray*z;
     vec3 n=normalize(cross(dFdx(p),dFdy(p)));
     float lightDist=length(shadowCentre-p);
     float shadowDensity=transmitted*attenuate(p,n,lightDist)*(1.-smoothstep(1850.,5600.,z));
     float radiance=dot(color,vec3(.22,.71,.07));
     float shaded=shadowDensity*(.13+.87*sgDirect)*(1.-smoothstep(.6,1.44,radiance));
     color*=1.-vec3(.488,.457,.422)*shaded;
     vec2 columns=p.xz-sgLightDir.xz*p.y/max(sgLightDir.y,.24);
     vec2 drift=vec2(-.93,.38)*clock;
     vec2 st=vec2(.375,.724)+(columns+drift)*vec2(.0021,.00265);
     float shadow=texture2D(cover,st).r*.85+texture2D(cover,st*1.87+.29+drift*.003).r*.15;
     float occlusion=smoothstep(.471,.649,shadow)*(1.-smoothstep(129.,355.,z));
     float shade=occlusion*smoothstep(1.05,1.78,z)*(1.-smoothstep(.64,1.6,dot(color,vec3(.22,.7,.08))));
     color*=mix(vec3(1.),mix(vec3(1.046,1.023,1.),vec3(.719,.752,.789),shade),sgDirect);
     float indoor=z<95.?indoorLight(p):0.;
     float lobby=z<68.?lobbyLight(p):0.;
     float hall=z<93.?max(hallLight(p),lobby):0.;
     if(lobby>.37)color=polishedStone(color,p,n,ray,z);
     if(abs(world[3].x-11986.86)<73.)color=jewelTerrazzo(color,p,n,ray,z);
     if(sgWet>.01&&z<75.&&max(indoor,hall)<.02)color=wetSurface(color,p,n,ray,z);
     color*=1.-indoor*sgDay*.637*(1.-smoothstep(.288,.961,radiance));
     color=daylightLens(color,ray,p,z,shaded);
     vec3 vapour=mix(vec3(.139,.141,.249),vec3(.932,.807,.565),sgDay);
     color=mix(color,vapour,mistAmount*(.226+.774*sgDay));
     float nightTint=1.-sgDay;
     color+=(scatter(1.28)*.071+scatter(3.49)*.095+scatter(5.6)*.087)*vec3(1.,.976,.936)*(1.+2.21*nightTint);
     if(max(max(hall,indoor),max(sgNight,.367*sgRain))>.003&&z<276.){
       vec3 pigment=clamp(color*(1.68+sgNight*10.73+indoor*sgDay*4.15),vec3(.014),vec3(.72));
       vec3 glaze=sqrt(pigment)*.83+.634*pigment;
       color+=glaze*lightBuffer.rgb*exp(-ao*1.211);
     }
     /* room bounce */
     if(spark.w>.001){
       vec3 diff=p-spark.xyz;
       float fire=spark.w/(1.+8.*dot(diff,diff));
       color+=vec3(1.,.346,.04)*fire*(.234+1.2*color);
     }
     if(rush>.001){
       float v=smoothstep(.12,.67,length(coord-.5));
       float light=dot(color,vec3(.27,.64,.09));
       color=mix(color,color*vec3(.65,.96,1.21)+vec3(.006,.037,.077)+.044*light,rush*v);
     }
     // Lift the darkest blues, grade warm sun and cool shade separately.
     float l=dot(color,vec3(.2126,.7152,.0722));
     color=mix(vec3(l),color,.976);
     color=max(color,vec3(0.));
     color=pow(color,mix(vec3(1.048,1.047,1.046),vec3(1.042,1.026,1.019),nightTint));
     color+=vec3(.0014,.0027,.0043)*exp(-l*11.);
     vec2 uv=coord-.5;
     color*=1.045-.35*dot(uv,uv);
     // Soft roll-off in highlights protects detail on whitewashed walls.
     color=min(vec3(.76),color)+.24*(1.-exp(-max(vec3(0.),color-.76)/.24));
     gl_FragColor=vec4(color,1.);
     #include <colorspace_fragment>
   }`
 })
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),shader)
 pass.add(plane)
 const resolve=stability(renderer,plane.geometry,ortho,target)
 const ambient=contacts(renderer,shader.uniforms,plane.geometry,ortho)
 const lightRoom=roomLighting(shader)
 const supported=renderer.extensions.has('EXT_color_buffer_float')
 function paint(g){
  const {camera,scene}=g
  renderer.info.autoReset=false;renderer.info.reset()
  if(g.sg){
    roof.update(g)
    if(!drops)drops=precipitation(g,roof.fields)
    drops()
  }
  illum.update(g,renderer.domElement.height)
  g.sg?.campbellGlass?.(g,renderer)
  const direct=g.software||g.compact||!g.save.quality||!supported
  if(direct){renderer.render(scene,camera);return}
  lightRoom(g.sg?waterFinish(g.sg).current:undefined)
  basin.set(g)
  casts.update(g)
  const u=shader.uniforms
  Object.assign(u,weatherUniforms(g.sg))
  const lens=g.plugins?.lens()
  u.glass.value.set(0,0,0,0)
  if(lens?.glass)u.glass.value.copy(lens.glass)
  renderer.getDrawingBufferSize(u.dims.value)
  u.clip.value.set(camera.near,camera.far)
  u.focal.value=u.dims.value.y*.5*camera.projectionMatrix.elements[5]
  target.setSize(u.dims.value.x,u.dims.value.y)
  renderer.setRenderTarget(target)
  renderer.render(scene,camera)
  u.spark.value.set(0,0,0,0)
  if(lens?.spark)u.spark.value.copy(lens.spark)
  u.rush.value=lens?.rush??0
  u.world.value.copy(camera.matrixWorld);u.clock.value=g.t
  u.stabilised.value=resolve(g)
  ambient(g.sg)
  renderer.setRenderTarget(null)
  renderer.render(pass,ortho)
 }
 // Compile the actual linear-light permutations before moving. Do not
 // touch the depth texture or state used by the first gameplay frame.
 paint.prepare=(g,branch=g.scene)=>{
   const prev=renderer.getRenderTarget()
   if(!g.software&&!g.compact&&g.save.quality&&supported)renderer.setRenderTarget(target)
   try{return renderer.compileAsync(branch,g.camera,g.scene)}
   finally{renderer.setRenderTarget(prev)}
 }
 return paint
}
