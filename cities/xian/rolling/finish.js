import {BackSide,DoubleSide,MeshLambertMaterial} from 'three'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {plate} from '../../../src/models/materials/stone.js'
import {obstructions} from '../render/roofs.js'
import {haze} from '../terrain/outlook.js'
import {reflectShelter,platformReflection} from './platform.js'
import {livery} from './livery.js'

export const HEAD=1,TAIL=2,SIDE=3,VENT=4,FAN=5,PLEAT=6,CONTACT=7
const sheets=new Map()
const channels=`
  varying vec4 carPaint;
  varying vec2 carUV;
  varying vec3 carWorld,carLocal,carEye,carNormal;
`

const interior=`
  uniform sampler2D carSheet,carDome;
  uniform float carSign;
  uniform bool onStripe;
  const vec2 sheetSize=vec2(1024.,1536.);
  float carriage(vec3 eye,float d){
    // Project handrails and passengers onto two different planes.
    if(d>64.)return .716;
    vec2 slope=eye.xy/max(.245,abs(eye.z));
    vec2 near=carLocal.xy-.436*slope,far=carLocal.xy-1.49*slope;
    float pole=1.-smoothstep(.006,.023,abs(fract(near.x*.613+.5)-.5));
    float rail=1.-smoothstep(.012,.033,abs(near.y-2.976));
    float seat=1.-smoothstep(1.96,2.091,far.y);
    float bay=floor(far.x*1.43);
    float hash=fract(sin(bay*32.31)*838.12);
    float x=fract(far.x*1.43);
    float y=2.42+.5*hash+.038*sin(bay*72.52);
    if(carSign==0.)y-=.202;
    vec2 tile=vec2(10.+82.*(floor(hash*6.)+x),clamp(1346.+(y-far.y)*117.,1285.,1513.));
    float person=textureLod(carSheet,tile/sheetSize,.25+.045*d).r;
    person*=smoothstep(.21,.29,fract(hash*4.29))*smoothstep(1284.,1304.,tile.y);
    float shade=(1.-.48*max(pole,rail))*(1.-.87*person)*(1.-.36*seat);
    return mix(shade,.716,smoothstep(15.,64.,d));
  }
`

