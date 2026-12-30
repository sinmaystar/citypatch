import {faceDirection} from '../render/face.js'
import * as T from 'three'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {plate} from '../../../src/models/materials/stone.js'
import {paint} from '../heritage/finishes.js'
import {atriumLight} from './illumination.js'
import {prints,signs,posterStart,signStart} from './art.js'

export const room=(color,gloss=0,format=0)=>paint(color,0,format,gloss,1)
export const light=(color,power=2)=>paint(color,power,0,0,2)
export const M={
 stone:paint(0xb5aa98,.13,2),pearl:paint(0xe3e0da,.24,2),smoke:paint(0x585861,.12,2),
 pale:paint(0x9b958a,.12),wall:paint(0xc1b8a9,.18,2),jamb:paint(0x383538,.1),
 office:paint(0x154265,.1,1,.62),bay:paint(0x254b61,.1,1,.39),curve:paint(0x145c78,.14,1,.76),
 curtain:paint(0x286a7e,.1,1,.79),reveal:paint(0x03151e,.1,1,.72),returnGlass:paint(0x0e3047,.1,1,.74),
 panel:paint(0x606a6f,.137),ochre:paint(0xca8e4d,.33),
 bronze:paint(0x948968,.48),opal:paint(0xe1eeeb,.42),
 display:paint(0x223443,.12,1,.28),top:paint(0xafa69b,0,3),street:paint(0xada8a0,.18,3),
 satin:paint(0x969da1,.19,9,.55),alloy:paint(0xb0b6b5,.22,0,.61),charcoal:paint(0x252f39,.09,0,.38),
 amber:light(0xffac57,2.48),white:light(0xfff1d9,3.55),cove:light(0xffdbad,1.88),
 cool:light(0xd7f3ff,2.4),rose:light(0xff2040,2.85),red:light(0xff3124,2.74),
 floor:room(0xd4cabc,.43,4),contact:room(0xd4cabc,.43,16),
 ceiling:room(0xe0d8cd,0,5),column:room(0xc9c0b9,.23,8),
 fascia:room(0xe7e6e2,.15,2),board:room(0x302529,.1),ivory:room(0xf6f1e7,.15),base:room(0x736963),
 lacquer:room(0x811e16,.36),teak:room(0x805135,.16,8),edge:room(0x353334,.41),
 mirror:room(0x584c47,.14,40),steel:room(0x686963,.82,9),brass:room(0xc89855,.88,9),champagne:room(0xddd8c8,.95,9),
 dark:room(0x1e1c1d,.15),frost:room(0x739b9f,.32),pool:room(0x245355,.33,10),
 glass:room(0x8dbec4,.55,11),water:room(0xbeeaff,.43,12),mist:room(0xd6f7ff,.24,13),
 tread:room(0x464340,.36,14),vent:paint(0x33353a,.06,15,.36),
 roof:paint(0x9d9b94,.1,17,.24),parking:room(0x9f9d94,.22,17),skylight:paint(0x94c8dd,.08,18,.71),
}

const varyings=`
 varying vec3 scenePoint;
 varying vec2 faceUV;
 varying vec4 stain,coating;
`
const fields=`
  ${faceDirection}
 uniform sampler2D sagaRock,sagaSky;
 uniform highp sampler2DArray sagaType,sagaPoster;

 float cell(vec2 p){
  vec3 q=fract(p.xyx*vec3(.15276,.17815,.10735));
  q+=dot(q,q.yzx+33.112);
  return fract((q.x+q.y)*q.z);
 }
 float seam(vec2 uv,float gap){
  vec2 d=.5-abs(fract(uv)-.5);
  float blur=max(.0003,length(fwidth(uv))*.34);
  return (1.-smoothstep(gap-blur,gap+blur,min(d.x,d.y)))*(1.-smoothstep(.037,.11,blur));
 }
 // Thin silicone joints on the west tower. Integrate each seam over
 // the pixel footprint to avoid flashing verticals in a moving view.
 float gasket(vec2 uv){
  vec2 d=.5-abs(fract(uv)-.5);
  vec2 area=max(vec2(.001),fwidth(uv));
  vec2 radius=vec2(.016,.012);
  vec2 ink=max(vec2(0.),min(d+.5*area,radius)-max(d-.5*area,-radius))/area;
  return max(ink.x,ink.y)*(1.-smoothstep(.41,.94,max(area.x,area.y)));
 }
 float band(float x,float radius){
  float b=max(.0003,fwidth(x));
  return 1.-smoothstep(radius-b,radius+b,abs(x));
 }
 ${atriumLight}
 vec3 reflection(vec3 ray,vec3 n){
  vec3 r=reflect(ray,n);
  vec2 uv=vec2(atan(r.x,-r.z)*.159155+1.033,max(0.,r.y)*.68);
  vec3 cloud=textureLod(sagaSky,uv,2.3).rgb;
  vec3 sky=mix(sgAir,sgZenith,smoothstep(.03,.68,r.y));
  sky=mix(sky,cloud,.68*sgDay*(1.-sgOvercast));
  float street=cell(vec2(floor(uv.x*66.),1.));
  float height=.135+.47*street-(scenePoint.y+cameraPosition.y)*.002+.821;
  vec2 wall=vec2(uv.x*571.,(r.y-height)*36.);
  float pane=step(.13,fract(wall.x))*step(.33,fract(wall.y));
  vec3 city=vec3(.082,.077,.075)*(.84+1.3*street-.74*pane)*sgDay;
  city+=sgNight*pane*vec3(.19,.104,.047)*step(.79,cell(floor(wall)));
  return mix(city,sky,smoothstep(height-.02,height+.02,r.y))+
   sgSunTint*sgDirect*4.5*pow(max(0.,dot(sgSolar,r)),522.);
 }
`

