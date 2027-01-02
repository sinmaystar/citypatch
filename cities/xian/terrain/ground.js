import {asphaltMaterial} from '../../../src/models/destruction/asphalt-mask.js'
import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {mesh,hash,rgb} from '../../../src/models/structures/kit.js'
import {gridGeometry} from '../../../src/models/survey/surface.js'
import {gridView} from './grid-view.js'
import {soilClass,dye} from './habitat.js'
import {river} from './banks.js'
import {atlas,haze,bearing} from './outlook.js'
import {cutTile,stairwell} from '../passage/openings.js'
import {cloudReflection,groundLights,relief} from '../render/roofs.js'
import {apronInk,airportInk} from '../airport/pavement.js'

const {max,min,floor}=Math
const plain=new WeakMap(),cut=new WeakMap(),apron=new WeakMap()

const point='varying vec3 xaWorld; varying vec4 xaZone;'
function soil(data,u,portal,field){
  const materials=portal?cut:field?apron:plain
  if(materials.has(u))return materials.get(u)
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  material.customProgramCacheKey=()=>portal?'xa-soil-cut':field?'xa-soil-air':'xa-soil'
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,atlas(data),{xaSoil:{value:plate('rock')},xaPaver:{value:plate('asphalt')}})
    if(field)Object.assign(s.uniforms,airportInk(data))
    s.vertexShader=point+' attribute vec4 landUse;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        xaWorld=position;xaZone=landUse;
      `)
    s.fragmentShader=(portal?stairwell:field?apronInk:'')+atmosphereFields+relief+haze+bearing+point+' uniform sampler2D xaSoil, xaPaver;\n'+s.fragmentShader
      .replace('#include <common>','#include <common>\n'+cloudReflection)
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=xaWorld.xz;
        ${portal?'if(bellOpening(xaWorld))discard;':''}
        vec3 fine=texture2D(xaSoil,p*.51).rgb-.5;
        vec3 deep=texture2D(xaSoil,p*.085+fine.xy*.073).rgb-.5;
        float mineral=texture2D(xaSoil,p*.009).b-.5;
        vec2 sampleWidth=fwidth(p);
        float built=smoothstep(.39,.653,xaZone.x+.54*deep.b+.31*fine.b);
        float damp=clamp(.68*xaZone.y+sgWet,0.,1.);
        float grass=clamp(1.+1.51*fine.b+1.73*deep.b+.89*mineral,.26,1.91);
        vec3 stone=texture2D(xaPaver,p*.188).rgb-.5;
        float flags=smoothstep(.812,.982,xaZone.x);
        vec2 size=mix(vec2(4.8),vec2(.92,.46),step(.884,xaZone.x));
        vec2 grid=p/size;
        grid.x+=.5*floor(grid.y)*step(.884,xaZone.x);
        vec2 cell=floor(grid);
        vec3 seed=fract(cell.xyx*vec3(.3013,.1113,.1765));
        seed+=dot(seed,seed.zyx+21.81);
        float tone=fract((seed.x+seed.y)*seed.z)-.5;
        vec2 gap=(.5-abs(fract(grid)-.5))*size;
        vec2 footprint=max(sampleWidth,vec2(.003));
        vec2 bevel=(gap+fine.z*.011)/footprint;
        vec2 seam=1.-smoothstep(.006/footprint-.5,.006/footprint+.5,bevel);
        seam*=min(vec2(1.),.018/footprint);
        float joint=max(seam.x,seam.y);
        float focus=1.-smoothstep(.05,.33,max(sampleWidth.x,sampleWidth.y));
        float plank=1.+focus*(.241*tone-.528*joint);
        float granite=clamp(1.+fine.b*.91+stone.b*.24+deep.b*.57,.724,1.298);
        float yard=clamp(1.+stone.b*1.38+deep.b*1.27,.49,1.42);
        float stain=clamp(1.+.419*mineral+.282*deep.b,.864,1.124);
        diffuseColor.rgb*=mix(grass,mix(yard,granite,flags)*stain*plank,built);
        diffuseColor.rgb*=1.+vec3(.055,.012,-.063)*tone*focus*flags;
        ${field?'vec3 pools;float coverage=xaField(p,vec3(fine.b,deep.b,mineral),diffuseColor.rgb,built,pools);totalEmissiveRadiance+=pools*sgNight;':''}
        float rows=cropRows(p,sampleWidth,xaZone.w*(1.-built),deep.b+mineral,diffuseColor.rgb);
        vec4 bar=channelAt(p);
        float bank=sandCover(bar,mineral+.58*deep.b);
        if(bank>.001){
          vec3 sand=bankColour(bar,p,mineral+.31*deep.b+.38*fine.b,xaZone.y);
          vec2 bars=p*mat2(.714,.7,-.7,.714);
          float streak=sin(29.1*bars.x+6.39*mineral+2.73*deep.b+1.59*sin(1.97*bars.y));
          float ripple=(1.-smoothstep(.017,.125,max(sampleWidth.x,sampleWidth.y)))*streak;
          sand*=1.+.117*ripple+.071*tone;
          diffuseColor.rgb=mix(diffuseColor.rgb,sand,bank);
          built*=1.-bank;
        }
        diffuseColor.rgb*=1.-.21*damp;
        vec2 lip=sign(fract(grid)-.5)*seam;
        vec2 bump=mix(.73*fine.xy+.42*deep.xy+rows,mix(stone.xy*.35,.149*fine.xy,flags)+lip*.165,built);
      `)
      .replace('#include <lights_fragment_begin>',`
        vec2 xaShade=xaProjection(xaWorld);
        float xaSunVisibility=xaShade.x;
        ${groundLights}
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 wn=inverseTransformDirection(normal,viewMatrix);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.116,.10)*grass,
          (1.-smoothstep(.48,.78,wn.y))*(1.-built));
        normal=normalize(normal+mat3(viewMatrix)*vec3(bump.x,0.,bump.y));
      `)
      .replace('#include <opaque_fragment>',`
        vec3 eye=normalize(vViewPosition);
        float shine=pow(max(0.,dot(normal,normalize(mat3(viewMatrix)*sgLightDir+eye))),67.);
        float rime=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
        outgoingLight*=xaShade.y;
        outgoingLight=pavingUnderCloud(outgoingLight,normal,max(0.,dot(normal,eye)),xaShade.y*built,false);
        outgoingLight+=damp*built*(sgAir*rime*.091+xaSunVisibility*sgDirect*sgSunTint*shine*.126);
        float distanceToSoil=distance(cameraPosition,xaWorld);
        float broad=smoothstep(398.,1460.-436.*xaFrame.w,distanceToSoil);
        ${field?'broad*=1.-coverage*(1.-smoothstep(6950.,9600.,distanceToSoil));':''}
        vec3 worldTint=topography(xaWorld,gl_FrontFacing?wn:-wn,vec2(mineral,deep.b),bar);
        outgoingLight=mix(outgoingLight,worldTint,broad);
        float grove=xaZone.z*(1.-built)*(1.-broad)*(1.-bank);
        if(grove>.001){
          // In a forest the visible patches through the branches are
          // leaf litter and shadow. Mottle them over several tree widths
          // rather than relying on the turf pattern of the open parks.
          vec3 organic=texture2D(xaSoil,p*vec2(.012,.016)).rgb-.5;
          float gap=smoothstep(-.16,.16,.71*organic.b+.59*deep.b-.66*mineral);
          float dapple=clamp(.45+2.61*organic.x+1.15*deep.g,.0,1.);
          float stand=clamp((.78-.41*gap)+.212*dapple,.25,.95);
          float remote=smoothstep(32.,143.,distanceToSoil);
          vec3 earth=vec3(.69,.48,.35)+vec3(.44,.343,.332)*gap;
          vec3 mulch=mix(earth,vec3(.48,.403,.369)+vec3(.399,.327,.323)*dapple,remote);
          mulch*=vec3(1.+.53*xaSeason.x,.98-.13*xaSeason.y+.14*xaSeason.z,.918);
          outgoingLight*=mix(vec3(1.),mulch,grove*stand);
        }
        outgoingLight=airColor(outgoingLight,xaWorld,distanceToSoil);
        #include <opaque_fragment>
        #ifndef TONE_MAPPING
          if(built>.53)gl_FragColor.a=.125;
        #endif
      `)
      .replace('#include <fog_fragment>','')
  }
  materials.set(u,material)
  return material
}