const colour=`
  #include <color_fragment>
  float kind=floor(carPaint.a+.5);
  float range=distance(carWorld,cameraPosition);
  vec3 tint=carPaint.rgb,light=vec3(0.);
  float shade=0.;
  #ifdef XA_ROOF
    if(range<294.){
      vec4 roof=textureLod(xaRoof,xaRoofUV(carWorld),.62);
      shade=xaBlock(roof,carWorld.y+.28,1.3)*(1.-smoothstep(199.,294.,range));
    }
  #endif
  float shine=.029;
  vec2 uv=carUV;
  if(kind==${HEAD}.||kind==${TAIL}.||kind==${SIDE}.){
    vec3 ink=texture2D(carSheet,uv/sheetSize).rgb;
    vec3 lamps=texture2D(carSheet,(.5*uv+vec2(0.,1024.))/sheetSize).rgb;
    tint=pow(ink,vec3(2.2));
    float outer=1.-smoothstep(.27,.65,ink.r);
    shine=.098+.062*sgWet;
    if(kind==${SIDE}.){
      // Keep neighbouring panels out of the lighting mask in coarse mips.
      float glass=lamps.b*smoothstep(552.,576.,uv.y)*(1.-smoothstep(799.,817.,uv.y));
      float cabin=glass>.016?carriage(normalize(carEye),range):1.;
      shine+=.154*min(1.,glass*4.);
      float car=.88+.12*sin(3.43*floor(carLocal.x*.249));
      vec3 tube=vec3(.911,.889,.782);
      light+=tube*glass*cabin*car*(.028+.059*shade+.713*sgNight);
      tint*=1.-glass*(1.-cabin)*.72;
      if(carSign>0.&&abs(carLocal.x)<2.&&uv.x<444.){
        vec2 serial=onStripe?(uv-vec2(152.,790.))/vec2(122.,24.):(uv-vec2(152.,832.))/vec2(122.,32.);
        if(min(serial.x,serial.y)>=0.&&max(serial.x,serial.y)<1.){
          float paint=texture2D(carSheet,(vec2(548.,1360.)+vec2(448.,128.)*serial)/sheetSize).r;
          tint=mix(tint,onStripe?vec3(.92):tint*.154,paint);
        }
      }
    }else{
      shine+=outer*.158*min(1.,ink.r*9.);
      bool front=kind==${HEAD}.;
      if(carSign==0.){
        tint*=mix(vec3(1.),vec3(.149,.119,.174),outer);
        float cheek=1.-smoothstep(.69,1.062,abs(carLocal.z));
        float lip=smoothstep(.225,.777,carLocal.y);
        tint*=mix(.112,1.51,lip)*(.749+.251*cheek);
        tint*=1.-.231*outer;
        if(front&&range<115.&&uv.y<258.&&uv.y>114.){
          vec2 offset=carEye.zy/max(.51,abs(carEye.x));
          vec2 look=vec2(carLocal.z-.55,carLocal.y-2.046)-offset*.421;
          vec2 box=look*vec2(-99.,-104.);
          if(abs(box.x)<32.&&abs(box.y)<19.){
            float pane=1.-smoothstep(.131,.186,abs(carLocal.z-.667));
            vec4 image=textureLod(carSheet,(vec2(769.,1514.)+box)/sheetSize,range*.018);
            vec3 face=pow(image.rgb,vec3(2.2))*vec3(.337,.368,.435);
            tint=mix(tint,face+.006,image.a*pane*(1.-smoothstep(53.,101.,range)));
          }
        }
        shine*=mix(1.02,.863,outer);
        if(front){
          vec2 head=vec2(abs(uv.x-512.),uv.y-312.);
          head.x=min(abs(head.x-104.),abs(head.x-132.));
          float spill=dot(head,head);
          light+=vec3(.32,.412,.703)*exp(-.0033*spill)*(.428+sgNight);
        }
      }
      vec3 bulbs=front?lamps.r*vec3(1.05,1.142,1.274):lamps.g*vec3(1.2,.022,.009);
      float lens=smoothstep(210.,232.,uv.y)*(1.-smoothstep(338.,350.,uv.y));
      light+=bulbs*lens*((front?(carSign>0. ? .251 : 1.101):.524)+1.73*sgNight);
      vec2 face=(uv-vec2(400.,72.))/vec2(101.,25.);
      if(carSign>0.&&min(face.x,face.y)>=0.&&max(face.x,face.y)<=1.){
        vec2 pos=vec2(548.+448.*face.x,carSign+128.*face.y);
        float letter=texture2D(carSheet,pos/sheetSize).r;
        float led=.8+.2*smoothstep(.146,.315,abs(fract(pos.y*.126)-.5));
        light+=vec3(1.,.098,.025)*letter*led*(.745+1.21*sgNight);
        shine=.068;
      }
    }
    float dust=1.-smoothstep(.39,1.97,carLocal.y);
    float grain=sin(carLocal.x*23.)*.031+sin(carLocal.x*161.)*.025;
    tint*=1.-dust*(.27+grain*(1.-smoothstep(6.,24.,range)));
    light+=tint*(.011+.056*sgNight+.044*shade)*(.68+.32*sin(carWorld.x*.178+carWorld.z*.17));
  }else if(kind==${CONTACT}.){
    float edge=smoothstep(.31,.5,abs(uv.y-.5));
    float stop=smoothstep(.413,.5,abs(uv.x-.5));
    tint*=.85+.71*max(edge,stop);
    shine=0.;
  }else if(kind==${VENT}.||kind==${PLEAT}.){
    float fold=kind==${VENT}.?uv.y*8.:uv.x*4.;
    float slit=smoothstep(.131,.226,abs(fract(fold)-.5));
    tint*=mix(.21+.86*slit,.76,smoothstep(5.,32.,range));
  }else if(kind==${FAN}.){
    float radius=length(uv-.5);
    float slot=smoothstep(.4,.51,fract(radius*24.));
    float blade=fract(atan(uv.x-.5,uv.y-.5)*1.4324+radius*.81);
    float grille=mix(.21+slot*.32+step(.46,blade)*.23,.56,smoothstep(8.,32.,range));
    tint*=radius>.46?1.9:radius>.418?.89:radius>.096?grille:1.24;
  }
  float ao=.38+.62*smoothstep(.1,1.682,carLocal.y);
  diffuseColor.rgb*=tint*ao;
  totalEmissiveRadiance+=light*ao;
`

