import {DoubleSide,MeshLambertMaterial} from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {faceDirection} from '../render/face.js'
import {obstructions} from '../render/roofs.js'
import {paint} from '../heritage/finishes.js'
import {lettering} from './print.js'

export const P={
  ash:paint(0x8e8982,.093,1),white:paint(0xe6ddc8,.129,1),sand:paint(0xd8c3a2,.167,1),
  clay:paint(0xb3755b,.146,1),pink:paint(0xd5b6ac,.152,1),limestone:paint(0xd2cebd,.108,1),
  roof:paint(0x837e72,.08,1),shadow:paint(0x29272a),iron:paint(0x34363a,.083,0,.38),
  tin:paint(0x87888a,.073,0,.59),bronze:paint(0x916138,.325,0,.63),brass:paint(0xdbab62,.7,0,.76),
  lacquer:paint(0x8e2318,.45,0,.22),jade:paint(0x16524d,.238,0,.19),
  slate:paint(0x273435,.092,1),navy:paint(0x152739,.15,1,.27),
  mirror:paint(0x162d42,.056,2,.72),glass:paint(0x526b76,.155,2,.859),
  pane:paint(0x24313b,.301,3,.52),store:paint(0x745035,.637,3,.39,1),
  paving:paint(0xb8b2a8,.073,4,.17),charcoal:paint(0x67645f,.065,4,.23),
  floor:paint(0xd3b99a,.55,5,.28,2),cedar:paint(0x7c4731,.239,6,.19),
  maple:paint(0xbd8d59,.456,6,.26,2),ebony:paint(0x4b3028,.431,6,.17,2),
  shelf:paint(0xffffff,.41,9,.12,2),grill:paint(0x6b7071,.092,10,.19),
  tile:paint(0x465253,.143,11,.33),clock:paint(0xb7b29c,.341,12,.39,2),
  tactile:paint(0xc39853,.14,13),flute:paint(0xd0c3aa,.162,14,.246),
  wool:paint(0x243848,.59,15,.14,2),soil:paint(0x473729,.04),
  cream:paint(0xfff3c9,3.05,0,0,1),gold:paint(0xffb256,2.63,0,.18,1),
  ember:paint(0xff3210,3.36,0,.06,1),ice:paint(0x96d4ff,2.68,0,.21,1),
  lamp:paint(0xfffbdb,2.28,0,0,1),silk:paint(0xefe2ca,.69,0,.19,2),
  porcelain:paint(0xbbdad7,.59,0,.53,2)
}

const varyings=/* glsl */`
  varying vec3 street;
  varying vec2 panel;
  varying vec4 tint,finish;
`
const fields=faceDirection+obstructions+atmosphereFields+/* glsl */`
  uniform sampler2D eastStone,eastWords;
  float lot(vec2 xy){
    vec3 p=fract(xy.xyx*vec3(.194,.171,.113));
    p+=dot(p,p.yzx+17.44);
    return fract((p.x+p.z)*p.y);
  }
  vec2 seams(vec2 u,vec2 width){
    vec2 d=abs(fract(u+.5)-.5),px=max(fwidth(u),vec2(.00001));
    vec2 line=1.-smoothstep(width-px*.62,width+px*.62,d);
    return line*min(vec2(1.),2.*width/px)*(1.-smoothstep(.21,.75,px));
  }
  float hand(vec2 p,float angle,float len,float loose){
    vec2 arm=vec2(sin(angle),cos(angle));
    return length(p-arm*clamp(dot(p,arm),-loose,len));
  }
`

