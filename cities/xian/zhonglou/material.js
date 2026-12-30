import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {atmosphereFields} from '../../../src/models/atmosphere/weather.js'
import {paint} from '../heritage/finishes.js'
import {obstructions} from '../render/roofs.js'
import {stairwell} from '../passage/openings.js'
import {firstLayer,lettering} from './artwork.js'
import {hotelFields,foyerLight,foyerFloor} from './foyer-light.js'
import {retailFields,shopFields,insideLight,polishedFloor} from './shopLight.js'
import {squareLight} from './square-light.js'

export {paint}
export const P={
 ivory:paint(0xddd0b9,.28,1),stone:paint(0xd2bea4,.21,1),
 sandstone:paint(0xebd3c1,.185,1),ash:paint(0xb3a99c,.12,1),
 granite:paint(0x9c968b,.14,1),dark:paint(0x564c42,.1,1),
 grout:paint(0x655d52,.14),brass:paint(0xd49e56,.66,0,.94),
 gold:paint(0xe8b358,1.28,0,.76),cream:paint(0xf2d9ac,.36),
 aluminum:paint(0x85837e,.21,0,.57),steel:paint(0x333739,.07,0,.47),
 shadow:paint(0x211d1a),void:paint(0x150e0b),lacquer:paint(0x9c2419,.62,0,.55),
 vermilion:paint(0xc1271a,.83,0,.4),wood:paint(0x65412e,.22,0,.22,4),
 inside:paint(0xb59b7f,.61,0,.29,3),counter:paint(0xe7cfa7,.61,0,.28,3),
 sconce:paint(0xd6b78f,.72,1,0,5),lamp:paint(0xffdc95,5.8,0,0,2),strip:paint(0xffbf6e,3.8,0,0,2),
 white:paint(0xfff5d9,3.9,0,0,2),red:paint(0xff3522,3,0,0,2),
 paving:paint(0xafa89d,.13,4),tile:paint(0x7c7873,.1,5),
 slate:paint(0x524f4b,.12,5,.222),marble:paint(0xe4cfb2,.69,6,.42,3),
 brick:paint(0x817974,.14,7),walnut:paint(0x562b1b,.25,7),
 enamel:paint(0x255553,.26,0,.7),roof:paint(0x7d7971,.12,4),
 mirrored:paint(0x2a8385,.1,2,.58),glass:paint(0x203639,.06,2,.59),
 fixture:paint(0xe1e6d8,.36,2,.67),window:paint(0x2b363d,.44,3,.34),
 frieze:paint(0xe0a98a,.37,8),lattice:paint(0xab6228,.53,9),
 ad:paint(0xffffff,.91,10,0,2),
 bottle:paint(0xffffff,.93,12,0,2),
 cloth:paint(0xffffff,.81,13,0,2),knot:paint(0xffffff,1.84,14,.41),
 belt:paint(0xe5a936,1.02,15,.28,2),
 vase:paint(0xffffff,1.03,16,0,2),ring:paint(0xffffff,.92,17,0,2),
 cup:paint(0xffffff,.9,18,0,2),stamp:paint(0xffffff,.86,19,0,2),
 silk:paint(0xffffff,.85,20,0,2),
 steamed:paint(0xffffff,1.24,21,0,2),bowl:paint(0xffffff,1.07,22,0,2)
}

