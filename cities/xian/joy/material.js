import {DoubleSide,MeshLambertMaterial} from 'three'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {plate} from '../../../src/models/materials/stone.js'
import {prints,signs} from '../mall/art.js'
import {labels} from './surfaces.js'
import {fields} from './light.js'

const varyings=`
 varying vec3 scenePoint;
 varying vec2 repeatUV;
 varying vec4 stain,kind;
`
const vertex=`
 #include <begin_vertex>
 bool tread=abs(inlay.x-19.)<.5;
 if(tread&&joyDrive>.5){
  vec2 stepSize=(inlay.yz-128.)/vec2(360.,610.);
  transformed.xy+=stepSize*(fract(sgTime*(inlay.w*.01))-.5);
 }
 scenePoint=transformed-cameraPosition;
 stain=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
 repeatUV=uv;
 kind=inlay*vec4(1.,.05,.00392157,1.);
 if(tread)kind.w=1.;
`

const shade=`
 int k=int(kind.x+.5);
 vec3 n=surfaceFace(scenePoint);
 vec3 eye=normalize(scenePoint);
 vec3 ray=reflect(eye,n);
 vec3 p=scenePoint+cameraPosition;
 vec2 tex=repeatUV;
 float angle=pow(1.-clamp(abs(dot(n,eye)),0.,1.),3.);
 vec2 local=p.xz-vec2(1324.,4776.125);
 vec2 st=abs(n.y)>.66?local:vec2(dot(local,vec2(n.z,-n.x)),p.y-427.22);
 vec3 albedo=stain.rgb;
 vec3 extra=vec3(0.);
 bool indoor=abs(kind.w-1.)<.1;
 bool signLight=kind.w>1.5;
 float open=smoothstep(7.75,10.,sgHour)*(1.-smoothstep(22.,23.58,sgHour));
 float light=kind.y;
 float metal=kind.z;
 float night=sgNight;
 vec3 lamp=vec3(1.,.815,.648);

 if(k>=41&&k<200){
   float ink=texture(joyType,vec3(tex.x,1.-tex.y,float(k-41))).r;
   if(ink<.327)discard;
   albedo*=smoothstep(.27,.73,ink);
 }else if(k==18){
   vec2 grid=(p.xz-vec2(1279.5,4753.875))*.575;
   float joints=grout(grid,.038);
   vec3 sky=mix(vec3(.135,.156,.184),vec3(1.237,1.554,1.815),sgDay);
   float lit=1.-joints*.91;
   albedo*=.16+.31*lit;
   extra+=lit*sky*(n.y<0.?1.04:.26);
 }else if(k==40){
   albedo*=1.-.48*joint(st.y*8.,.123);
 }else if(k==39){
   extra=marine(local*vec2(.181,.189))*1.47;
 }else if(k>=24&&k<39){
   albedo*=texture(joyPosters,vec3(tex.x,1.-tex.y,float(k-24))).rgb;
 }else if(k==201||k==200){
   float power=.25+.56*angle;
   vec3 sky=horizonColor(ray);
   extra=power*sky*(.78-.47*night);
   albedo*=1.-.51*angle;
   if(k==201){
    float bands=joint(tex.y*12.,.071);
    extra+=night*lantern(tex)*(.96+.96*open)*(1.-.32*bands);
    albedo*=.78-.238*bands;
   }
 }else if(k==202){
   vec2 blade=(tex-.5)*2.;
   float radius=length(blade);
   if(radius>.998)discard;
   float t=atan(blade.y,blade.x+.0001);
   float bars=joint(t*3.81972,.041);
   float rim=smoothstep(.854,.937,radius);
   float grid=joint(radius*9.,.083);
   float motor=1.-smoothstep(.156,.202,radius);
   float dark=sin(t*7.+radius*4.);
   albedo*=.147+.398*smoothstep(-.12,.187,dark)+.381*grid+.317*bars+.97*rim+.63*motor;
 }else if(k==203){
   float seam=grout(tex,.028);
   float pane=cell(floor(tex));
   float intensity=.65+.632*angle+.3*pane;
   albedo*=intensity*(1.-.73*seam);
   extra=horizonColor(ray)*(.154+.414*angle)*(1.-seam);
   extra+=night*lamp*(.012+.049*pane)*(1.-seam);
 }else if(k==15){
   float blade=st.y*7.3;
   albedo*=.651+.39*cos(blade*6.283)*(1.-smoothstep(.14,1.,fwidth(blade)));
 }else if(k==21){
   float wave=fract(tex.x/.207);
   float cover=1.-smoothstep(.017,.109,fwidth(tex.x));
   float rib=cos(6.283*wave);
   albedo*=.924+cover*(.21*rib-.31*joint(wave,.038));
   albedo*=1.-.36*joint(tex.y/.291,.026);
   extra=vec3(.017,.022,.026)*(.17+.83*sgDay)*(.45+cover*.32*rib);
 }else if(k==20){
   float u=tex.x/.331;
   float fine=1.-smoothstep(.08,.92,fwidth(u));
   float panel=cell(vec2(floor(u),floor(tex.y/5.35)))-.5;
   float rib=cos(6.283*u);
   vec3 sky=horizonColor(ray);
   albedo*=1.+fine*(.05*rib+.046*panel)-.39*joint(u,.028);
   albedo*=1.-.19*joint(tex.y/5.35,.003);
   extra=sky*(.118+.17*angle)+.019*sgDay;
   light*=.64+.47*smoothstep(.0,.49,fract(tex.y/5.35));
 }else if(k==6||k==7){
   vec2 unit=fract(tex);
   float id=cell(floor(tex));
   float row=cell(vec2(3.,floor(tex.y)));
   float fill=step(.109,unit.y)*step(unit.y,.694+.186*id);
   float base=1.-smoothstep(.045,.072,unit.y);
   vec3 tint=mix(vec3(.46,.14,.074),vec3(.141,.291,.385),id);
   if(k==7)tint=mix(vec3(.755,.374,.057),vec3(.594,.574,.428),id);
   albedo=mix(.49*albedo,tint*(.5+.56*row),fill);
   albedo*=1.-.39*grout(tex,.027)+.15*cos(unit.x*6.28);
   albedo+=vec3(.357,.288,.188)*step(.43,id)*step(abs(unit.y-.367),.068)*fill;
   extra=lamp*(.571*base+.29*pow(unit.y,4.));
 }else if(k==22||k==23){
   float id=cell(vec2(floor(tex.x),3.));
   float u=abs(fract(tex.x)-.5),v=tex.y;
   if(k==23){
    if(v>.95-.396*u||v<.082*id||u>.461||(u>.308+.1*id-.074*v&&v<.48+.32*u))discard;
    albedo*=.74+.42*id+.12*cos(u*27.);
   }else{
    v/=.48+.51*id;
    if(v>1.||u>(v>.77?.17:.31+.06*id))discard;
    if(v>.77)albedo=vec3(.737,.523,.224);
    else albedo=mix(albedo*(.48+.68*id),vec3(.97,.83,.66),step(abs(v-.46),.105));
   }
 }else if(k==19){
   if(p.x<tex.x||p.x>tex.y)discard;
   float groove=sin(525.*p.z)*(1.-smoothstep(.002,.019,fwidth(p.z)));
   albedo*=1.+.36*groove;
 }else if(k==11){
   diffuseColor.a=.184+.17*angle+.037*joint(tex.x,.016);
   extra+=vec3(.24,.259,.277)*(.37+angle);
 }else if(k==8){
   float grain=texture2D(joyRock,st*vec2(1.42,.076)).b-.5;
   albedo*=1.+.34*grain-.28*joint(st.x*5.46,.025);
 }else if(k==5||k==4){
   vec3 pool=downlight(p.xz,0.);
   float tile=grout(st/(k==4?1.28:2.41),.0028);
   float noise=texture2D(joyRock,st*.17).b-.5;
   albedo*=1.-.37*tile+noise*.116;
   if(k==5){
    extra+=lamp*(pool.x*.039+pool.y*.62+pool.z*3.66);
   }else{
    float up=max(.01,ray.y);
    vec2 hit=p.xz+ray.xz*4.52/up;
    vec3 bounce=downlight(hit,1.48);
    extra+=lamp*(pool.x*.086+bounce.x*.052+bounce.y*.055+bounce.z*.09);
    if(abs(local.y)<6.6)extra+=marine(local*vec2(.154,.103))*.092;
   }
 }else if(k==2||k==3||k==17){
   float grain=texture2D(joyRock,st*.253).b-.5;
   float mineral=texture2D(joyRock,st*.063).g-.5;
   vec2 unitGrid=st/(k==17?vec2(2.1):vec2(.96,.54));
   if(k==3)unitGrid.x+=.5*floor(unitGrid.y);
   if(k==17)albedo*=.716+.194*cell(floor(unitGrid))+.092*mineral;
   albedo*=1.+grain*.394+mineral*.31-.39*grout(unitGrid,.0074);
   if(k==3&&n.y>.71&&p.y<428.&&night>0.){
    vec2 f=p.xz-vec2(1356.56,4834.5);
    vec2 u=vec2(.851*f.x-.526*f.y,.526*f.x+.851*f.y);
    float lightbox=exp(-dot(u,u)*.0021)*night;
    float strips=exp(-abs(u.y-5.)*.096);
    vec3 pool=lantern(vec2(u.x*.81,u.y*.066+4.));
    extra+=lightbox*(.038*lamp+.259*pool*strips)*(.41+.59*open);
   }
   if(n.y>.73&&sgWet>0.&&!indoor){
    float wet=sgWet*clamp(.713+mineral*1.75,.0,1.);
    albedo*=1.-.22*wet;
    extra+=wet*(.061+.39*angle)*horizonColor(ray);
   }
 }
 diffuseColor.rgb=albedo*stain.a;
 if(signLight)totalEmissiveRadiance=diffuseColor.rgb*light*(.55+.39*night)*(.44+.56*open);
 else if(!indoor)totalEmissiveRadiance=diffuseColor.rgb*light*night;
`