const shade=`
 int k=int(coating.x+.5);
 vec3 albedo=stain.rgb;
 vec2 uv=faceUV;
 vec3 p=scenePoint+cameraPosition;
 vec3 n=surfaceFace(scenePoint);
 vec3 look=normalize(scenePoint);
 float horizon=pow(1.-clamp(abs(dot(n,look)),0.,1.),3.);
 float metal=coating.z;
 float light=coating.y;
 float night=sgNight;
 float open=smoothstep(6.7,9.1,sgHour)*(1.-smoothstep(22.,23.7,sgHour));
 float indoor=.66+.34*open;
 bool room=abs(coating.w-1.)<.1;
 bool bright=coating.w>1.5;
 bool roof=abs(n.y)>.7;
 vec2 mapPoint=roof?p.xz:vec2(p.x*n.z-(p.z-3983.)*n.x,p.y);
 float mineral=0.;
 float grain=0.;
 if((k>=2&&k<=5)||k==8||k==16||k==17){
  grain=texture2D(sagaRock,mapPoint*.24).b-.5;
  mineral=texture2D(sagaRock,mapPoint*vec2(.057,.107)).b-.5;
 }
 vec3 extra=vec3(0.);
 float power=1.;
 if(k>=${signStart}){
  float ink=texture(sagaType,vec3(uv.x,1.-uv.y,float(k-${signStart}))).r;
  if(ink<.35)discard;
  albedo*=smoothstep(.26,.74,ink);
 }else if(k==39){
  if(bright){
   light=2.4;
  }else if(metal>.5&&metal<.57){
   diffuseColor.a=.29;
   extra=vec3(.18,.23,.26)*(.51+horizon);
  }
 }else if(k==40){
  vec3 ray=reflect(look,n);
  vec3 image=galleryImage(p,ray);
  float fold=seam(p.xz*vec2(.61,.78),.0027);
  extra+=image*vec3(.371,.355,.342)*(1.-.72*fold);
  // A satin centre panel separates two banks of three strip lights.
  // Integrate the width covered by a pixel to keep the upper runs continuous.
  if(n.y<-.67){
   float line=abs(uv.y-.5)*7.48;
   float width=max(.0001,fwidth(line));
   float trim=smoothstep(.991-width,.991+width,line);
   float d=abs(fract(line+.11)-.5);
   float cover=max(0.,min(.027,d+.5*width)-max(-.027,d-.5*width))/width;
   albedo*=2.51-1.51*trim;
   extra+=indoor*vec3(2.55,2.32,2.198)*cover*trim;
  }
 }else if(k>=${posterStart}){
  albedo*=texture(sagaPoster,vec3(uv.x,1.-uv.y,float(k-${posterStart}))).rgb;
  float scan=1.-smoothstep(.2,.75,fwidth(uv.y)*340.);
  power=1.+.066*scan*sin(2136.*uv.y+sgTime*3.);
 }else if(k==1){
  float rnd=cell(floor(uv)+floor(p.xz*.014));
  vec2 pane=fract(uv);
  bool curtain=metal>.7;
  float mullion=curtain?gasket(uv):seam(uv,.014);
  float sash=curtain?0.:band(pane.y-.248,.021)*(1.-smoothstep(.057,.2,fwidth(uv.y)));
  float glass=(1.-.84*mullion)*(1.-(metal>.57?.12:.69)*sash);
  vec2 bow=(pane-.5)*(.009+.016*rnd);
  vec3 ray=normalize(look+vec3(.017*rnd+bow.x*n.z,.015*rnd+bow.y,-bow.x*n.x));
  vec3 image=reflection(ray,n);
  if(curtain){
   float sky=smoothstep(.184,.342,reflect(ray,n).y);
   extra=sqrt(albedo)*(.59*image+1.084*sgAir*sky)*glass;
  }else extra=image*vec3(.48,.72,.91)*(.29+.49*horizon+.26*metal)*glass;
  vec2 strip=smoothstep(vec2(.02),vec2(.2),pane)*(1.-smoothstep(vec2(.78),vec2(.98),pane));
  float lamp=step(.8,rnd)*strip.x*strip.y*night;
  if(curtain)lamp*=smoothstep(.05,.11,albedo.b);
  extra+=vec3(1.,.71,.39)*lamp*(.096+.27*pane.y)*(1.-.83*sash);
  albedo*=(.69+.51*rnd)*glass;
 }else if(k==2||k==3||k==8){
  vec2 tile=mapPoint*(k==2?vec2(.68,1.08):k==3?vec2(.92,1.32):vec2(1.,.65));
  float tone=cell(floor(tile));
  float joint=seam(tile,.0054);
  float lip=seam(tile,.011);
  if(k==2&&room){
   float u=.78*mapPoint.x;
   float panel=band(fract(u)-.5,.004)*(1.-smoothstep(.14,.7,fwidth(u)));
   albedo*=.973+.046*tone-.312*panel;
  }else if(k==8&&metal>.195){
   float trace=abs(mineral+.26*grain-.094);
   float vein=1.-smoothstep(.002,.023+fwidth(trace),trace);
   albedo*=.914+.4*mineral+.36*grain+.162*vein-.375*joint;
  }else albedo*=clamp(1.+1.05*grain+mineral*1.48,.71,1.23)*(.86+.17*tone+.12*lip-.51*joint);
  if(k==2&&!room){
   float cone=pow(.5+.5*cos(1.75*mapPoint.x),2.);
   light*=.68+1.17*cone+.45*pow(clamp(1.-uv.y,0.,1.),3.);
  }
 }else if(k==4||k==16||k==17){
  vec2 tile=(p.xz-vec2(.45,3938.))*vec2(.823,.823);
  float joint=seam(tile,.0032);
  float intensity=cell(floor(tile));
  vec2 grid=fract(tile*.1666667)-.5;
  float border=1.-smoothstep(.46,.468,max(abs(grid.x),abs(grid.y)));
  float field=mix(.65,1.,border);
  float line=seam(tile*.1666667,.0034);
  vec3 veining=vec3(.96,.93,.88)*(grain*.69+mineral*1.07);
  albedo*=clamp(vec3(.922+.102*intensity)+veining,.72,1.09)*(1.-joint*.39);
  if(k!=17){
   albedo*=field+.38*line;
   vec2 bounce=p.xz+look.xz*4.37/max(.075,-look.y);
   vec4 lamps=recessed(bounce,p.y,.028);
   float sky=1.-smoothstep(-2.3,1.3,nearestRim(bounce,p.y));
   float glint=.36*lamps.x+.068*lamps.y+.237*lamps.z;
   float shop=exp(-min(abs(bounce.y-4011.),abs(bounce.y-3959.))*1.18);
   float sign=shop*cell(vec2(floor(.127*bounce.x),.5));
   extra+=vec3(1.,.783,.605)*(glint*(1.-.81*sky)+sign*.41)*(.33+1.09*horizon);
   extra+=vec3(.063,.108,.149)*sky*sgDay*(.44+1.22*horizon);
   float shelves=min(abs(p.z-4011.),abs(p.z-3959.));
   float shade=exp(-shelves*1.58);
   albedo*=.94-.4*shade+.11*sky;
   if(k==16){
    vec2 distance=abs(uv-.5);
    float contact=1.-smoothstep(.29,.5,max(distance.x,distance.y));
    albedo*=1.-.63*contact;
    extra*=1.-.87*contact;
   }
  }else{
   float road=abs(abs(p.z-3984.)-20.);
   float divider=band(road-2.83,.048);
   float stripe=band(fract((p.x-3.2)/3.28)-.5,.019)*step(road,2.85);
   albedo=mix(albedo,vec3(.92,.75,.43),max(divider,stripe)*step(-4.,p.x)*step(p.x,132.));
  }
 }else if(k==5){
  vec4 lamps=recessed(p.xz,p.y,0.);
  albedo*=.947+grain*.28-.64*lamps.w-.164*seam(p.xz/3.64,.0032);
  extra+=indoor*vec3(1.,.864,.727)*(5.97*lamps.x+.062*lamps.y+.893*lamps.z);
 }else if(k==6||k==7){
  vec2 shelf=uv;
  vec2 unit=fract(shelf);
  float id=cell(floor(shelf));
  float row=cell(vec2(17.,floor(shelf.y)));
  float gap=seam(shelf,.025);
  float edge=band(unit.y-.04,.034);
  float border=smoothstep(.05,.15,unit.y)*(1.-smoothstep(.64+.24*id,.69+.24*id,unit.y));
  vec3 tint=mix(vec3(.63,.096,.071),vec3(.13,.33,.43),id);
  if(k==7)tint=mix(vec3(.84,.42,.091),vec3(.74,.75,.68),id);
  float cloth=1.-.36*gap+.21*cos(unit.x*6.28);
  albedo=mix(albedo*.21,tint*(.36+row*.74)*cloth,border);
  albedo+=vec3(.29,.21,.14)*border*band(unit.y-.37,.077)*step(.4,id);
  albedo=mix(albedo,vec3(.06,.045,.034),edge);
  extra=.32*vec3(1.,.73,.49)*pow(unit.y,6.);
 }else if(k==9){
  vec3 ray=reflect(look,n);
  float lightLine=pow(.5+.5*cos(ray.y*17.+ray.x*4.),9.);
  albedo*=.51+.37*ray.y+.16*horizon;
  extra=vec3(.727,.646,.51)*(.012+.334*lightLine+.063*horizon);
  if(room)extra+=.38*galleryImage(p,ray);
 }else if(k==10){
  vec2 water=p.xz-vec2(50.,3981.5);
  vec2 flow=water*vec2(.267,.444);
  vec3 ripple=texture2D(sagaRock,flow+vec2(0.,sgTime*.103)).rgb-.5;
  float wake=abs(water.y+.297*ripple.b);
  float plume=exp(-wake*1.618);
  float drift=cos(wake*18.-sgTime*8.48+2.73*ripple.b);
  vec3 up=normalize(vec3(.28*ripple.r,1.,.042*drift+.26*ripple.g));
  vec3 image=galleryImage(p,reflect(look,up));
  float splash=plume*max(0.,.312+.163*drift+.594*ripple.b);
  float tile=seam(water*3.6,.013);
  albedo*=max(.09,.78+drift*.148+ripple.b-.32*tile);
  extra+=image*(.518+.82*horizon)+vec3(.51,.75,.782)*splash;
 }else if(k==11||k==18){
  float opacity=.101+.21*horizon;
  vec3 ray=reflect(look,n);
  if(k==18){
   // Looking up through the roof, the inside face reflects the gallery.
   if(roof&&look.y>0.){
    extra=.45*galleryImage(p,ray)+sgDay*vec3(.166,.181,.216);
    opacity=.161+.231*horizon;
   }else{
    extra=.59*reflection(look,n);
    opacity=.23+.28*horizon;
   }
  }else{
   extra=galleryImage(p,ray)*(.47+.41*horizon);
   float rim=seam(uv,.004);
   opacity+=.2*rim;
   albedo*=.61+.38*uv.y-.54*rim;
  }
  diffuseColor.a=opacity;
 }else if(k==12||k==13){
  float height=clamp(1.-uv.y,0.,1.);
  float travel=sqrt(max(.001,height))*2.79-sgTime;
  float u=uv.x*16.3;
  float drift=sin(2.83*u+travel*5.2)*.023*height;
  float noise=texture2D(sagaRock,vec2(.38*u+drift,.31*travel)).b-.5;
  float spray=pow(height,11.);
  float red=exp(-height*31.);
  float jet=(u+drift+noise*.078)*18.;
  float id=cell(vec2(floor(jet),floor(p.z*10.)));
  float blur=max(.0002,fwidth(jet));
  float strand=(1.-smoothstep(.086-.5*blur,.086+.5*blur,abs(fract(jet)-.5)))/(1.+blur);
  float drop=fract(travel*(3.06+id*2.79)-id*87.);
  float streak=smoothstep(.09,.47,drop)*(1.-smoothstep(.57,.95,drop));
  float threads=.009+(.213+strand)*(.086+.71*id*id*streak)+.14*abs(noise);
  diffuseColor.a=min(.768,threads+.115*spray+.157*red);
  extra=vec3(.43,.689,.891)*(.13+threads+.175*spray)+vec3(3.97,.043,.042)*red;
  if(k==13){
   diffuseColor.a=clamp((.321+1.66*noise)*height*height,0.,.43);
   extra=vec3(.272,.374,.404);
  }
 }else if(k==20){
  if(light>.5){
   float stem=fract(uv.y*16.);
   float node=band(stem-.5,.025);
   albedo*=(.372+uv.y*.941)*(.84+.324*stem+.845*node);
  }else{
   vec4 leaf=texture(sagaPoster,vec3(uv.x,1.-uv.y,7.));
   if(leaf.a<.367)discard;
   albedo*=.48+.824*leaf.g;
  }
 }else if(k==21){
  float edge=abs(uv.x-.5);
  float rib=band(edge,.016);
  float branch=fract((uv.y-.345*edge)*8.);
  float vein=band(branch-.5,.024);
  float gloss=pow(max(0.,reflect(look,n).y),9.);
  float spots=texture2D(sagaRock,uv*.836).b-.5;
  albedo*=.772+.337*uv.y-.289*edge+.784*spots;
  if(light>1.5){
   float cut=abs(fract(uv.y*6.-edge*.857)-.5);
   if(cut<.177*smoothstep(.172,.443,edge))discard;
   albedo*=.853+.825*rib+.33*vein;
  }else if(light>.5){
   vec3 colour=mix(vec3(.631,.352,.016),vec3(.855,.173,.023),uv.y);
   albedo=mix(albedo,colour,max(max(rib,vein),smoothstep(.437,.491,edge)));
  }else albedo*=.942+.77*rib+.45*vein;
  extra+=vec3(.225,.29,.336)*(.034+.641*gloss+.153*max(0.,spots))*stain.a;
 }else if(k==22){
  // Bottle silhouettes on the narrow shelves. Cutouts keep the spaces
  // between boxes open when walking around the back of a display.
  float id=cell(vec2(floor(uv.x),2.));
  float v=uv.y/(.48+.51*id);
  float u=fract(uv.x)-.5;
  float r=.31+.06*id;
  bool cap=v>.77;
  if(v>1.||abs(u)>(cap?.17:r))discard;
  float stripe=band(v-.39,.153);
  if(cap)albedo=vec3(.73,.51,.21);
  else albedo=mix(albedo*(.48+.68*id),vec3(.97,.83,.66),stripe);
  float ink=band(v-.422,.022)*band(u,.19)+band(v-.36,.01)*band(u,.136);
  albedo*=1.-.79*ink;
  extra=vec3(.81,.66,.43)*(.35*band(u-.19,.031)+.64*band(u+.13,.046));
 }else if(k==23){
  float id=cell(vec2(floor(uv.x),3.));
  float u=fract(uv.x)-.5;
  float v=uv.y;
  float top=.95-.396*abs(u);
  float width=.226+.1*id+.074*(1.-v);
  bool sleeve=abs(u)>width;
  if(v>top||v<.082*id||(sleeve&&v<.483+.32*abs(u))||abs(u)>.461)discard;
  float stripe=band(v-.54,.043)*step(.42,id);
  float collar=band(length(vec2(u,v-1.))-.152,.027);
  float pleats=cos(u*31.+id+4.*v);
  albedo=albedo*(.46+.12*pleats+.66*id)*(sleeve?.63:1.);
  albedo+=vec3(.42,.33,.2)*max(stripe,collar);
 }else if(k==19){
  if(p.x<uv.x||p.x>uv.y)discard;
  float pattern=sin(525.*p.z)*(1.-smoothstep(.002,.019,fwidth(p.z)));
  albedo*=1.+.36*pattern;
  metal=.24;
 }else if(k==14){
  float line=seam(mapPoint*vec2(1.,124.),.16);
  albedo*=1.26-.63*line;
 }else if(k==15){
  float rib=fract(mapPoint.y*5.);
  float close=1.-smoothstep(.04,.17,fwidth(mapPoint.y));
  albedo*=mix(.905,.51+1.58*pow(rib,3.),close);
 }
 if(!room&&(k==3||k==17)&&n.y>.73&&sgWet>0.){
  vec3 up=normalize(vec3(.19*grain,1.,.17*mineral));
  float damp=sgWet*clamp(.67+mineral*1.7,.0,1.);
  albedo*=1.-.17*damp;
  extra+=damp*(.055+.38*horizon)*reflection(look,up);
 }
 diffuseColor.rgb=albedo*stain.a;
 if(bright)totalEmissiveRadiance=diffuseColor.rgb*light*power*(.64+.35*night)*indoor;
 else if(!room)totalEmissiveRadiance=diffuseColor.rgb*light*night;
`

