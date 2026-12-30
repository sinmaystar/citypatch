import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {signUV,words} from './signs.js'
import {CAST,GLASS,VENT,DECK,TYPE,STRIPE,LIGHT,SHEET,PAVING,LATTICE,CABIN,PIER,FLOOR,DOORS,EDGE,LINING} from './finish.js'

const finishes=new WeakMap()
const fields=`
  varying vec3 xaSurface,xaPos;
  varying vec4 xaAxes,xaPaint;
  varying vec2 xaInk,xaWall;
`
const functions=`
  uniform sampler2D xaQuarry,xaDome,xaWord;
  float perBay(vec2 st){
    vec3 a=fract(st.xyx*vec3(.193,.138,.173));
    a+=dot(a,a.zxy+12.88);
    return fract((a.x+a.y)*a.z);
  }
  float joinAt(float t,float halfWidth){
    float d=max(fwidth(t),.0004);
    return (1.-smoothstep(halfWidth-d*.46,halfWidth+d*.46,abs(fract(t+.5)-.5)))
      *(1.-smoothstep(.3,.87,d));
  }
  float gridAt(vec2 p,vec2 w){
    return max(joinAt(p.x,w.x),joinAt(p.y,w.y));
  }
  vec3 platformGlass(vec2 p,vec3 n,vec3 eye,float fres,vec3 paint,int part){
    vec2 q=p*vec2(.656,.615);
    vec2 bay=floor(q);
    float hash=perBay(bay);
    float frame=gridAt(q,vec2(.015,.009));
    vec3 dir=reflect(eye,n);
    dir.y+=.009*sin(q.x*6.283)+(hash-.5)*.022;
    vec2 st=vec2(atan(dir.x,-dir.z)*.159155+1.034+sgTime*.000047,
      asin(clamp(dir.y,0.,1.))*.63662);
    vec3 clouds=mix(sgAir,textureLod(xaDome,st,1.8).rgb,.82*(1.-sgOvercast));
    vec3 view=xaPos+dir*67.;
    float u=dot(view.xz,vec2(n.z,-n.x));
    float height=perBay(vec2(floor(u/23.),3.));
    float horizon=smoothstep(-.37,.09,dir.y-.29*height*height);
    vec3 low=vec3(.067,.086,.092)*(.75+.38*height);
    low+=.19*vec3(.92,.62,.28)*step(.936,perBay(floor(vec2(u,view.y)*.39)))*sgNight;
    vec3 sky=mix(low,clouds*vec3(.45,.56,.65),horizon)*(.23+.77*sgDay);
    vec2 recede=q+vec2(dot(eye.xz,vec2(n.z,-n.x)),eye.y)/max(.19,-dot(n,eye));
    float post=joinAt(recede.x*.42,.085);
    float light=joinAt(recede.y*1.36,.052)*(1.-post);
    vec3 interior=mix(vec3(.35,.274,.181),vec3(.316,.339,.294),step(.55,perBay(floor(recede*.35))));
    float cabin=part==${CABIN}?.74:part==${DOORS}?.46:1.;
    vec3 hall=interior*(.35+.57*sgNight)*(.21+.86*light)*(.39+.61*cabin)*(1.-.82*post);
    float blinds=joinAt(q.y*11.,.178)*step(.76,hash);
    vec3 wall=mix(hall,sky,.65+.3*fres-.29*sgNight)*(.85+.17*hash-.16*blinds);
    return mix(wall,paint*(.28+.39*sgDay),frame);
  }
`