const surface=/* glsl */`
  float kind=floor(finish.x+.5),power=finish.y,gloss=finish.z;
  bool panes=kind==2.||kind==3.||kind==16.;
  bool flags=kind==4.||kind==13.;
  float fixture=floor(finish.w+.5);
  bool indoor=fixture==2.;
  float wet=indoor?0.:sgWet;
  vec3 n=surfaceFace(street);
  vec2 m=abs(n.y)>.72?street.xz:vec2(dot(street.xz,vec2(n.z,-n.x)),street.y);
  vec3 paint=tint.rgb,spill=vec3(0.);
  vec3 grain=texture2D(eastStone,m*.35).rgb-.5;
  float haze=texture2D(eastStone,m*vec2(.134,.055)).b-.5;
  float height=0.;
  vec3 lamp=fixture==1.?vec3(1.,.951,.85):indoor?vec3(1.,.836,.698):vec3(1.,.752,.53);
  float late=smoothstep(22.,23.2,sgHour)+1.-smoothstep(5.,6.9,sgHour);
  if(kind==7.){
    float alpha=texture2D(eastWords,panel).a;
    if(alpha<.139)discard;
    power*=smoothstep(.063,.726,alpha);
    paint*=min(1.,1.62*alpha);
  }else if(kind==8.){
    paint*=pow(texture2D(eastWords,panel).rgb,vec3(2.2));
  }else if(kind==1.||flags||kind==5.||kind==14.){
    vec2 pitch=flags?vec2(.82,.416):kind==5.?vec2(.693):vec2(1.19,.835);
    vec2 uv=kind==13.?vec2(panel.x,panel.y*.25):m/pitch;
    if(kind==4.)uv.x+=.5*mod(floor(uv.y),2.);
    vec2 joint=seams(uv,vec2(.004,.0055));
    float gap=max(joint.x,joint.y);
    float chip=lot(floor(uv));
    float grit=texture2D(eastStone,m*vec2(1.038,.116)).b-.5;
    paint*=clamp(.916+.177*chip+.65*grain.b+.67*haze+.326*grit-.56*gap,.24,1.32);
    height=.027*grain.b-.0041*gap;
    if(kind==13.||kind==14.){
      float u=kind==13.?panel.y:panel.x;
      float cut=(1.-smoothstep(.14,.328,abs(fract(u)-.5)))*(1.-smoothstep(.18,.84,fwidth(u)));
      paint*=.77+cut*.35;
      if(kind==13.)paint*=.92+.2*cut-.73*gap;
      height+=cut*(kind==13.?.009:.038);
    }
    if(kind==5.){
      float nearWall=min(panel.x,1.-panel.x);
      paint*=.63+.37*smoothstep(.001,.089,min(nearWall,panel.y));
      float stripe=abs(fract(panel.y*4.)-.5);
      spill=vec3(.184,.123,.067)*exp(-23.*stripe);
    }
  }else if(panes){
    vec2 uv=kind==16.?vec2(panel.x,street.y*.237):panel;
    vec2 bay=fract(uv),cell=floor(uv);
    float id=lot(cell);
    vec2 mullion=seams(uv,vec2(.012,.021));
    float frame=max(mullion.x,mullion.y);
    float shrink=1.-smoothstep(.21,.96,fwidth(panel.x));
    float room=lot(cell*1.7954+.784);
    float glow=step(.57+.24*late,room);
    paint*=.67+.41*id+.098*grain.r;
    if(kind==3.){
      float bunch=.062+.38*room;
      float pleat=.14*sin(panel.x*117.)*(1.-smoothstep(.014,.084,fwidth(panel.x)));
      float drawn=smoothstep(.36-bunch,.44-bunch,abs(bay.x-.5));
      float cloth=.143+.64*drawn+pleat*drawn;
      float top=.31+.58*smoothstep(.33,1.04,bay.y);
      if(fixture==1.){
        cloth=.53+.27*id+.14*sin(panel.x*23.)*shrink;
        glow=1.-.72*late;
        float bulb=pow(max(0.,cos(bay.x*6.283)),8.)*pow(bay.y,4.);
        spill+=vec3(.75,.48,.29)*bulb;
      }
      paint=mix(paint,vec3(.559,.415,.295),cloth*.39);
      spill+=vec3(.964,.531+.21*room,.26+.22*id)*glow*(.15+cloth)*top*(.11+.74*sgNight);
    }else{
      spill+=vec3(.173,.135,.078)*step(.88,room)*sgNight*(.33+bay.y*.59);
    }
    paint*=1.-.81*frame;
    spill*=1.-.84*frame;
    gloss*=1.-.77*frame;
    if(kind==16.){
      float dy=abs(panel.y);
      float px=max(.0001,fwidth(panel.y));
      float strip=max(0.,min(dy+px*.5,.143)-max(dy-px*.5,-.143))/px;
      float pool=.061*exp(-3.51*dy);
      spill+=vec3(.95,.782,.455)*(1.13*strip+pool)*mix(.59,1.,sgNight);
      spill+=vec3(.001,.035,.066)*sgNight;
    }
  }else if(kind==6.){
    float u=m.x*86.+6.*haze;
    float wood=sin(u)*.087*(1.-smoothstep(1.,7.,fwidth(u)));
    paint*=.97+wood+.49*grain.b+1.2*haze;
    height=.0037*wood;
  }else if(kind==9.){
    vec2 row=vec2(panel.x*18.,panel.y);
    row.x+=.23*row.y+floor(row.y)*2.76+.077*sin(3.1*row.x);
    vec2 id=floor(row);
    float dye=lot(id),tone=lot(id+5.714);
    vec3 book=mix(vec3(.036,.082,.196),vec3(.855,.684,.457),tone);
    if(dye<.18)book=vec3(.592,.053,.028);
    else if(dye<.34)book=vec3(.024,.152,.167);
    else if(dye<.46)book=vec3(.91,.847,.771);
    else if(dye<.52)book=vec3(.79,.325,.013);
    book*=.676+.34*tone;
    float side=fract(row.x),page=fract(row.y);
    float border=smoothstep(0.,.083,min(side,1.-side));
    vec2 letter=vec2(side,fract(page*8.+dye));
    float stroke=min(abs(letter.x-.51),abs(letter.y-.58));
    float ink=step(stroke,.084)*step(max(abs(letter.x-.5),abs(letter.y-.56)),.246);
    ink*=step(.32,page)*step(page,.769);
    vec3 type=book.g>.39?vec3(.049,.023,.013):vec3(.95,.745,.461);
    book=mix(book,type,ink*.87+.47*step(abs(page-.16),.043)*step(.52,tone));
    book*=border*(1.-smoothstep(.723+.218*tone,.834+.166*tone,page));
    paint=mix(book,vec3(.26,.144,.102),smoothstep(.54,2.,fwidth(row.x)));
  }else if(kind==10.||kind==11.){
    vec2 uv=panel;
    vec2 joint=seams(uv,vec2(.045,.081));
    float shade=kind==10.?joint.y:joint.x;
    float fold=sin((kind==10.?uv.y:uv.x)*6.2832);
    fold*=1.-smoothstep(.17,.89,kind==10.?fwidth(uv.y):fwidth(uv.x));
    paint*=.91+.33*fold-.68*shade+grain.b;
    height=.012*fold;
  }else if(kind==12.){
    vec2 p=2.*panel-1.;
    float r=length(p);
    if(r>1.)discard;
    float theta=atan(p.x,p.y+.00001);
    float ticks=abs(fract(theta*1.909859+.5)-.5);
    float rim=1.-smoothstep(.71,.736,r)+smoothstep(.868,.926,r);
    float hour=hand(p,sgHour*.523599,.46,.084);
    float minute=hand(p,sgHour*6.283185,.683,.16);
    float mask=min(hour-.048,minute-.024);
    if(mask<.0||r<.087||ticks<.047&&rim<.5||abs(r-.928)<.023){
      paint=indoor?paint*.074:vec3(.167,.244,.305);
    }
  }else if(kind==15.){
    float pleat=cos(8.*m.x+2.37*m.y)+sin(44.*m.x+grain.r);
    paint*=.86+.117*pleat+.24*grain.b;
    height=.009*pleat;
  }
  float hours=indoor?.67:fixture==1.?.34:.022;
  power*=mix(1.,indoor?.51:.62,late);
  diffuseColor.rgb=paint*tint.a*(1.-wet*(flags?.336:.079));
  totalEmissiveRadiance=tint.a*(spill+lamp*paint*power*mix(hours,1.,sgNight));
`