const finish=`
 if(room){
  vec3 ray=reflect(look,n);
  float rim=nearestRim(p.xz,p.y);
  float atriumLight=1.-smoothstep(.31,8.2,rim);
  float upper=smoothstep(423.57,454.,p.y);
  float daylight=sgDay*atriumLight*(.019+upper*1.184);
  float well=1.-smoothstep(.06,1.68,abs(rim));
  vec3 amber=mix(vec3(.497,.411,.35),vec3(.235,.207,.188),atriumLight);
  vec3 wash=amber*indoor+daylight*vec3(.815,1.081,1.189);
  if(k==0||k==2){
   float bounce=sgDay*atriumLight*stain.g*stain.g;
   wash+=bounce*(vec3(.112,.119,.116)+upper*vec3(.456,.361,.316));
  }
  if(k==5)wash*=.624;
  if(k==19||k==14)wash+=vec3(.224,.207,.189)*indoor;
  if(k==4||k==16){
   wash*=1.36-.51*well;
   wash+=.075*vec3(1.,.783,.634)*recessed(p.xz,p.y,0.).y;
  }
  float court=1.-smoothstep(.32,5.7,rimDistance(p.xz,mainWell));
  wash+=sgDay*court*vec3(.203,.291,.346);
  if(k==20)wash+=indoor*vec3(.437,.477,.513)+sgDay*vec3(.651,.869,1.107);
  if(k==21)wash+=indoor*vec3(.347,.386,.397);
  float key=.747+.202*n.y+.105*n.x-.074*n.z;
  vec3 base=diffuseColor.rgb*wash*key;
  float reflection=pow(clamp(ray.y,0.,1.),5.);
  extra+=metal*vec3(.77,.7,.61)*(.083*reflection+.096*horizon);
  outgoingLight=base+extra;
 }else{
  if(bright)outgoingLight=mix(totalEmissiveRadiance,outgoingLight,.21);
  outgoingLight+=extra;
 }
 #include <opaque_fragment>
`
const cache=new WeakMap()
let typeMap,posters