const varyings=`
varying vec3 shopPos;
varying vec2 shopUV;
varying vec4 shopPaint,shopProps;
`
const fragments=`
${obstructions}
${shopFields}
uniform highp sampler2DArray shopLetters;
uniform vec4 hotelAxis,hotelLevel;
uniform sampler2D shopRock,shopSky;
float randCell(vec2 q){
 vec3 p=fract(q.xyx*vec3(.1471,.1237,.1537));
 p+=dot(p,p.zyx+37.53);
 return fract((p.x+p.z)*p.y);
}
float joinery(vec2 uv,float size){
 vec2 border=.5-abs(fract(uv)-.5);
 float seam=min(border.x,border.y);
 float filterWidth=max(.001,length(fwidth(uv))*.4);
 return (1.-smoothstep(size-filterWidth,size+filterWidth,seam))
  *(1.-smoothstep(.034,.16,filterWidth));
}
`
const pigment=`
 float kind=shopProps.x,power=shopProps.y,metal=shopProps.z;
 bool lit=shopProps.w>1.5&&shopProps.w<3.5,room=abs(shopProps.w-3.)<.5;
 bool glazing=kind>1.5&&kind<3.5;
 bool office=glazing&&shopProps.w>=11.5;
 bool suite=glazing&&!office&&shopProps.w>5.5;
 bool rock=abs(kind-1.)<.5||abs(kind-4.)<.5||abs(kind-6.)<.5||abs(kind-7.)<.5;
 vec2 uv=shopUV;
 vec3 dye=shopPaint.rgb;
 float occlusion=shopPaint.a;
 float night=sgNight;
 vec3 lamp=vec3(1.,.614,.327);
 // At grazing incidence a subpixel cove light can rasterize with
 // identical view positions. Such a sample has no surface and must
 // not replace the depth or radiance of the wall in front of it.
 vec3 plane=cross(dFdx(vViewPosition),dFdy(vViewPosition));
 if(!(dot(plane,plane)>1.e-24))discard;
 vec3 geoNormal=inverseTransformDirection(plane,viewMatrix);
 if(bellOpening(shopPos))discard;
 vec2 edge=normalize(round(vec2(geoNormal.z,-geoNormal.x)*16.)+vec2(.0001,0.));
 vec2 wallCoord=vec2(dot(shopPos.xz,edge),shopPos.y);
 vec2 texel=abs(geoNormal.y)>.7?shopPos.xz:wallCoord;
 vec3 grain=texture2D(shopRock,texel*.367).rgb-.5;
 if(abs(shopProps.w-4.)<.5){
  vec2 board=texel*vec2(2.38,.18);
  float figure=texture2D(shopRock,board).b-.5;
  float pore=sin(board.x*82.+figure*11.);
  float fade=1.-smoothstep(.002,.026,fwidth(board.x));
  dye*=1.+2.1*figure+.12*pore*fade+.24*grain.b;
 }else if(rock){
  vec2 tiles=texel*vec2(.84,1.18);
  if(kind>3.5)tiles=texel*vec2(.84,1.68);
  if(kind>6.5)tiles=texel*vec2(2.72,7.8);
  if(kind>3.5&&abs(kind-6.)>.5)tiles.x+=floor(tiles.y)*.5;
  float slab=randCell(floor(tiles));
  float stain=texture2D(shopRock,texel*vec2(.115,.031)).b-.5;
  float rainMark=texture2D(shopRock,texel*vec2(.824,.062)).b-.5;
  float seam=joinery(tiles,kind>6.5?.038:.006);
  float lip=joinery(tiles,kind>6.5?.06:.013);
  dye*=vec3(.911,.912,.928)+vec3(.191,.169,.128)*slab;
  dye*=clamp(1.+grain.b*.99+stain*.92+rainMark*.39+.184*lip-.592*seam,.34,1.42);
  if(kind<1.5){
   float pool=pow(.5+.5*cos(texel.x*1.48),4.);
   float dist=min(abs(shopPos.y-420.),abs(shopPos.y-436.));
   power*=.77+1.18*pool*exp(-dist*.62);
   if(shopProps.w>8.5&&shopProps.w<11.5){
    ${squareLight}
   }else if(abs(shopProps.w-5.)<.5){
    float beam=1.-smoothstep(.16,.52,abs(uv.x-.5)*(1.35-uv.y*.82));
    lamp=vec3(1.,.493,.152);
    power=.23+power*(.44+1.27*beam)*(1.3*exp(-uv.y*3.3)+1.6*exp((uv.y-1.)*6.7));
   }
   dye*=.83+.17*smoothstep(413.9,415.14,shopPos.y);
  }
  if(kind>5.5&&kind<6.5){
   float cloud=texture2D(shopRock,texel*.089).b;
   dye*=.74+cloud*.39;
  }
  if(shopPos.x< -106.&&shopPos.x> -331.&&shopPos.z< -16.&&shopPos.z> -87.&&shopPos.y<415.){
   vec2 d=shopPos.xz-vec2(-319.,-49.);
   vec2 row=vec2(mod(d.x+14.,28.)-14.,abs(d.y)-20.);
   float pool=(1.-smoothstep(3.,9.,length(row)))*step(d.x,121.);
   vec2 stair=shopPos.xz-vec2(-128.96,-48.96);
   stair=.707107*vec2(stair.y-stair.x,stair.x+stair.y);
   stair.x-=clamp(round(stair.x/18.856),-1.,1.)*18.856;
   pool+=1.-smoothstep(3.,12.,length(stair));
   power+=.44*pool;
   if(kind>3.5)power+=.128;
  }
  if(!room)dye*=1.-.137*sgWet;
 }else if(abs(kind-5.)<.5){
  float fade=1.-smoothstep(.15,1.19,fwidth(uv.x));
  float run=fract(uv.x+.5)-.5;
  float cap=1.-smoothstep(.143,.246,abs(run));
  float seam=joinery(uv+vec2(.5,.13*floor(uv.x+.5)),.063);
  float rib=sin(run*12.94);
  float glaze=randCell(floor(uv+vec2(.5,.0)));
  float soot=texture2D(shopRock,shopPos.xz*vec2(.106,.048)).b-.5;
  float sheen=.24+.33*sgDirect+.44*sgWet;
  float patina=.803+.24*glaze+(.16+sheen*rib)*cap-.54*seam;
  dye*=max(.24,mix(.97,patina,fade)+.77*grain.b+1.28*soot);
  metal+=cap*fade*sheen*.38;
 }else if(glazing){
  if(office){
   // Several adjacent panes look into one room. Blinds, reflected sky
   // and illuminated ceiling strips can still vary inside the same bay.
   vec2 bay=fract(uv),id=floor(uv);
   float wing=randCell(vec2(floor((uv.x+mod(id.y,4.))/5.),id.y));
   float pane=randCell(id);
   float activeWing=smoothstep(.63,.712,wing);
   if(shopProps.w>13.5)activeWing*=smoothstep(.71,.887,wing);
   else if(shopProps.w>12.5)activeWing=.866+.119*wing;
   float focus=1.-smoothstep(.083,.54,max(fwidth(uv.x),fwidth(uv.y)));
   float sash=joinery(uv,.031);
   float depth=dot(geoNormal,normalize(cameraPosition-shopPos));
   float facing=clamp(abs(depth),.1,1.);
   float blind=smoothstep(.89-.57*pane,.92-.57*pane,bay.y);
   float ceiling=1.-smoothstep(.009,.041,abs(bay.y-.72-.055*facing));
   float seat=1.-smoothstep(.22,.401+.124*pane,bay.y);
   float clear=1.-.71*sash-.26*focus*seat;
   dye*=clear*(.591+.524*pane+.26*wing);
   dye+=vec3(.179,.183,.21)*(.55+.38*pane)*blind*clear;
   float glow=(.49+.47*facing)*(1.-.55*blind)*(1.-.5*seat);
   dye+=night*activeWing*clear*(glow+.93*focus*ceiling);
   lamp=mix(vec3(.527,.65,.864),vec3(1.04,.757,.423),smoothstep(.51,.81,randCell(id.yy)));
   power*=.13+.794*activeWing;
  }else if(suite){
   vec2 bay=fract(uv);
   vec2 id=floor(uv);
   float people=randCell(id+12.87);
   float draw=randCell(id*.8731);
   float slant=clamp(dot(geoNormal,normalize(cameraPosition-shopPos)),.09,1.);
   float fold=sin(uv.x*91.)*(1.-smoothstep(.013,.066,fwidth(uv.x)));
   float gather=.078+.421*draw;
   float side=min(bay.x,1.-bay.x);
   float cloth=1.-smoothstep(gather-.041,gather+.026,side+.037*bay.y-.013*sin(uv.y*8.));
   float lampOn=smoothstep(.544,.861,people);
   float blind=.074+.87*cloth+.164*fold*cloth;
   dye=mix(dye*.22,vec3(.253,.213,.159),blind*(.51+.36*draw));
   float glow=exp(-15.*abs(bay.x-.51)-7.*abs(bay.y-.37));
   dye+=night*lampOn*(.28+.11*fold+.37*glow)*(.721+.227*slant);
   power*=.14+3.03*lampOn;
   lamp=vec3(1.,.532+.28*people,.228+.351*people);
  }else if(kind>2.5){
   vec2 bay=fract(uv);
   float pane=randCell(floor(uv));
   float net=.5+.5*cos(uv.x*48.);
   float blind=smoothstep(.81-pane*.76,.84-pane*.76,bay.y);
   dye*=1.-.74*joinery(uv,.019);
   float dark=smoothstep(.08,.12,bay.x)*(1.-smoothstep(.93,.96,bay.x));
   dye+=vec3(.128,.118,.104)*blind*(.26+.16*net)*dark;
   power*=.16+4.6*smoothstep(.754,.965,pane);
   lamp=vec3(1.,.65+.15*pane,.36+.19*pane);
   dye+=night*.45*(.7+.27*net)*(.88-.6*blind)*dark;
   dye+=.052*night*vec3(1.,.63,.36)*max(0.,1.-bay.y*4.);
  }
 }else if(kind>7.5&&abs(kind-15.)>.5){
  float layer=kind;
  if(abs(layer-10.)<.5)layer+=step(0.,sin(sgTime*.33));
  vec4 label=texture(shopLetters,vec3(uv.x,1.-uv.y,layer-${firstLayer}.));
  if(label.a<.32)discard;
  dye*=label.rgb;
  if(kind>=9.5){
   lamp=vec3(1.,.865,.68);
   if(kind<13.5){
    dye*=.97+.033*cos(uv.y*83.+sgTime*2.);
    float glint=1.-smoothstep(.0,.17,abs(fract(.76*uv.x+.11*uv.y-sgTime*.032)-.5));
    dye+=glint*.047;
   }
  }
 }else if(abs(kind-15.)<.5){
  dye*=.55+.45*smoothstep(.35,.68,fract(uv.x*3.-sgTime*.51));
 }
 if(lit)lamp=room?vec3(1.,.894,.738):vec3(1.,.936,.854);
 diffuseColor.rgb=dye*occlusion;
 totalEmissiveRadiance=power*lamp*dye*occlusion*(lit?.41+.46*night:.035+.96*night);
 if(shopProps.w>6.5&&shopProps.w<8.5){
  // Integrate the 18 cm strip across the pixel footprint. Its surroundings
  // remain visible when the strip itself is narrower than a raster sample.
  float dy=max(.003,fwidth(uv.y));
  float lo=max(uv.y-.5*dy,.435);
  float hi=min(uv.y+.5*dy,.565);
  float strip=max(0.,hi-lo)/dy;
  vec3 tube=shopProps.w<7.5?vec3(1.,.949,.729):vec3(1.,.493,.144);
  float bleed=.058*exp(-abs(uv.y-.5)*7.);
  totalEmissiveRadiance=tube*power*(strip+bleed)*(.048+.952*night);
  diffuseColor.rgb=mix(dye,tube,.42*strip);
 }
 if(room){
  vec2 fromDoor=shopPos.xz-vec2(12.,68.);
  vec2 hall=.707107*vec2(fromDoor.y-fromDoor.x,fromDoor.x+fromDoor.y);
  vec2 under=vec2(abs(hall.x),hall.y);
  float height=shopPos.y-414.23;
  float boundary=min(20.-under.x,37.-under.y);
  float well=length((hall-vec2(0.,15.))*.11);
  float amber=1.-smoothstep(.41,1.3,well);
  float soffit=1.-smoothstep(4.87,5.76,height);
  float shop=smoothstep(10.,15.,under.x)+smoothstep(26.,32.,under.y);
  float shade=1.-.21*shop*soffit;
  shade*=.6+.4*smoothstep(-.32,2.76,boundary);
  vec2 lattice=abs(fract((hall-vec2(0.,4.28))/vec2(5.62,4.89))-.5);
  float strip=1.-smoothstep(.03,.21,.5-max(lattice.x,lattice.y));
  diffuseColor.rgb*=shade*(.67+.27*amber+.16*strip);
  totalEmissiveRadiance*=shade*(.71+.41*amber+.25*strip);
 }
 if(abs(kind-1.)<.5)totalEmissiveRadiance+=dye*sgDay*.137*occlusion;
 ${insideLight}
 ${foyerLight}
`
const reflections=`
 vec3 eye=normalize(vViewPosition);
 vec3 sun=mat3(viewMatrix)*sgLightDir;
 float shine=pow(max(0.,dot(normal,normalize(sun+eye))),18.+metal*66.);
 float rim=pow(max(0.,1.-abs(dot(eye,normal))),3.4);
 float gloss=metal+(rock&&!room?.18*sgWet:0.);
 outgoingLight+=gloss*(.7*sgDirect*shine*sgSunTint+.17*rim*sgAir);
 if(glazing){
  vec3 ray=reflect(normalize(shopPos-cameraPosition),geoNormal);
  float u=atan(ray.x,-ray.z)*.159154943+1.033;
  float v=asin(clamp(ray.y,0.,1.))*.63661977;
  vec3 photo=texture2D(shopSky,vec2(u+sgTime*.000047,v)).rgb;
  vec3 sky=mix(sgAir,photo*sgDay+sgZenith*sgNight,smoothstep(.02,.45,v));
  float mass=randCell(vec2(floor(u*112.),0.));
  float distant=.08+.117*mass;
  vec3 street=mix(vec3(.026,.032,.036),vec3(.128,.109,.087),mass)*(.2+.8*sgDay);
  vec2 image=vec2(u*570.,ray.y*42.);
  vec2 pane=.5-abs(fract(image)-.5);
  street+=night*vec3(.245,.135,.061)*step(.82,randCell(floor(image)))*
   smoothstep(.17,.45,pane.x)*smoothstep(.19,.42,pane.y)*(1.-smoothstep(.28,.59,abs(ray.y)));
  vec3 mirror=mix(street,sky,smoothstep(distant-.016,distant+.016,ray.y));
  // The opposite glass picks up a soft, view-dependent silhouette of the
  // Bell Tower's brick platform, wooden galleries and three courses of tile.
  vec2 tower=vec2(-60.625,-1.3125)-shopPos.xz;
  float travel=dot(tower,ray.xz)/max(.001,dot(ray.xz,ray.xz));
  float offset=length(tower-travel*ray.xz);
  float height=shopPos.y-414.+ray.y*travel;
  float ledge=min(abs(height-16.),min(abs(height-22.),abs(height-28.)));
  float radius=height<8.6?20.:max(.1,(34.-height)*.66)+5.-min(4.,ledge*1.5);
  float silhouette=(1.-smoothstep(radius-1.,radius+1.,offset))*smoothstep(0.,2.,height)*
   (1.-smoothstep(30.,34.,height))*step(.1,travel);
  vec3 masonry=mix(vec3(.194,.158,.133),vec3(.111,.054,.037),smoothstep(8.,9.,height));
  masonry+=night*(.21+.66*exp(-ledge*2.))*vec3(1.,.539,.126);
  mirror=mix(mirror,masonry,.86*silhouette);
  if(suite){
   vec2 section=fract(uv);
   vec2 id=floor(uv);
   float drawn=randCell(id*.8731);
   float paneIndex=randCell(vec2(floor(uv.x*4.),id.y));
   float offset=(randCell(id)-.5)*.079;
   float distanceToPane=length(shopPos-cameraPosition);
   float relief=0.;
   if(distanceToPane<179.&&sgDay>.02){
    for(int i=0;i<10;i++){
     float d=float(i);
     vec3 at=shopPos+ray*(5.+d*6.44+d*d*1.319);
     vec4 top=textureLod(xaRoof,xaRoofUV(at),.21);
     relief=max(relief,xaBlock(top,at.y,2.4));
    }
    relief*=sgDay*(1.-smoothstep(124.,179.,distanceToPane));
   }
   // The part of the hotel in shade still sees sunlit stone across
   // the avenue. The opposite facade reflects most strongly when the
   // sightline out of the glass points away from the low sun.
   float backlight=max(0.,-dot(ray,sgSolar));
   float warmth=1.-smoothstep(.145,.604,sgSolar.y);
   float warmSun=sgDay*sgDirect*warmth;
   float across=max(0.,-dot(geoNormal,sgSolar));
   float band=smoothstep(.42,.56,section.x+section.y*.087+offset);
   float bounce=warmSun*(.22*across+.34*backlight);
   vec3 stone=mix(vec3(.25,.223,.197),vec3(.526,.369,.204),warmth);
   vec3 facade=mix(street,stone,sgDirect*sgDay*(.17+.27*warmth)*(.3+.7*backlight));
   // Transoms across the street reflect as broken strips through the
   // bronze. Fade detail once several floors fit inside a pixel.
   float line=ray.y*29.+offset;
   float slit=smoothstep(.812,.919,abs(fract(line)-.5)*2.);
   facade*=1.-.207*slit*(1.-smoothstep(.11,.61,fwidth(line)));
   mirror=mix(mirror,facade,relief);
   float panes=.27+.64*drawn+.27*band+.26*paneIndex+offset;
   mirror*=vec3(1.,.936,.793)*(.74+.15*section.y+.11*paneIndex)*panes;
   float fabric=.21+.52*drawn+.27*band;
   // Downward reflections see shaded pavement and shop awnings.
   float exposed=smoothstep(-.124,.033,ray.y+.044*offset);
   float returnLight=bounce*(.25+.75*relief)*(.58+.42*section.y);
   mirror+=vec3(.992,.635,.267)*returnLight*panes*(.052+.736*exposed);
   float opposed=max(0.,dot(geoNormal,sgSolar));
   mirror+=sgSunTint*warmSun*opposed*fabric*vec3(1.64,2.07,1.61);
   outgoingLight*=1.-.397*sgDay;
  }
  outgoingLight+=mirror*(rim*.4+metal*(suite?.673:.46))*occlusion;
 }
 if(room&&!inLobby&&abs(kind-6.)<.5){
  vec2 d=shopPos.xz-vec2(12.,68.);
  vec2 hall=vec2(d.y-d.x,d.x+d.y)*.707107;
  vec2 gap=abs(vec2(abs(hall.x)-9.,mod(hall.y-8.5,6.6)-3.3))-vec2(1.71,.872);
  float lampShade=length(max(gap,0.));
  float shadow=exp(-lampShade*1.77)*smoothstep(8.,11.,hall.y)*(1.-smoothstep(26.,30.,hall.y));
  float gallery=step(419.55,shopPos.y);
  vec2 edge=vec2(abs(hall.x),hall.y);
  vec2 planter=abs(edge-vec2(5.8,6.1));
  shadow+=.76*exp(-max(0.,length(planter)-.66)*2.3);
  vec2 column=abs(edge-vec2(13.8,23.));
  column.y=min(column.y,min(abs(hall.y-12.),abs(hall.y-32.)));
  shadow+=.9*exp(-max(0.,length(column)-.49)*1.86);
  shadow+=.96*(1.-smoothstep(3.81,5.18,abs(hall.x)))*smoothstep(15.97,18.2,hall.y)*(1.-smoothstep(29.,30.,hall.y));
  shadow=mix(shadow,.5*exp(-abs(edge.x-13.25)*2.),gallery);
  vec3 delta=shopPos-cameraPosition;
  vec2 bounce=delta.xz*(425.8-shopPos.y)/max(.31,-delta.y);
  vec2 mirror=hall+.707107*vec2(bounce.y-bounce.x,bounce.x+bounce.y);
  vec2 strip=abs(fract((mirror-vec2(0.,4.28))/vec2(5.62,4.89))-.5);
  float glare=smoothstep(.41,.5,max(strip.x,strip.y))*(1.-smoothstep(.33,2.34,length(fwidth(mirror))));
  outgoingLight*=1.-.69*min(1.,shadow);
  vec2 glow=mirror-vec2(0.,15.);
  float fixture=(1.-smoothstep(4.2,5.99,length(glow)))*smoothstep(-.06,.05,-delta.y);
  outgoingLight+=vec3(.41,.30,.17)*fixture*(1.-smoothstep(1.,4.,length(fwidth(mirror))));
  outgoingLight+=vec3(.22,.17,.12)*glare*(.28+rim)*(1.-smoothstep(17.,25.,length(mirror-vec2(0.,19.))));
 }
 ${polishedFloor}
 ${foyerFloor}
 #include <opaque_fragment>
`
const materials=new WeakMap()
let atlas
export function finish(uniforms,clear=false,{retail,foyer}={}){
 let set=materials.get(uniforms)
 if(!set)materials.set(uniforms,set=new Map())
 if(set.has(clear))return set.get(clear)
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:true,transparent:clear,
  depthWrite:!clear,opacity:clear?.255:1})
 m.forceSinglePass=true
 m.customProgramCacheKey=()=>clear?'kaiyuan-glazing':'zhonglou-masonry'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,uniforms,retailFields(retail),hotelFields(foyer),{shopSky:{value:plate('sky')},shopRock:{value:plate('rock')},
   shopLetters:{value:atlas??=lettering()}})
  s.vertexShader=varyings+'attribute vec4 pigment,inlay;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   shopPos=position;
   shopUV=uv;
   shopPaint=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
   shopProps=inlay*vec4(1.,.05,.00392157,1.);
  `)
  s.fragmentShader=stairwell+atmosphereFields+varyings+fragments+s.fragmentShader
   .replace('#include <color_fragment>',pigment)
   .replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    if(rock)normal=normalize(normal+mat3(viewMatrix)*vec3(grain.x,0.,grain.y)*.463);
   `)
   .replace('#include <opaque_fragment>',reflections)
 }
 set.set(clear,m)
 return m
}