const paint=`
  int part=int(xaPaint.a+.5);
  vec3 n=normalize(xaSurface)*(gl_FrontFacing?1.:-1.);
  vec3 eye=normalize(xaPos-cameraPosition);
  float fres=pow(1.-abs(clamp(dot(n,eye),-1.,1.)),3.);
  vec3 tint=xaPaint.rgb;
  vec2 p=xaWall;
  float shade=0.;
  float dusk=sgNight;
  float shine=0.;
  if(part==${TYPE}){
    float a=texture2D(xaWord,xaInk,-.41).a;
    if(a<.32)discard;
    totalEmissiveRadiance+=tint*min(1.,a*1.31)*(.114+1.87*dusk);
  }else if(part==${GLASS}||part==${CABIN}||part==${DOORS}){
    totalEmissiveRadiance+=platformGlass(p,n,eye,fres,tint,part);
    tint*=.19;
    shine=.17;
  }else if(part==${LIGHT}){
    totalEmissiveRadiance+=tint*(.81+3.44*dusk);
  }else if(part==${STRIPE}){
    float dark=step(.52,fract(p.x*.56+p.y*1.51));
    tint*=1.-.93*dark;
    totalEmissiveRadiance+=tint*vec3(.8,.55,.36)*dusk*.47;
  }else if(part==${VENT}){
    float slot=joinAt(p.y*7.88,.175);
    tint*=.51+.53*slot;
    tint*=1.-.35*joinAt(p.x*.62,.017);
  }else if(part==${PAVING}){
    vec2 tile=p*vec2(1.37,2.73);
    tile.x+=.5*mod(floor(tile.y),2.);
    float joint=gridAt(tile,vec2(.009,.016));
    float gravel=texture2D(xaQuarry,p*.39).r;
    tint*=(.56+.57*gravel+.19*perBay(floor(tile))-.18*joint)*(1.-.18*sgWet);
    shine=.043+.22*sgWet;
    totalEmissiveRadiance+=tint*vec3(.183,.166,.14)*dusk;
  }else if(part==${LINING}){
    vec2 tile=p*vec2(2.5,4.86);
    float joint=gridAt(tile,vec2(.012,.019));
    float streak=texture2D(xaQuarry,p*vec2(.38,.079)).r;
    float dirty=smoothstep(.43,.65,streak);
    tint*=(.82+.26*streak-.32*joint)*(1.-.163*dirty-.077*perBay(floor(tile)));
    shade=.85;
    float h=smoothstep(.1,3.8,xaAxes.y);
    totalEmissiveRadiance+=tint*vec3(.089,.082,.068)*(.53+.93*h);
  }else if(part==${PIER}||part==${CAST}||part==${DECK}){
    vec2 brick=part==${PIER}?p*vec2(.83,.79):p*vec2(.396,.837);
    float rough=texture2D(xaQuarry,p*.239).g;
    float rain=texture2D(xaQuarry,p*vec2(.31,.084)).r;
    float joint=gridAt(brick,vec2(.003,.009));
    tint*=(.59+.59*rough+.18*rain)*(1.-.31*joint-.052*perBay(floor(brick)));
    if(part==${PIER}){
      float occlusion=smoothstep(-.21,1.42,xaAxes.y)*smoothstep(.26,2.2,-xaAxes.w);
      tint*=.58+.42*occlusion;
      tint*=1.-(.097+.23*sgWet)*smoothstep(.32,.6,rain);
      shade=(1.-smoothstep(.16,4.7,-xaAxes.w))*.92;
    }else if(part==${DECK}){
      float rib=joinAt(p.y*.72,.062);
      tint*=.864+.14*rib;
      shade=.83;
    }
    totalEmissiveRadiance+=vec3(.11,.1,.088)*dusk*tint;
  }else if(part==${SHEET}){
    float seam=joinAt(p.x*2.17,.026);
    float halfSeam=joinAt(p.x*2.17-.049,.012);
    tint*=.958-.22*seam+.094*halfSeam-.042*perBay(vec2(floor(p.x*2.17),1.));
    shine=.055+.15*sgWet;
  }else if(part==${LATTICE}){
    tint*=1.-.35*gridAt(p*vec2(.62,2.4),vec2(.019,.031));
    totalEmissiveRadiance+=tint*(.06+.34*dusk);
  }else if(part==${FLOOR}){
    tint*=1.-.28*gridAt(p*1.43,vec2(.006));
    shade=.72;
    totalEmissiveRadiance+=tint*vec3(.35,.32,.28)*(.11+.74*dusk);
  }else{
    float seam=gridAt(p*vec2(.599,1.46),vec2(.006,.008));
    tint*=1.-seam*.24;
    shine=.049;
    if(part==${EDGE})totalEmissiveRadiance+=tint*(.105+.69*dusk);
  }
  if(shine>.0){
    float highlight=pow(max(0.,dot(reflect(eye,n),sgLightDir)),36.);
    totalEmissiveRadiance+=shine*(sgAir*fres*sgDay+sgSunTint*sgDirect*highlight);
  }
  diffuseColor.rgb=tint;
`

export function finish(u){
  if(finishes.has(u))return finishes.get(u)
  const m=new T.MeshLambertMaterial({side:T.DoubleSide})
  m.customProgramCacheKey=()=> 'xian-viaducts'
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,u,{xaQuarry:{value:plate('rock')},
      xaDome:{value:plate('sky')},xaWord:{value:words()}})
    shader.vertexShader='attribute vec4 coat,axes;attribute vec2 wall;\n'+fields+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        xaSurface=normal;xaPos=position;xaAxes=axes;xaWall=wall;
        xaPaint=vec4(pow(coat.rgb/255.,vec3(2.2)),coat.w);
        xaInk=vec2(0.);
        if(coat.w==${TYPE}.){${signUV}}
      `)
    shader.fragmentShader=atmosphereFields+fields+functions+
      shader.fragmentShader.replace('#include <color_fragment>',paint)
        .replace('#include <lights_fragment_end>',`
          #include <lights_fragment_end>
          reflectedLight.directDiffuse*=1.-shade;
        `)
  }
  finishes.set(u,m)
  return m
}