const finish=`
 if(indoor){
   float upper=smoothstep(424.,448.,p.y);
   float well=dayWell(p.xz);
   float sky=sgDay*well*(.05+.74*upper);
   vec3 warm=mix(vec3(.095,.085,.079),vec3(.517,.437,.385),open);
   vec3 wash=warm*(1.-.31*well)+sky*vec3(.817,1.,1.151);
   if(k==5)wash*=.552;
   if(k==4)wash*=1.104;
   float side=.752+.178*n.y+.091*n.x-.072*n.z;
   float spec=pow(max(.0,ray.y),5.);
   outgoingLight=diffuseColor.rgb*wash*side+metal*vec3(.76,.69,.62)*(.076*spec+.14*angle);
 }else if(signLight)outgoingLight=mix(totalEmissiveRadiance,outgoingLight,.21);
 outgoingLight+=extra;
 #include <opaque_fragment>
`
const cache=new WeakMap()
let typeMap

export function surface(uniforms,joy,clear=false){
  let pair=cache.get(uniforms)
  if(!pair)cache.set(uniforms,pair=new Map())
  if(pair.has(clear))return pair.get(clear)
  const m=new MeshLambertMaterial({side:DoubleSide,flatShading:true,transparent:clear,depthWrite:!clear})
  const joyDrive={value:0}
  m.onBeforeRender=()=>{joyDrive.value=joy.powered?1:0}
  m.forceSinglePass=true
  m.customProgramCacheKey=()=>clear?'joy-glass':'joy-solid'
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms,{
      joyDrive,joyRock:{value:plate('rock')},joySky:{value:plate('sky')},
      joyType:{value:typeMap??=signs(labels)},joyPosters:{value:prints()}
    })
    s.vertexShader='uniform float sgTime,joyDrive; attribute vec4 pigment,inlay;\n'+varyings+
      s.vertexShader.replace('#include <begin_vertex>',vertex)
    s.fragmentShader=atmosphereFields+varyings+fields+s.fragmentShader
      .replace('#include <color_fragment>',shade)
      .replace('#include <opaque_fragment>',finish)
  }
  pair.set(clear,m)
  return m
}