function groundColor(code,zone,x,z,h){
  if(h>2080)return 0x656c51
  if(h>1140&&zone!==1)return 0x43603c
  if(code===5)return 0x706751
  if(zone===9&&code!==2){
    const n=hash(floor((x-z*.11)/42),floor((x*.11+z)/136))
    return n<.38?0x7e8647:n<.57?0x90934e:n<.79?0xa59566:0x757e4c
  }
  if(zone===7||code===3)return 0x506a3b
  if(zone===8)return 0x6d8239
  if(zone===10)return 0xa79577
  if(zone===5||zone===6||zone===12||code===1)return 0x778b4e
  if(zone===3||zone===13||code===6)return 0x929183
  if(zone===11)return 0xb0a99a
  if(zone===4)return 0xa5a28e
  return 0xa6a199
}

// The vertical seams lie below grade. They must not turn the normals
// on the top rim towards the horizon, even at a change of resolution.
export function joinBorders(g,data,n){
  const {position,normal,landUse}=g.attributes
  const indices=g.index.array
  const first=(n-1)**2*6,step=position.getX(1)-position.getX(0)
  for(let k=0;k<4*(n-1);k++){
    const i=indices[first+6*k],x=position.getX(i),z=position.getZ(i)
    const a=data.land(x-5,z)-data.land(x+5,z)
    const b=data.land(x,z-5)-data.land(x,z+5)
    const d=Math.hypot(a,10,b)
    // The seam through the D2 landing and the one across the collection
    // museum must not hang down through the ceilings of those rooms.
    const roof=data.pedestrianHall?.(x,z)?.roof??data.daming?.museum?.skirtRoof(x,z,step)
    const skirt=n*n+k
    if(roof!==undefined&&position.getY(skirt)<roof)position.setY(skirt,min(position.getY(i),roof+.08))
    normal.setXYZ(i,a/d,10/d,b/d)
    normal.setXYZ(skirt,a/d,10/d,b/d)
    landUse.copyAt(skirt,landUse,i)
  }
}

