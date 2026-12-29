import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {haze} from '../terrain/outlook.js'
import {display} from './departures.js'
import {shade} from './shade.js'
import legends from './legends.json' with {type:'json'}

const materials=new WeakMap()
export const LIT=1,GLASS=2,ROOF=3,TIMBER=4,GLAZE=5,TEXT=6,TILE=7,METAL=8,SCREEN=9,CABIN=10
export const MONITOR=11,CONCOURSE=12,CLADDING=13,APRON=14
export const keys=Object.keys(legends)

function text(){
  const el=document.createElement('canvas')
  el.width=1024
  el.height=96*keys.length
  const ctx=el.getContext('2d')
  ctx.font='bold 74px "Noto Sans CJK SC",sans-serif'
  ctx.fillStyle='#fff'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  keys.forEach((key,i)=>{
    const label=legends[key]
    ctx.setTransform(949/ctx.measureText(label).width,0,0,1,512,96*i+49)
    ctx.fillText(label,0,0)
  })
  const map=new T.CanvasTexture(el)
  map.flipY=false
  map.anisotropy=4
  return map
}

const channels=`
  varying vec4 finish;
  varying vec2 planeUV;
  varying vec3 location;
`
const fragment=`
  uniform sampler2D terminalText,terminalGrain,departing,stationAO;
  float pane(float coord,float halfWidth){
    float w=max(.002,fwidth(coord)*.61);
    return (1.-smoothstep(halfWidth-w,halfWidth+w,abs(fract(coord+.5)-.5)))*min(1.,halfWidth/w);
  }
  float seed(vec2 p){
    return fract(52.982*fract(dot(p,vec2(.0671106,.0058372))));
  }
`
const paint=`
  #include <color_fragment>
  float kind=floor(finish.w+.5);
  vec3 albedo=finish.rgb;
  vec2 q=planeUV;
  float daylight=sgDay*.81+.19;
  vec3 glow=vec3(0.);
  float metal=.0;
  float contact=1.;
  float dist=distance(cameraPosition,location);
  vec2 grain=texture2D(terminalGrain,location.xz*.153+location.y*.11).rb-.5;
  if(kind==${LIT}.){
    glow=albedo*(.28+1.12*sgNight);
  }else if(kind==${GLASS}.){
    vec2 grid=q*vec2(.51,.404);
    float f=max(pane(grid.x,.015),pane(grid.y,.018));
    float blinds=max(pane(grid.x*.25,.014),pane(grid.y*.333,.035));
    vec2 id=floor(grid);
    float cell=seed(id);
    float room=seed(floor(grid*vec2(.25,.5)));
    float rail=max(f,blinds*.76);
    albedo*=.48+cell*.25;
    float light=.147+.071*room+.013*cell;
    light*=.87+.13*cos(q.y*.82);
    glow=mix(vec3(.81,.69,.435),vec3(.486,.676,.832),(.04+.47*room*room))*light*(.078+.922*sgNight);
    glow*=1.-rail;
    glow+=vec3(.87,.63,.35)*pane(grid.y*.5-.87,.025)*(.046+.42*sgNight);
    metal=.47*(1.-rail);
    albedo=mix(albedo,vec3(.156,.17,.181),rail);
  }else if(kind==${ROOF}.){
    float seam=max(pane(q.x*1.55,.021),pane(q.y/8.,.003));
    float rib=pane(q.x/9.,.003);
    float patina=seed(floor(q*vec2(.31,.128)));
    albedo*=clamp(1.+grain.x*.78-.22*seam+.078*patina-.29*rib,.57,1.6);
    metal=.172+.14*sgWet;
    glow=vec3(.043,.034,.024)*(.57+.43*rib)*sgNight;
  }else if(kind==${TIMBER}.){
    albedo*=.97+.12*grain.x-.43*pane(q.y*4.14,.085)-.19*pane(q.x/4.,.006);
    glow=vec3(.89,.554,.246)*(.026+.193*sgNight);
  }else if(kind==${GLAZE}.){
    float rib=max(pane(q.x*.592,.021),pane(q.y*.51,.024));
    glow=vec3(.79,.68,.438)*(.024+.37*sgNight)*(1.-rib);
    metal=.49*(1.-rib);
  }else if(kind==${TEXT}.){
    float id=floor(q.x);
    float alpha=texture2D(terminalText,vec2(fract(q.x),(id+1.-q.y)/${keys.length}.)).a;
    if(alpha<.322)discard;
    glow=albedo*(.579+.88*sgNight);
  }else if(kind==${TILE}.||kind==${CONCOURSE}.){
    vec2 uvAO=kind==${TILE}.?q/vec2(59.86,348.):q/vec2(112.86,517.)+vec2(1.,0.);
    contact=.17+.83*texture2D(stationAO,uvAO*vec2(.5,1.)).r;
    vec2 uv=q/1.062;
    float grout=max(pane(uv.x,.006),pane(uv.y,.006));
    float stripe=pane(uv.x*.125,.048);
    float stain=seed(floor(uv));
    albedo*=.91+.108*stain-.47*grout-.58*stripe+.28*grain.x;
    metal=.077;
    float glint=abs(fract((q.y+.11*grain.x+.35*grain.y)/8.13)-.5);
    float strip=exp(-glint*19.)*(1.-smoothstep(12.,73.,dist));
    float panel=exp(-8.*abs(fract(q.x/12.)-.5));
    glow=vec3(.067,.059,.051)*(.59+.54*sgNight);
    glow+=vec3(.119,.097,.068)*(panel*.59+strip*.83)*(.42+.58*sgNight);
  }else if(kind==${METAL}.){
    albedo*=1.+.34*grain.x;
    glow=albedo*vec3(.137,.107,.083)*sgNight;
    metal=.21;
  }else if(kind==${CLADDING}.){
    float panel=pane(q.x*.43,.009);
    float reveal=pane(q.y*.85,.017);
    float baffle=pane(q.x*7.,.091);
    albedo*=(1.-.36*panel-.31*reveal-.26*baffle)*(.77+.23*seed(floor(q*.43)));
    glow=albedo*vec3(.54,.38,.22)*sgNight;
    metal=.068;
  }else if(kind==${APRON}.){
    float joint=max(pane(q.x,.013),pane(q.y,.013));
    float tile=seed(floor(q));
    albedo*=.94+.107*tile-.55*joint+.43*grain.r;
    glow=albedo*vec3(.28,.243,.215)*sgNight;
    metal=.06+sgWet*.115;
  }else if(kind==${SCREEN}.){
    glow=texture2D(departing,vec2(q.x,1.-q.y)).rgb;
    glow*=glow*(.93+.21*sgNight);
    albedo*=.02;
  }else if(kind==${MONITOR}.){
    glow=albedo*vec3(.77,.88,1.08);
    glow+=vec3(.71,.8,.89)*step(.82,q.y);
  }else if(kind==${CABIN}.){
    float oval=length(vec2((fract(q.x/.808)-.5)*3.68,(q.y-.5)*1.17));
    float window=1.-smoothstep(.42,.51,oval);
    albedo=mix(albedo,vec3(.031,.045,.056),window);
    metal=.218;
    glow=vec3(.39,.284,.172)*window*sgNight;
  }
  diffuseColor.rgb*=albedo;
  totalEmissiveRadiance+=glow;
`
const finish=`
  vec3 viewDir=normalize(vViewPosition);
  vec3 world=inverseTransformDirection(reflect(-viewDir,normal),viewMatrix);
  float glare=pow(max(0.,dot(world,sgLightDir)),76.);
  vec3 sky=mix(sgAir,sgZenith,smoothstep(.01,.64,world.y));
  vec3 reflected=mix(vec3(.185,.145,.115)*daylight,sky,smoothstep(-.14,.079,world.y));
  reflected+=glare*sgDirect*sgSunTint;
  float fresnel=.59+.41*pow(1.-abs(dot(viewDir,normal)),4.);
  outgoingLight+=metal*fresnel*reflected;
  if(kind==${TILE}.||kind==${CONCOURSE}.)outgoingLight*=.89*contact;
  outgoingLight=airColor(outgoingLight,location,dist);
  #include <opaque_fragment>
`

export function terminalFinish(u,halls){
  if(materials.has(u))return materials.get(u)
  const material=new T.MeshLambertMaterial({side:T.DoubleSide})
  material.customProgramCacheKey=()=> 'xian-air-terminal'
  let ink,board,mask
  material.onBeforeRender=()=>{
    board??=display()
    board.update(u.sgHour.value)
  }
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,{terminalGrain:{value:plate('rock')},terminalText:{value:ink??=text()},
      departing:{value:(board??=display()).texture},stationAO:{value:mask??=shade(halls)}})
    s.vertexShader='attribute vec4 coat;\n'+channels+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      finish=vec4(pow(coat.rgb/255.,vec3(2.2)),coat.w);
      location=position;
      planeUV=uv;
      if(coat.w==${TEXT}.)planeUV.x=floor(uv.x*.5)+.001+.998*mod(uv.x,2.);
    `)
    s.fragmentShader=atmosphereFields+haze+channels+fragment+s.fragmentShader
      .replace('#include <color_fragment>',paint)
      .replace('#include <opaque_fragment>',finish)
      .replace('#include <fog_fragment>','')
  }
  materials.set(u,material)
  return material
}
