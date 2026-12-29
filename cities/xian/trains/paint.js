import {CanvasTexture,DoubleSide,MeshLambertMaterial} from 'three'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {haze} from '../terrain/outlook.js'
import {coachwork,BULLET} from './cab.js'
import signs from './signs.json' with {type:'json'}

export const GLASS=1,WINDOW=2,STRIP=3,BOARD=4,LETTER=5,ENAMEL=6,VENT=7
const numbers=Array.from({length:8},(_,i)=>String(i+1).padStart(2,'0'))
const legends=new Map([...Object.entries(signs),...numbers.map((n,i)=>[i+1,n+' '+signs.number])])
const labels=[...legends.keys()]

export function print(m,x,z,w,y,h,side,tint,key,kind=LETTER){
  m.sign({x,z,c:side,s:0},-w/2,w/2,y,y+h,0,kind,tint,labels.indexOf(key))
}

function decals(){
  const canvas=document.createElement('canvas')
  canvas.width=672
  canvas.height=92*labels.length
  const ctx=canvas.getContext('2d')
  ctx.font='bold 72px "Noto Sans CJK SC",sans-serif'
  ctx.fillStyle='#fff'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  labels.forEach((key,i)=>{
    const line=legends.get(key)
    ctx.setTransform(621/ctx.measureText(line).width,0,0,1,336,i*92+46)
    ctx.fillText(line,0,0)
  })
  const map=new CanvasTexture(canvas)
  map.flipY=false
  map.anisotropy=4
  return map
}

const channels=`
  varying vec4 xaPaint;
  varying vec2 xaSeat;
  varying vec3 xaWorld,xaLocal;
`

const colour=`
  #include <color_fragment>
  vec3 tint=xaPaint.rgb,lum=vec3(0.);
  float kind=floor(xaPaint.w+.5);
  vec2 uv=xaSeat;
  float metal=.025;
  float lamp=mix(.152,1.,sgNight);
  float carHeight=xaLocal.y;
  float d=distance(cameraPosition,xaWorld);
  if(kind==${ENAMEL}.){
    float dust=(1.-smoothstep(.85,1.83,carHeight))*.22;
    float streak=sin(xaLocal.x*177.)*.16+sin(xaLocal.x*21.)*.064;
    tint*=.96-dust*(.67+streak);
    metal=.119+sgWet*.094;
    lum=tint*(.071+.024*sin(xaWorld.x*.214))*sgNight;
  }else if(kind==${WINDOW}.||kind==${GLASS}.){
    tint*=.67;
    metal=.43;
    if(kind==${WINDOW}.){
      vec2 rim=abs(uv-.5)-vec2(.39,.32);
      if(length(max(vec2(0.),rim)*vec2(1.67,1.))>.181)discard;
      float a=fract(xaLocal.x*.67+.5);
      vec2 cushion=(uv-vec2(.3+.31*a,.24))*vec2(2.7,1.6);
      float seat=1.-smoothstep(.41,.48,length(cushion));
      float shade=smoothstep(.75,.81,uv.y);
      float track=step(.046,abs(uv.x-.69));
      float trim=smoothstep(.88,.92,uv.y)*.35;
      float curtain=.72+.24*fract(13.47*sin(floor(xaLocal.x*.404)*2.18));
      vec3 warm=vec3(.991,.759,.468);
      lum=warm*(.023+.286*lamp)*curtain*(1.-seat*.77)*(.6+.4*track)
        *(.51+.49*uv.y-.19*shade+trim);
      tint+=vec3(.018,.036,.041)*curtain;
      metal*=.84;
    }
  }else if(kind>=${BULLET}.){
    front(kind,uv,tint,metal,lum);
  }else if(kind==${VENT}.){
    float notch=abs(fract(uv.y*12.)-.5);
    float slot=smoothstep(.13,.21,notch);
    tint*=.13+.85*mix(slot,.72,smoothstep(6.,19.,d));
  }else if(kind==${STRIP}.){
    lum=tint*(.43+1.06*sgNight);
  }else if(kind==${BOARD}.||kind==${LETTER}.){
    float ink=texture2D(xaDecals,vec2(fract(uv.x),(floor(uv.x)+1.-uv.y)/${labels.length}.)).a;
    if(ink<.32)discard;
    lum=tint*(kind==${BOARD}.?.514+lamp:.079*lamp);
  }
  float occlusion=.47+.53*smoothstep(.2,2.02,carHeight);
  float canopy=.22+.78*sgNight;
  float lamps=.24+.17*pow(.5+.5*cos(xaWorld.x*.375+xaWorld.z*.114),4.);
  lum+=tint*(.7*lamps*canopy+.059*sgNight)*smoothstep(.9,2.94,carHeight);
  diffuseColor.rgb*=tint*occlusion;
  totalEmissiveRadiance+=lum*occlusion;
`

const output=`
  vec3 v=normalize(vViewPosition);
  vec3 r=inverseTransformDirection(reflect(-v,normal),viewMatrix);
  float platform=smoothstep(-.26,.18,r.y);
  float skylight=smoothstep(.16,.91,r.y);
  vec3 bounce=mix(vec3(.123,.095,.072),vec3(.41,.43,.48),platform)*(.18+sgDay*.79);
  bounce+=vec3(.41,.318,.228)*exp(-abs(r.y-.144)*23.)*sgNight;
  bounce=mix(bounce,mix(sgAir,sgZenith,skylight),skylight*.69);
  float glint=pow(max(0.,dot(r,sgLightDir)),137.);
  float edge=pow(1.-clamp(dot(v,normal),0.,1.),4.);
  outgoingLight+=metal*(bounce*(.62+.38*edge)+glint*sgSunTint*sgDirect);
  outgoingLight=airColor(outgoingLight,xaWorld,d);
  #include <opaque_fragment>
`

export function trainPaint(u,direction){
  const paint=new MeshLambertMaterial({side:DoubleSide})
  paint.customProgramCacheKey=()=> 'xian-rolling-stock'
  let type
  paint.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,{xaDecals:{value:type??=decals()},xaEast:direction})
    s.vertexShader='attribute vec4 coat;\n'+channels+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      xaPaint=vec4(pow(coat.xyz/255.,vec3(2.2)),coat.w);
      xaSeat=uv;
      if(coat.w==${BOARD}.||coat.w==${LETTER}.)xaSeat.x=floor(uv.x*.5)+.001+.998*mod(uv.x,2.);
      xaWorld=(modelMatrix*vec4(position,1.)).xyz;
      xaLocal=position;
    `)
    s.fragmentShader=atmosphereFields+haze+channels+'uniform sampler2D xaDecals; uniform float xaEast;\n'+coachwork+s.fragmentShader
      .replace('#include <color_fragment>',colour)
      .replace('#include <opaque_fragment>',output)
      .replace('#include <fog_fragment>','')
  }
  return paint
}