const finishColour=`
  vec3 view=normalize(vViewPosition);
  vec3 r=inverseTransformDirection(reflect(-view,normal),viewMatrix);
  float sky=smoothstep(-.108,.218,r.y);
  float face=pow(1.-clamp(dot(view,normal),0.,1.),4.);
  vec3 earth=vec3(.092,.077,.067)*(.132+.862*sgDay);
  vec3 dome=mix(sgAir,sgZenith,smoothstep(.087,.943,r.y));
  vec2 direction=vec2(atan(r.x,-r.z)*.159155+1.034+sgTime*.000047,asin(clamp(r.y,0.,1.))*.63662);
  vec3 clouds=textureLod(carDome,direction,1.87).rgb;
  dome=mix(dome,clouds,.62*(1.-sgOvercast)*sgDay);
  vec3 bounce=mix(earth,dome,sky)*(.28+.83*face);
  if(kind==${HEAD}.||kind==${TAIL}.||kind==${SIDE}.){
    // Reflected roofline and moving highlights break up the broad glass.
    vec3 hit=carWorld+r*42.;
    float bay=dot(hit.xz,vec2(.705,.727));
    float street=fract(sin(floor(bay*.081)*17.831)*91.079);
    float horizon=smoothstep(-.018,.035,r.y-.14*street);
    float posts=smoothstep(.464,.491,abs(fract(bay*.152)-.5));
    bounce*=.27+.73*horizon;
    bounce+=vec3(.116,.12,.124)*street*(1.-horizon)*sgDay*(.92-.77*posts);
    bounce+=vec3(.26,.178,.114)*exp(-abs(r.y-.089)*23.)*sgNight*street;
    // Reflect the overhead wire in the curved windscreen.
    if(kind!=${SIDE}.&&carSign>0.&&uv.y<290.&&range<85.){
      vec3 look=reflect(-normalize(carEye),normalize(carNormal));
      float h=(5.32-carLocal.y)/max(.026,look.y);
      float gap=abs(carLocal.z+h*look.z);
      float wire=1.-smoothstep(.008,.017+.001*h+.0011*range,gap);
      bounce*=1.-.93*wire*(1.-smoothstep(20.,40.,h));
    }
    if(carSign==0.){
      float rims=pow(max(0.,1.-abs(dot(view,normal))),2.);
      float flash=exp(-abs(r.y-.054-.097*street)*33.);
      bounce*=vec3(.12,.13,.182)+.729*rims;
      #ifdef XA_ROOF
        // The front glass is wrapped around the cab. Cast the reflected
        // ray into the same city height field used by apartment windows.
        if(range<141.&&carLocal.y>.77){
          float occupied=0.;
          for(int i=0;i<4;i++){
            float stepMetres=9.+6.2*float(i*i);
            vec3 at=carWorld+r*stepMetres;
            vec4 roof=textureLod(xaRoof,xaRoofUV(at),.2+.019*stepMetres);
            occupied=max(occupied,xaBlock(roof,at.y,1.46+.042*stepMetres));
          }
          vec2 uvBlock=vec2(.724*hit.x-.69*hit.z,hit.y)/vec2(3.24,3.11);
          vec2 edge=abs(fract(uvBlock)-.5);
          float wall=smoothstep(.302,.393,max(edge.x,edge.y));
          float angle=1.-smoothstep(.39,.928,abs(r.y));
          float fade=1.-smoothstep(77.,141.,range);
          vec3 local=vec3(.106,.117,.123)*(.129+.95*wall)*sgDay;
          local+=vec3(.168,.102,.056)*sgNight*street*(1.-wall);
          bounce=mix(bounce,local,occupied*angle*fade);
          // Strong low-angle highlights are confined to the radiused
          // bottom of the windshield where it turns towards the sky.
          float ring=exp(-12.*abs(carLocal.y-1.109));
          float highlight=exp(-29.*abs(r.y-.058-.051*street));
          bounce+=vec3(1.,.929,.879)*ring*(.187+highlight)*sgDay*fade*(1.-.71*occupied);
          bounce+=shelter(carWorld,r)*fade*sgDay*(1.-sgOvercast*.61);
        }
      #endif
      bounce+=vec3(.298,.305,.334)*flash*sgDay*(.122+street*.878);
      float glint=smoothstep(-.105,-.035,r.y)*(1.-smoothstep(-.034,.132,r.y));
      float crease=1.-smoothstep(.013,.027,abs(fract(hit.x*.215+hit.z*.162)-.5));
      bounce+=vec3(.199,.214,.242)*sgDay*glint*(.075+street*street)*(1.-.643*crease);
    }
    bounce*=1.-.72*shade;
  }
  float sun=pow(max(0.,dot(r,sgLightDir)),198.);
  outgoingLight+=shine*ao*(bounce+sgDirect*sun*sgSunTint*(1.-shade)*(carSign==0. ? .39 : 1.));
  outgoingLight=airColor(outgoingLight,carWorld,range);
  #include <opaque_fragment>
`

export function finish(line,spec,uniforms,outbound){
  const material=new MeshLambertMaterial({side:DoubleSide,shadowSide:BackSide})
  if(uniforms.xaRoof)material.defines={XA_ROOF:1}
  material.customProgramCacheKey=()=> 'xian-elevated-trains'
  let shared
  material.onBeforeCompile=s=>{
    if(!shared){
      shared=sheets.get(line)??{sheet:livery(line,spec),users:0}
      shared.users++
      sheets.set(line,shared)
    }
    Object.assign(s.uniforms,uniforms.carStation?null:platformReflection().fields,uniforms,{
      onStripe:{value:line===3||line===5},
      carSheet:{value:shared.sheet},carDome:{value:plate('sky')},carSign:{value:line?(outbound?1040:1200):0}
    })
    s.vertexShader='attribute vec4 coat;\n'+channels+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      carPaint=vec4(pow(coat.rgb/255.,vec3(2.2)),coat.a);
      carWorld=(modelMatrix*vec4(position,1.)).xyz;
      carLocal=position;
      carNormal=normal;
      carEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)-position;
      carUV=uv;
    `)
    s.fragmentShader=atmosphereFields+haze+obstructions+channels+reflectShelter+interior+
      s.fragmentShader
        .replace('#include <color_fragment>',colour)
        .replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          reflectedLight.directDiffuse*=1.-.82*shade;
        `)
        .replace('#include <opaque_fragment>',finishColour)
        .replace('#include <fog_fragment>','')
  }
  material.addEventListener('dispose',()=>{
    if(shared&&--shared.users===0){
      shared.sheet.dispose()
      sheets.delete(line)
    }
    shared=null
  })
  return material
}
