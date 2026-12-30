import {joints,courses} from './cladding.js'
import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {atlas,BAY,varied,homes} from './atlas.js'
import {lettering} from './letters.js'

export const PAINTWORK=237,WINDSCREEN=238,WASH=239,PAINT=240,LAMP=241,SIGN=242,VERTICAL=243,TITLE=244

const vertex=`
  varying vec4 xaCoat;
  varying vec3 xaPoint,xaNormal;
  varying vec2 xaUV;
`
const wall=`
  uniform highp sampler2DArray xaBays;
  uniform sampler2D xaRock,xaSky,xaSign,xaTitle;

  float sampleBay(vec2 p){
    vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  vec3 reflectedCity(vec3 ray,vec3 n,float floorY,float office,float jitter){
    vec3 r=reflect(ray,n);
    float cosine=max(.14,dot(r,n));
    vec3 tangent=vec3(n.z,0.,-n.x);
    vec2 mirror=vec2(dot(xaPoint,tangent),3.38*floorY)+vec2(dot(r,tangent),r.y)*32./cosine;
    float tower=sampleBay(vec2(floor(mirror.x*.036),38.));
    float edge=mirror.y-7.-tower*tower*51.+jitter*.74;
    float above=smoothstep(-1.8,3.2,edge);
    vec2 skyUV=vec2(atan(r.x,-r.z)*.159155+1.033+sgTime*.000047,max(0.,r.y)*.65);
    vec3 cloud=textureLod(xaSky,skyUV,3.4).rgb;
    vec3 env=mix(sgAir,sgZenith,smoothstep(.0,.57,r.y));
    env=mix(env,cloud,.73*sgDay*(1.-sgOvercast));
    vec2 city=mirror*vec2(.37,.275);
    float pattern=step(.36,fract(city.x))*step(.38,fract(city.y));
    pattern=mix(pattern,.4,smoothstep(.16,.9,length(fwidth(city))));
    vec3 opposite=vec3(.096,.089,.081)*(.84+1.4*tower-.74*pattern)*sgDay;
    opposite+=vec3(.033,.021,.014)*sgNight*pattern*tower;
    vec3 reflection=mix(opposite,env,above);
    float sunDisk=pow(max(0.,dot(r,sgSolar)),350.);
    reflection+=sgSunTint*sgDirect*sunDisk*(.6+1.7*office);
    return reflection*vec3(.73,.88,.97)*(.104+.12*office+.44*pow(1.-min(1.,cosine),4.));
  }
`
const shading=`
  int code=int(xaCoat.w+.5);
  int clad=0;
  if(code>=48&&code<176){
    clad=(code-48)/16+1;
    code=(code-48)%16;
  }
  vec3 base=xaCoat.rgb;
  vec2 uv=xaUV,dx=dFdx(uv),dy=dFdy(uv);
  vec3 n=normalize(xaNormal);
  vec3 ray=normalize(xaPoint-cameraPosition);
  vec2 p=abs(n.y)>.7?xaPoint.xz:vec2(dot(xaPoint,vec3(n.z,.0,-n.x)),xaPoint.y);
  vec3 rock=texture2D(xaRock,p*.31).rgb-.501;
  float mottling=texture2D(xaRock,p*vec2(.123,.035)).b-.501;
  float weather=clamp(1.+rock.b*.63+mottling*.74,.78,1.23);
  float relief=.29;
  if(code>=${SIGN}){
    float slot=floor(uv.x);
    vec2 box=vec2(fract(uv.x),1.-uv.y);
    dx.y*=-1.;dy.y*=-1.;
    if(code==${VERTICAL}){
      box=vec2(box.y,1.-box.x);
      dx=vec2(dx.y,-dx.x);dy=vec2(dy.y,-dy.x);
    }
    bool high=code==${TITLE};
    vec2 size=high?vec2(128.,32.)/vec2(textureSize(xaTitle,0)):vec2(256.,64.)/vec2(textureSize(xaSign,0));
    vec2 st=(vec2(mod(slot,1./size.x),floor(slot*size.x))+box)*size;
    vec2 words=high?textureGrad(xaTitle,st,dx*size,dy*size).rg:textureGrad(xaSign,st,dx*size,dy*size).rg;
    float ink=code==${VERTICAL}?words.g:words.r;
    vec3 text=mod(slot,3.)<1.?vec3(.98,.86,.61):vec3(.99,.62,.24);
    if(base.g>.4)text=vec3(.149,.032,.023);
    if(high)text=mix(vec3(1.,.87,.71),vec3(.96,.126,.044),step(.5,mod(slot,2.)));
    float shade=.68+.36*box.y;
    weather=mix(1.,weather,.28);
    base=mix(base*shade,text,ink);
    float open=smoothstep(5.6,7.1,sgHour)*(1.-smoothstep(22.,24.,sgHour));
    float power=(.34+.66*open)*(.76+.43*sampleBay(vec2(slot,2.)));
    totalEmissiveRadiance+=sgNight*power*(text*ink*1.12+.29*base);
    relief=.09;
  }else if(code==${LAMP}){
    float power=mix(1.57,.18,smoothstep(119.,476.,length(xaPoint-cameraPosition)));
    totalEmissiveRadiance+=base*sgNight*power;
    relief=.0;
  }else if(code==${PAINTWORK}||code==${WINDSCREEN}){
    float pane=code==${WINDSCREEN}?1.:0.;
    float rim=1.-max(0.,-dot(n,ray));
    vec3 mirror=reflectedCity(ray,n,.62,.49,.5);
    float gleam=pow(max(.0,dot(reflect(ray,n),sgSolar)),165.);
    totalEmissiveRadiance+=mirror*(.24+.46*pane+.42*rim*rim)+sgSunTint*sgDirect*gleam*.91;
    weather=1.;
    relief=.0;
  }else if(code==${WASH}){
    float cone=.165+.94*pow(max(.0,1.-uv.y),2.2)+.35*uv.y;
    totalEmissiveRadiance+=(base*1.66+vec3(.21,.055,.017))*cone*sgNight;
  }else if(code<${PAINT}){
    vec2 id=floor(uv);
    float roll=sampleBay(id);
    float variation=sampleBay(id+vec2(17.126,20.785));
    float row=sampleBay(vec2(floor(uv.x*.045),id.y+8.4));
    float column=sampleBay(vec2(id.x,3.43));
    float layer=code<${varied}?float(code*4)+floor(roll*4.):float(code+${3*varied});
    if(code>=${BAY.retail}&&code<${varied})layer=float(code*4)+mod(id.x,4.);
    layer=code<${homes}?float(code*8)+floor(roll*8.):layer+${4*homes}.;
    if(code==${BAY.apartment}){
      layer=float(code*8)+floor(roll*4.)+step(.56,column)*4.;
    }
    vec4 paint=textureGrad(xaBays,vec3(uv.x,-uv.y,layer),vec2(dx.x,-dx.y),vec2(dy.x,-dy.y));
    float clear=1.-smoothstep(.25,.88,max(length(dx),length(dy)));
    float glass=paint.a;
    base=paint.rgb*mix(base,vec3(1.),glass*.58);
    if(code>=${BAY.office}&&code<=${BAY.hotel}||code==${BAY.apartment}||code==${BAY.loggia}){
      weather=mix(1.,weather,.26);
    }
    if(code<${varied}){
      bool home=code<=${BAY.utility};
      float office=code>=${BAY.office}&&code<=${BAY.hotel}?1.:0.;
      float shop=code>=${BAY.hall}&&code!=${BAY.entry}?1.:0.;
      float ground=smoothstep(-.42,1.96,uv.y);
      float fade=.59+.41*ground;
      vec2 suite=vec2(floor(id.x*.32),id.y);
      float bright=sampleBay(id+vec2(42.,6.));
      if(office>.5&&variation>.13)bright=sampleBay(suite+vec2(17.,8.));
      float late=smoothstep(4.8,6.,sgHour)*(1.-smoothstep(21.6,24.,sgHour));
      float probability=.058+late*(.227+office*(row-.56)*.55);
      probability=mix(probability,.225+.693*late,shop);
      if(code==${BAY.avenue}||code==${BAY.timber}){
        totalEmissiveRadiance+=sgNight*base*vec3(.51,.32,.184)*(1.-glass);
      }
      float lit=smoothstep(.96-probability,1.04-probability,bright);
      float level=mix(max(.035,probability*.62),lit,clear);
      float temperature=mix(variation,sampleBay(suite+vec2(2.,17.9)),office*.74);
      vec3 color=mix(vec3(1.,.54,.233),vec3(.68,.855,1.),smoothstep(.55-.33*office,.96-.33*office,temperature));
      if(home){
        if(code==${BAY.stairs}){
          float landing=smoothstep(.58,.72,bright);
          level=.031+mix(.139,landing*.38,clear);
        }
        float warm=sampleBay(id+vec2(1.49,32.3));
        vec3 tint=mix(vec3(.72,.84,1.),vec3(1.,.81,.62),warm);
        base=mix(base,paint.rgb*tint*(.72+variation*.46),glass*.83);
        if(code==${BAY.barred})base*=mix(1.39,1.,glass);
      }
      float litLevel=level*(.35+.81*roll)*sgNight;
      vec3 room=vec3(.08)+paint.rgb*1.76;
      if(home){
        float through=clamp(.42+paint.b*2.4,.48,1.);
        room*=through*mix(1.,.64+.45*fract(uv.y),clear);
      }
      totalEmissiveRadiance+=glass*litLevel*color*room*(.96+shop*.96);
      totalEmissiveRadiance+=shop*base*(.104+.164*sgNight);
      vec3 reflection=reflectedCity(ray,n,uv.y,office,roll);
      vec3 filterColor=mix(vec3(1.),mix(vec3(.21),xaCoat.rgb,.79),office*.61);
      if(home){
        float daylight=.68+.49*variation;
        reflection*=vec3(.93,.93,.9)*daylight;
      }
      totalEmissiveRadiance+=filterColor*glass*reflection*(1.-shop*.21+.16*sgWet)*fade;
      base*=fade*(1.+(variation-.5)*(home?.107:.227)*clear+(column-.5)*.067);
      base*=1.-.25*(1.-smoothstep(.0,.15,uv.y));
      base*=mix(1.,.89+(roll-.5)*.45*clear,glass);
      relief*=1.-glass;
      weather=mix(weather,1.,glass*.93);
      if(uv.y<0.){base=xaCoat.rgb*.53;totalEmissiveRadiance=vec3(.0);}
    }
    ${courses}
    if(code==${BAY.roof}||code==${BAY.tiles}||code==${BAY.steel}){
      float grain=texture2D(xaRock,xaPoint.xz*.036).b-.501;
      weather*=clamp(1.+grain*1.55,.76,1.24);
    }
    if(code==${BAY.roof}){
      vec2 pad=uv*vec2(.74,.97);
      float cut=masonry(pad,vec2(1.),vec2(.013,.018),0.);
      float repair=sampleBay(floor(pad)+floor(97.*xaCoat.rg));
      float visibility=1.-smoothstep(.096,.44,max(length(dx),length(dy)));
      float stain=1.-smoothstep(.018,.113,abs(fract(pad.y+.5)-.5));
      float seal=smoothstep(.77,.91,repair)*smoothstep(-.034,.044,mottling+.32*rock.r);
      weather*=1.+visibility*((repair-.5)*.184-.243*cut-.093*stain-.224*seal);
    }
    if(code==${BAY.guard}){
      totalEmissiveRadiance+=base*glass*sgNight*vec3(1.2,.94,.68);
      totalEmissiveRadiance+=reflectedCity(ray,n,.39,.0,.5)*.51;
    }
    if(code==${BAY.earth}){
      float stain=texture2D(xaRock,p*.056).b-.501;
      float cover=smoothstep(-.017,.054,stain+mottling*.38+rock.b*.27);
      base=mix(base,vec3(.154,.132,.084),cover*.78);
      if(n.y>.65)base=mix(base,vec3(.083,.113,.046),.67*cover);
      weather*=clamp(1.+stain*1.83,.67,1.24);
      relief=.63;
    }
  }
  diffuseColor.rgb=base*weather*(1.-sgWet*.134);
`

export function glazing(uniforms,{slots,titles}){
  const material=new T.MeshLambertMaterial()
  let maps
  material.customProgramCacheKey=()=> 'xian-districts'
  material.onBeforeCompile=s=>{
    maps??={xaBays:{value:atlas(uniforms.compact?.value)},xaSign:{value:lettering(slots)},xaTitle:{value:lettering(titles,true)},
      xaRock:{value:plate('rock')},xaSky:{value:plate('sky')}}
    Object.assign(s.uniforms,uniforms,maps)
    s.vertexShader='attribute vec4 coat;\n'+vertex+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      xaPoint=position;xaNormal=normal;xaUV=uv;
      if(coat.w>=${SIGN}.)xaUV.x=floor(uv.x*.5)+.001+.998*mod(uv.x,2.);
      xaCoat=vec4(pow(coat.rgb/255.,vec3(2.2)),coat.w);
    `)
    s.fragmentShader=atmosphereFields+vertex+wall+joints+s.fragmentShader
      .replace('#include <color_fragment>',shading)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 slope=rock.r*vec3(n.z,.0,-n.x)+rock.g*vec3(.0,1.,.0);
        normal=normalize(normal+mat3(viewMatrix)*slope*relief);
      `)
  }
  return material
}
