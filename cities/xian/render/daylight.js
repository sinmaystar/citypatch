import {growthPhase} from '../canopy/year.js'
import {grainPhase} from '../terrain/cropland.js'
import {treeRadius,compactRadius} from '../canopy/horizon.js'
import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {weather} from '../../../src/models/atmosphere/weather.js'
import {cloudField} from '../../../src/models/atmosphere/cloudshade.js'
import {clouds} from '../../../src/models/atmosphere/clouds.js'
import {rain} from '../../../src/models/atmosphere/rain.js'
import {pipeline} from './optics.js'
import {riverSeason} from '../terrain/sediment.js'
import {uplight} from './uplight.js'
import {nightAtlas,skyglow,lowCloud} from './skyglow.js'
import {roofField} from './roofs.js'
import {calendar} from './climate.js'
import {streetLife} from '../life/view.js'
import {railTraffic} from '../trains/view.js'

// Over the plain at dusk the low sun catches the tops of the clouds.
// Looking across or away from it, the sky above the roofline stays blue.
const evening=`
  vec3 evening(vec3 sky,vec3 ray,vec3 photo,float cover){
    float band=sgDusk*(1.-sgOvercast);
    if(band<.002)return sky;
    float h=max(0.,ray.y);
    float light=max(0.,dot(ray,sgSolar));
    float facing=smoothstep(.29,.998,light);
    float day=smoothstep(-.109,.038,sgSolar.y);
    vec3 blue=mix(sgAir,sgZenith,smoothstep(.014,.419,h));
    float fall=exp(-6.38*h);
    vec3 dust=vec3(.524,.256,.121)*fall*facing;
    float model=dot(photo,vec3(.34,.51,.15));
    float sunlight=smoothstep(.19,.963,model);
    vec3 cloud=mix(vec3(.057,.079,.113),vec3(.472,.509,.548),sunlight);
    cloud+=vec3(.667,.283,.029)*sunlight*(.32+.86*facing);
    cloud*=.66+.44*day;
    vec3 lightSky=blue+dust;
    vec3 shaded=mix(lightSky,cloud,cover*.914);
    float tint=smoothstep(-.128,-.027,sgSolar.y);
    vec3 twilight=mix(sgZenith*.679,shaded,day);
    float fringe=exp(-4.81*(1.-light));
    float softness=band*tint*smoothstep(.014,.137,h);
    return mix(sky,twilight,softness*(.881-.742*fringe))
      +vec3(.28,.151,.029)*facing*fall*day*band;
  }

  vec3 cirrus(vec3 sky,vec3 ray,float cover){
    float thin=smoothstep(.099,.45,ray.y)*(1.-cover)*(1.-sgOvercast)*sgDay;
    if(thin<.01)return sky;
    vec2 shell=(cameraPosition.xz+ray.xz*max(1300.,8300.-cameraPosition.y)
      /sqrt(.016+ray.y*ray.y)+sgTime*vec2(-13.27,3.9))*.000053;
    vec2 drift=mat2(.741,.672,-.672,.741)*shell;
    float wave=texture2D(airMass,drift).r;
    float curl=texture2D(airMass,drift.yx*1.782+.3).r;
    vec2 strand=drift*vec2(1.122,3.19)+vec2(.52*wave,.41*wave-.38*curl);
    vec2 shear=mat2(.892,.452,-.452,.892)*strand;
    float fog=.62*texture2D(airMass,strand).r+.234*texture2D(airMass,shear*2.27).r
      +.146*texture2D(airMass,strand*6.83).r;
    float lens=smoothstep(.442,.698,fog)*smoothstep(.442,.683,wave);
    vec3 ice=mix(vec3(.76,.83,.927),vec3(.757,.546,.337),sgDusk);
    return mix(sky,ice,.119*lens*thin);
  }

  vec3 afterglow(vec3 sky,vec3 ray,vec3 photo,float cover){
    float civil=smoothstep(-.188,-.084,sgSolar.y)*(1.-smoothstep(-.037,.025,sgSolar.y));
    float strength=civil*(1.-sgOvercast);
    if(strength<.002)return sky;
    float altitude=max(0.,ray.y);
    float facing=max(0.,dot(sgSolar,ray));
    float high=smoothstep(-.155,-.031,sgSolar.y);
    vec3 horizon=mix(vec3(.026,.078,.157),vec3(.095,.263,.441),high);
    vec3 zenith=mix(vec3(.004,.022,.06),vec3(.014,.174,.377),high);
    vec3 clear=mix(zenith,horizon,exp(-altitude*5.1));
    float cloud=dot(photo,vec3(.34,.51,.15));
    vec3 shade=clear*vec3(.747,.806,.819)+vec3(.035,.044,.059)*cloud;
    vec3 blue=mix(clear,shade,cover);
    // Near the anti-solar horizon blue scattered light outlasts
    // the warm strip in the west, even under a thin layer of cloud.
    float away=max(0.,-dot(sgSolar,ray));
    float openSky=high*smoothstep(.188,.756,away);
    blue*=mix(vec3(1.),vec3(.493,.882,1.018),openSky);
    blue+=away*high*vec3(.002,.016,.035)*exp(-1.33*altitude);
    float aureole=exp(-7.89*(1.-facing)-10.4*altitude);
    blue+=vec3(.615,.196,.068)*high*aureole;
    return mix(sky,blue,strength*(.983-.482*pow(facing,8.)));
  }
`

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
      ${evening}
      ${skyglow}
      void main(){
        vec3 d=normalize(viewRay);
        float h=max(0.,d.y);
        float angle=atan(d.x,-d.z)*.159154943+1.033;
        float lat=asin(clamp(h,0.,1.))*.63661977;
        vec2 uv=vec2(angle+sgTime*.000047*smoothstep(.015,.38,h),lat);
        vec2 dx=dFdx(uv),dy=dFdy(uv);
        dx.x-=round(dx.x);dy.x-=round(dy.x);
        // Some anisotropic samplers use the unwrapped step across due south
        // even with explicit gradients. Select the mip with the short arc.
        vec2 grid=vec2(textureSize(skyMap,0));
        dx*=grid;
        dy*=grid;
        float level=.5*log2(max(1.,max(dot(dx,dx),dot(dy,dy))));
        vec3 photo=textureLod(skyMap,uv,level).rgb;
        float cover=smoothstep(.027,.56,photo.r-.19*photo.b);
        vec3 sky=seasonalSky(d,photo*vec3(.93,.965,1.065));
        sky=evening(sky,d,photo,cover);
        sky=cirrus(sky,d,cover);
        float aerosol=sgDirect*sgDay*(1.-smoothstep(.079,.537,sgSolar.y));
        float facing=clamp(.49+.51*dot(d,sgSolar),0.,1.);
        float path=exp(-h*6.7)*aerosol*(.345+.655*facing);
        sky=mix(sky,vec3(1.31,.823,.392),path*.645);
        float clear=sgDirect*sgDay*(1.-sgOvercast);
        float high=smoothstep(.025,.374,h)*clear*(1.-smoothstep(.51,.99,facing));
        vec3 dry=vec3(.166,.388,.733)*(.457+.543*sgDay);
        sky=mix(sky,dry,high*(.28+.318*aerosol)*(1.-.73*cover));
        // At a shallow angle the sky behind the observer is cooler than
        // the haze around the sun. Leave the solar halo and rain shelf alone.
        float back=1.-smoothstep(.38,.887,facing);
        vec3 belt=mix(vec3(.451,.591,.796),vec3(.261,.464,.919),smoothstep(.05,.563,h));
        float dryAir=aerosol*back*clear*smoothstep(.019,.098,sgSolar.y);
        sky=mix(sky,belt,dryAir*(.683+.151*cover));
        // Clear daylight seen across the Ba River. The sky above the
        // aerosol layer deepens away from the sun. Keep the solar halo,
        // approaching fronts and the first and last light unchanged.
        float highSun=smoothstep(.205,.712,sgSolar.y);
        float opening=clear*highSun*(1.-smoothstep(.437,.896,facing));
        vec3 azure=mix(vec3(.291,.407,.534),vec3(.093,.267,.598),
          smoothstep(.026,.425,h));
        azure=mix(azure,vec3(.048,.163,.403),smoothstep(.456,1.,h));
        sky=mix(sky,azure,opening*(.731+.106*cover));
        sky=afterglow(sky,d,photo,cover);
        sky=moonGlow(ceiling(sky,d),d,cover);
        // Bright low cloud, distinct from the dark rain shelf. Keep the
        // cloud field and its motion visible through the sunlit underside.
        float stratus=sgOvercast*(1.-sgRain)*smoothstep(.039,.364,sgSolar.y);
        vec3 scatter=vec3(.291,.318,.331)+sky*vec3(1.128,1.126,1.128);
        float valley=smoothstep(690.,1210.,cameraPosition.y);
        sky+=scatter*stratus*(1.-.575*smoothstep(.147,.759,h))*(1.-.94*valley);
        if(stratus*valley>.002){
          // Viewed from the mountains the sky is close to the cloud base.
          // Sample its lower layers rather than bleaching out the gaps.
          vec2 nearCloud=(cameraPosition.xz+d.xz*(586./sqrt(.023+h*h))+
            sgTime*vec2(-5.636,2.86))*.00032;
          float density=mass(nearCloud);
          float shadow=smoothstep(.366,.618,density);
          vec3 deck=mix(vec3(.453,.565,.75),vec3(1.14,1.221,1.411),shadow);
          sky=mix(sky,deck,valley*stratus*.79);
        }
        sky+=cityGlow(d,cover);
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
  // A streamed material can be seen on its first draw. Join every
  // surface promise before World.load waits for the texture library.
  plate('asphalt')
  plate('rock')
  plate('wood')
  const skyMap=plate('sky')
  skyMap.colorSpace=T.SRGBColorSpace
  const sun=new T.DirectionalLight(),fill=new T.HemisphereLight()
  scene.fog=new T.FogExp2(0xc4d1dc,.00032)
  scene.add(sun,sun.target,fill)
  const date=calendar()
  const state=map.weather=weather(scene,fill,sun,date)
  const u=state.uniforms
  u.airMass={value:cloudField()}
  u.skyTime=u.sgTime
  u.xaMonth=map.data.displayMonth??{value:date.month}
  u.xaSeason={value:new T.Vector3()}
  u.xaGrain={value:new T.Vector2()}
  u.xaFlood={value:0}
  function season(){
    u.xaMonth.value=date.month
    growthPhase(u.xaSeason.value,date.month)
    grainPhase(u.xaGrain.value,date.month)
    u.xaFlood.value=riverSeason(date.month)
  }
  season()
  u.compact={value:software}
  u.xaHeightAGL={value:0}
  u.xaBellGrade={value:map.data.heritage?.find(s=>s.id==='bell')?.y??0}
  u.xaVisitor={value:new T.Vector3()}
  u.xaRaster={value:renderer.domElement.height}
  u.xaTreeLimit={value:software||touch?compactRadius:treeRadius}
  const roofs=roofField(map.data,u)
  const residents=streetLife(scene,map.data,u,software||touch)
  const trains=railTraffic(scene,map.data,u)
  const atlas=nightAtlas()
  u.xaRadiance={value:atlas.texture}
  u.xaCeiling={value:0}
  u.xaUplight={value:uplight(map.data)}
  u.xaLightGrid={value:atlas.axes}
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
  u.xaClose={value:shadow.matrix}
  shadow.mapSize.set(size,size)
  Object.assign(shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:1,far:580})
  shadow.camera.updateProjectionMatrix()
  shadow.bias=-.000052
  shadow.normalBias=.023
  shadow.radius=Math.min(1.63,.066*size/(2*extent))
  const axis=new T.Vector3(),up=new T.Vector3()
  const texel=2*extent/size
  const local=new T.Vector3()
  const direction=u.sgLightDir.value
  const dusty=new T.Color(0xafaeb3),steel=new T.Color(0x397eb4)
  const horizon=new T.Color(0xffe1b8)
  const skylight=new T.Color(0x84b4f5),reflected=new T.Color(0xa399a0)
  const stratus=new T.Color(0xfcfaff),courtyard=new T.Color(0xcbc1c8)
  let previous=0
  function illuminate(t){
    state.update(t,local)
    const warm=u.sgDusk.value*(1-state.cover)*state.day
    const altitude=u.sgSolar.value.y
    const late=state.day*(1-state.cover)*(1-T.MathUtils.smoothstep(altitude,.092,.54))
    const residual=T.MathUtils.smoothstep(altitude,-.177,-.047)*(1-T.MathUtils.smoothstep(altitude,-.019,.043))
    u.sgAir.value.lerp(dusty,.78*warm).lerp(horizon,.59*late).lerp(steel,.81*residual*(1-state.cover))
    u.sgZenith.value.lerp(steel,.66*warm)
    // The long view over the plain and the first metres of fog must
    // meet the sky at its lower edge, including when crossing the foothills.
    u.xaCeiling.value=lowCloud(u.xaSeason.value.y,state.cover,state.rain,state.night)
    if(state.night>.002){
      const district=atlas.radiance(local.x,local.z)/68
      const night=state.night*(1-T.MathUtils.smoothstep(altitude,-.164,-.022))
      const localLight=district*(1-T.MathUtils.smoothstep(u.xaVisitor.value.y,862,1930))
      const scattered=localLight*night*(.29+.71*state.cover)
      const air=u.sgAir.value
      air.multiplyScalar(1-.39*night*(1-Math.min(1,localLight)))
      const haze=u.xaCeiling.value
      air.r+=(.022+.063*haze)*scattered
      air.g+=(.016+.049*haze)*scattered
      air.b+=(.024+.019*haze)*scattered
    }
    scene.fog.color.copy(u.sgAir.value)
    const morning=state.hour<12?Math.exp(-.5*((altitude-.055)/.154)**2):0
    const height=Math.max(0,local.y)
    const direct=u.sgDirect.value*state.day
    const density=(.00031-.000073*direct+.000054*state.night+.000155*state.cover+.00093*state.rain+.000224*morning)
    scene.fog.density=u.sgHaze.value=density/(1+height*.00206)
    fill.intensity+=.348*state.night
    // Keep the cool split between sunrise and shadow. In the afternoon
    // the warm layer over the plain scatters light back into the street.
    const {smoothstep,lerp}=T.MathUtils
    const scatter=(1-smoothstep(u.sgSolar.value.x,-.53,.38))*(1-smoothstep(altitude,.185,.397))
    fill.intensity*=1+.098*state.day-direct*(.193+lerp(.142,.048,scatter)*late)
    fill.color.lerp(skylight,direct*(.242+.421*late*(1-scatter)))
    fill.groundColor.lerp(reflected,direct*(.113+.5*late))
    // Broad daylight under the winter cloud deck. The sky already has
    // a bright underside. Return part of it to roofs and north façades.
    const soft=T.MathUtils.smoothstep(state.cover,.12,.91)*T.MathUtils.smoothstep(altitude,.03,.368)
    const diffuse=.79*soft*(1-.735*state.rain)
    fill.intensity*=1+diffuse
    fill.color.lerp(stratus,diffuse*.61)
    fill.groundColor.lerp(courtyard,diffuse*.565)
    const beam=direct*(1-T.MathUtils.smoothstep(altitude,.17,.482))
    const gold=beam*T.MathUtils.smoothstep(altitude,.017,.143)
    // Against the low eastern sun the gilding and the pale stone apron
    // get a narrow shaft of warm light. Occluded paving still sees blue sky.
    const rise=gold*smoothstep(u.sgSolar.value.x,.18,.65)
    const tint=u.sgSunTint.value
    tint.g*=1-lerp(.059,.037,scatter)*gold-.082*rise
    tint.b*=1-lerp(.735,.369,scatter)*gold
    if(beam>0)sun.color.copy(tint)
    sun.intensity*=.992+direct*(.143+lerp(.46,.32,scatter)*late)+lerp(1.28,.54,scatter)*gold
    fill.intensity*=1+lerp(-.212,.424,scatter)*gold
    fill.color.r*=1-.273*gold*(1-scatter)
    fill.groundColor.b*=1+.142*gold*(1-scatter)
    sun.intensity*=1+1.21*rise
    fill.color.r*=1-.28*rise
    fill.groundColor.r*=1-.224*rise
    fill.color.b*=1+.52*rise
    fill.groundColor.b*=1+.505*rise
    fill.color.lerp(horizon,.74*gold*scatter)
    fill.groundColor.lerp(courtyard,.454*gold*scatter)
  }
  map.clock={
    read:()=>date.read(state),
    write(patch){
      date.select(patch.month)
      season()
      state.set(patch)
      illuminate(previous)
      return true
    }
  }
  function update(t,camera,p){
    previous=t
    const ground=map.land(p.x,p.z)
    local.copy(p)
    u.xaVisitor.value.copy(p)
    local.y-=ground
    u.xaHeightAGL.value=Math.max(0,local.y)
    u.xaRaster.value=renderer.domElement.height
    illuminate(t)
    if(local.y<312)roofs(p)
    trains(t,p)
    residents.update(t,camera,p)
    sky.position.copy(camera.position)
    const anchor=sun.target.position.copy(p)
    // Spend more of the sharp shadow map on the visible side of the street.
    // Keep the light-space grid snapped when the player turns in place.
    const forward=camera.matrixWorld.elements
    const look=extent*.34
    anchor.x-=forward[8]*look
    anchor.z-=forward[10]*look
    axis.set(0,1,0).cross(direction).normalize()
    up.copy(direction).cross(axis).normalize()
    for(const d of [axis,up]){
      const station=anchor.dot(d)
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