export function terrain(root,data,x,z,step,u){
  const n=512/step+1,size=n*n
  const p=new Float32Array(size*3),colors=new Float32Array(size*3)
  const usage=new Uint8Array((size+(n-1)*4)*4)
  const indices=[],coast=new Float32Array(size)
  const yard=data.stations?.yards.find(y=>y.intersects(x,z))
  let wet=false,field=false
  for(let j=0,i=0;j<n;j++)for(let k=0;k<n;k++,i++){
    const a=x+k*step,b=z+j*step
    // The three little bridges and islands on the South Square replace
    // this part of the elevation grid with their surveyed water outline.
    const pond=data.cien&&step<=8&&a>=1528&&a<=1592&&b>=4784&&b<=4880
    const h=pond?data.cien.waterY-.47:data.land(a,b),d=pond?12:data.shore.signed(a,b)
    const code=data.cover(a,b),zone=data.zone(a,b)
    if(zone===13)field=true
    const ballast=yard?.covers(a,b)
    const cover=ballast?0:soilClass(data,a,b,code,zone)
    const till=cover>=4&&cover<=10&&(zone===9||zone===0)
    const tint=rgb(ballast?0x74716a:cover?dye(cover):groundColor(code,zone,a,b,h))
    let shade=(.927+.126*hash(a,b))*(d<0?.78:d<3?.89:1)
    // Fade the darker paving around Xiaozhai into the adjoining streets.
    if(code===2&&!cover&&a> -203&&a<99&&b>3960&&b<4160){
      const width=max(0,Math.abs(a+52)-105)/46
      const depth=max(0,Math.abs(b-4060)-49)/51
      shade*=.482+.518*T.MathUtils.smoothstep(width*width+depth*depth,0,1)
    }
    const o=3*i
    p[o]=a;p[o+1]=h+(zone===13&&!ballast?.065:0);p[o+2]=b
    colors[o]=shade*tint.r;colors[o+1]=shade*tint.g;colors[o+2]=shade*tint.b
    const concrete=zone===3||zone===13
    usage[i*4]=!ballast&&!till&&(cover===0||cover>=12&&cover<=14)&&tint.g<=tint.r&&d>=0&&zone!==10&&zone!==9?concrete?196:255:0
    usage[i*4+1]=255*(1-max(0,min(1,d*.166)))
    const slope=h>562&&(b>14000||a>21700)
    const grove=slope?min(1,(h-562)/118):0
    usage[i*4+2]=zone===7||code===3||cover>0&&cover<=2?255:255*grove
    usage[i*4+3]=till?255:0
    coast[i]=d
    if(d<0)wet=true
    if(k<n-1&&j<n-1)indices.push(i,i+n,i+1,i+1,i+n,i+n+1)
  }
  data.daming?.tintLawns(x,z,n,step,colors,usage)
  const g=gridGeometry(p,colors,indices,n,step)
  g.setAttribute('landUse',new T.BufferAttribute(usage,4,true))
  joinBorders(g,data,n)
  const land=step<=8?gridView(root,g,n):root
  const material=soil(data,u,cutTile(x,z,512),field)
  mesh(land,'Pavements, earth and planting beds',g,asphaltMaterial(material,data,'terrain'),false,step<=8)
  if(wet)river(root,data,n,p,coast,u)
  return {width:n,vertices:p}
}