export function material(uniforms,clear,mall){
 let pair=cache.get(uniforms)
 if(!pair)cache.set(uniforms,pair=new Map())
 if(pair.has(clear))return pair.get(clear)
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:true,transparent:clear,depthWrite:!clear})
 const sagaLift={value:-1},sagaDrive={value:0}
 m.onBeforeRender=()=>{
  sagaLift.value=mall?.carY??-1
  sagaDrive.value=mall?.powered?1:0
 }
 m.forceSinglePass=true
 m.customProgramCacheKey=()=>clear?'saga-glass':'saga-solid'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms,{
   sagaLift,sagaDrive,
   sagaRock:{value:plate('rock')},sagaSky:{value:plate('sky')},
   sagaType:{value:typeMap??=signs()},sagaPoster:{value:posters??=prints()}
  })
  s.vertexShader='uniform float sgTime,sagaLift,sagaDrive; attribute vec4 pigment,inlay;\n'+varyings+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   bool tread=abs(inlay.x-19.)<.5;
   if(tread&&sagaDrive>.5){
    vec2 stepSize=(inlay.yz-128.)/vec2(360.,610.);
    transformed.xy+=stepSize*(fract(sgTime*(inlay.w*.01))-.5);
   }
   if(abs(inlay.x-39.)<.5){
    float tick=mod(sgTime+inlay.y,62.);
    float journey=min(tick,62.-tick);
    float lift=34.53*smoothstep(1.7,29.,journey);
    if(inlay.y>.5&&sagaLift>=0.)lift=sagaLift-408.5;
    transformed.y+=lift;
   }
   scenePoint=transformed-cameraPosition;faceUV=uv;
   stain=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
   coating=inlay*vec4(1.,.05,.00392157,1.);
   if(tread)coating.w=1.;
  `)
  s.fragmentShader=atmosphereFields+varyings+fields+s.fragmentShader
   .replace('#include <color_fragment>',shade)
   .replace('#include <opaque_fragment>',finish)
 }
 pair.set(clear,m)
 return m
}