const reflect=/* glsl */`
  vec3 eye=normalize(vViewPosition);
  float rim=pow(1.-clamp(dot(normal,eye),0.,1.),3.);
  vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
  float shine=gloss+wet*(flags?.42:.056);
  if(shine>.25&&!indoor){
    float sun=max(0.,dot(ray,sgLightDir));
    outgoingLight+=sgSunTint*(.36+.67*rim)*sgDirect*shine*pow(sun,33.+128.*shine);
  }
  if(panes||kind==5.||flags&&wet>.04){
    vec3 sky=mix(sgAir,sgZenith,smoothstep(.07,.79,ray.y));
    float shade=.19+.032*cos(24.*ray.x)+.044*sin(19.*ray.z);
    float blocked=1.-smoothstep(shade-.065,shade+.065,ray.y);
    float range=length(cameraPosition-street);
    if(panes&&range<152.&&sgDay>.01){
      float silhouette=0.;
      for(int i=0;i<7;i++){
        float k=float(i);
        vec3 at=street+ray*(4.+k*6.21+k*k*1.22);
        vec4 roof=textureLod(xaRoof,xaRoofUV(at),.52);
        silhouette=max(silhouette,xaBlock(roof,at.y,2.36));
      }
      blocked=mix(blocked,silhouette,1.-smoothstep(106.,151.,range));
    }
    float floors=cos(ray.y*75.+grain.b*1.4);
    float lit=abs(floors)*(.77+.23*cos(ray.x*42.+ray.z*37.));
    vec3 other=mix(vec3(.039,.044,.054),vec3(.255,.201,.145),.4+lit*.6);
    vec3 light=mix(vec3(.055,.065,.069),sky,smoothstep(-.126,.056,ray.y));
    light=mix(light,other,blocked*smoothstep(-.191,.016,ray.y));
    if(kind==5.)light=vec3(.31,.241,.188);
    else light*=vec3(.811,.924,1.)*mix(1.,.079,sgNight);
    outgoingLight+=light*shine*(.403+.42*rim);
  }
  #include <opaque_fragment>
  #ifndef TONE_MAPPING
    if(flags&&n.y>.84)gl_FragColor.a=.125;
  #endif
`

const materials=new WeakMap()
let words
export function finish(uniforms,clear=false){
  if(!materials.has(uniforms))materials.set(uniforms,new Map())
  const cache=materials.get(uniforms)
  if(cache.has(clear))return cache.get(clear)
  const material=new MeshLambertMaterial({side:DoubleSide,flatShading:true,transparent:clear,
    depthWrite:!clear,opacity:clear?.243:1})
  material.forceSinglePass=true
  material.customProgramCacheKey=()=>clear?'east-glazing':'east-masonry'
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms,{eastStone:{value:plate('rock')},eastWords:{value:words??=lettering()}})
    shader.vertexShader=varyings+'attribute vec4 pigment,inlay;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      street=position;
      panel=uv;
      tint=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
      finish=inlay*vec4(1.,.05,.00392157,1.);
    `)
    shader.fragmentShader=varyings+fields+shader.fragmentShader
      .replace('#include <color_fragment>',surface)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
        vec3 da=cross(b,normal),db=cross(normal,a);
        vec3 slope=da*dFdx(height)+db*dFdy(height);
        normal=normalize(normal-slope/max(abs(dot(da,a)),.0000001));
      `)
      .replace('#include <opaque_fragment>',reflect)
  }
  cache.set(clear,material)
  return material
}
