import {faceDirection} from '../render/face.js'
import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {paint} from '../heritage/finishes.js'
import {glass,fascia,drip} from './shopfront.js'
import {aisles,flagstones} from './inlay.js'
import {age,relief,spotlights} from './alloy.js'
import words from './boards.json' with {type:'json'}

const granite=1,roof=2,lintel=3,ribs=4,window=5,grille=6,silk=7,metal=8
const brick=9,timber=10,ceiling=11,petals=12,waves=13,basin=14,festoons=15,sign=16
export const P={
  slate:paint(0x36404d,.147,roof,.63),whiteRidge:paint(0xb1c1c8,1.36,0,.05,2),
  umber:paint(0x502d29,.31,timber,.16),chestnut:paint(0x693029,.36,timber,.23),
  walkstone:paint(0xb2aba0,.102,granite,.353,37),
  flag:paint(0xaaa7a4,.1,granite,.33),ink:paint(0x34231c,.25,timber),
  tile:paint(0x625e5a,1.02,roof,.51),darkTile:paint(0x515453,.27,roof,.5),
  drip:paint(0xd1ae7d,2.4,lintel,.2),wall:paint(0x952825,1.934,ribs,.21),
  display:paint(0xfff1da,.76,window,.4),loggia:paint(0x664c41,1.162,0,.413,18),
  roofEnd:paint(0xc7ad84,1.372,0,.263,19),screen:paint(0xe4d5be,.89,grille,.2),
  lantern:paint(0xf32c10,2.89,silk,.1),pearl:paint(0xffeca8,3.27,silk,.08),
  bronze:paint(0x735335,1.42,metal,.57),patina:paint(0x5f543e,1.25,metal,.55),
  gilding:paint(0xd49541,1.63,metal,.72),stone:paint(0xb5afa4,.21,brick,.14),
  glow:paint(0xbeafa1,.63,brick,.2),dark:paint(0x69574e,.28,brick,.14),
  column:paint(0xa63020,1.57,timber,.41),beam:paint(0x77362c,.61,timber,.21),
  copper:paint(0xaa673b,.83,timber,.21),green:paint(0x28594e,.78,timber,.14),
  soffit:paint(0x8e4936,.77,ceiling,.1),bloom:paint(0xffbc67,1.62,petals,.2),
  fringe:paint(0x9b251b,1.38,waves,.33),pool:paint(0x367e83,.67,basin,.66),
  spray:paint(0x9ad9ef,1.38,0,.39,3),spines:paint(0xe8d2ac,.81,0,.14,4),
  procession:paint(0xffd47b,2.41,0,.11,5),peony:paint(0xd73732,1.05,0,.12,6),
  strings:paint(0xfbc372,4.5,festoons),stars:paint(0xffe3ba,5.5,festoons),
  ivory:paint(0xf2dcb0,.97),ochre:paint(0xc7984b,1.02),gold:paint(0xfbc65f,2.3,0,.54),
  cool:paint(0xd6eef8,3,0,0,2),light:paint(0xffd496,3.27),strip:paint(0xffc15f,3.86),red:paint(0xc53229,2.33),
  jade:paint(0x2d514b,.24),glass:paint(0x29373c,.36,0,.75),
  leaf:paint(0x4f6e35,.32),edge:paint(0x25312b,.14),black:paint(0x1e100b,.07)
}

const labels=Object.keys(words)
export const gateLetters=['great','tangDynasty','lotusOne','lotusTwo','gardenOld']
export function board(name,lum=2.85,cut=0){
  const slot=labels.indexOf(name)
  if(slot<0)throw Error('Missing board '+name)
  return paint(0xffce65,lum,sign+slot,0,cut)
}

// One greyscale layer per inscription. A separate mask lets the same
// lettering be incised in bronze or illuminated on a shop's fascia.
function lettering(){
  const w=320,h=80,canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const bytes=new Uint8Array(w*h*labels.length)
  ctx.fillStyle='#fff'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font='bold 63px "STKaiti","KaiTi","Noto Serif CJK SC",serif'
  for(let n=0;n<labels.length;n++){
    const chars=Array.from(words[labels[n]])
    const size=(w-18)/chars.length
    ctx.clearRect(0,0,w,h)
    const stretch=size*.908/63
    ctx.save()
    // The five cast characters use a square part of their slot. Otherwise
    // width-driven mip sampling erases their thin horizontal strokes.
    if(gateLetters.includes(labels[n])){
      const bounds=ctx.measureText(chars[0])
      const a=bounds.actualBoundingBoxAscent,b=bounds.actualBoundingBoxDescent
      const l=bounds.actualBoundingBoxLeft,r=bounds.actualBoundingBoxRight
      ctx.translate(w*.5,h*.5)
      ctx.scale(.902*h/Math.max(1,l+r),.914*h/Math.max(1,a+b))
      ctx.fillText(chars[0],.5*(l-r),.5*(a-b))
    }else{
      ctx.scale(stretch,1)
      for(let j=0;j<chars.length;j++)ctx.fillText(chars[j],(9+size*(.5+j))/stretch,h*.5)
    }
    ctx.restore()
    const a=ctx.getImageData(0,0,w,h).data
    for(let j=0;j<w*h;j++)bytes[n*w*h+j]=a[j*4+3]
  }
  const tex=new T.DataArrayTexture(bytes,w,h,labels.length)
  tex.format=T.RedFormat
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.magFilter=T.LinearFilter
  tex.anisotropy=4
  tex.generateMipmaps=true
  tex.needsUpdate=true
  return tex
}

const varyings=`
 varying vec3 southPoint;
 varying vec3 patinaNormal;
 varying vec2 panel;
 varying vec4 dye;
 varying vec4 finish;
`

const fields=`
  ${faceDirection}
 uniform highp sampler2DArray letters;
 uniform sampler2D grain;
 uniform float sgNight,sgWet,sgTime;
 uniform vec3 sgLightDir,skyEdge,skyTop;
 float noiseCell(vec2 p){
   return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
 }
 float line(float x,float edge){
   float delta=max(.001,fwidth(x));
   float aa=min(.5,delta*.72);
   float d=abs(fract(x+.5)-.5);
   float hit=smoothstep(-edge-aa,-edge+aa,d)-smoothstep(edge-aa,edge+aa,d);
   return mix(hit,min(1.,2.*edge),smoothstep(.39,.97,delta));
 }
 float panelEdge(vec2 p,float w){
   return max(line(p.x,w),line(p.y,w));
 }
`

const pigments=`
 float layer=finish.x,gloss=finish.z;
 vec3 skyLight=vec3(0.);
 vec3 albedo=dye.rgb,beam=vec3(1.,.58,.23);
 float power=finish.y;
 vec2 st=panel;
 vec2 cell=fract(st);
 vec2 uv=vec2(southPoint.x+southPoint.z,southPoint.y);
 float mottled=texture2D(grain,uv*.48).r-.5;
 if(layer>15.5){
   bool castGlyph=finish.w>33.5;
   float station=castGlyph?.5+(st.x-.5)*.25:st.x;
   float mark=texture(letters,vec3(station,1.-st.y,layer-16.)).r;
   if(finish.w>.5&&mark<.33)discard;
   albedo=mix(vec3(.032,.009,.006),albedo,mark);
   if(castGlyph){
     float band=sin(4.14*st.x+3.44*st.y+.81*mottled);
     float gilding=.782+.226*band+.119*st.y+.08*mottled;
     albedo*=gilding+.132*mark;
   }
   power*=.23+mark*.91;
   beam=vec3(1.,.81,.51);
   if(finish.w>30.5&&finish.w<31.5){
     albedo=vec3(.931,.839,.722)*mark;
     beam=vec3(1.,1.02,.998);
   }
 }else if(layer>14.5){
   float bulb=1.-smoothstep(.14,.37,length(cell-.5));
   if(bulb<.15)discard;
   power*=bulb*(.84+.22*sin(sgTime*2.+noiseCell(floor(st))*48.));
   beam=vec3(1.,.83,.64);
 }else if(layer>13.5){
   float ripple=texture2D(grain,southPoint.xz*.36+sgTime*vec2(-.024,.012)).b;
   albedo*=.84+1.1*ripple;
   beam=vec3(1.,1.23,1.61);
   power*=.35+1.25*ripple;
 }else if(layer>12.5){
   float crest=.5+.5*cos(st.x*6.283-.977*st.y);
   float shine=(.63+.37*cos(st.x*6.283-.977*st.y))*(1.-st.y*.73);
   albedo*=.813+.11*crest+.38*mottled;
   power*=.13+.24*crest+1.047*shine;
   beam=vec3(1.,.726,.421);
 }else if(layer>11.5){
   vec2 a=cell-.5;
   float r=length(a),theta=atan(a.y,a.x);
   float curl=abs(cos(4.*theta));
   float petals=1.-smoothstep(.0,.025,abs(r-.285-.086*curl));
   float ring=1.-smoothstep(.005,.023,abs(r-.45));
   float inner=1.-smoothstep(.061,.079,r);
   float leaf=1.-smoothstep(.011,.025,abs(r-.167-.051*abs(sin(4.*theta))));
   float stamen=(1.-smoothstep(.08,.245,r))*.5*curl;
   float flower=max(max(stamen,leaf),inner);
   float bead=(1.-smoothstep(.012,.026,abs(r-.384)))*pow(curl,8.);
   float edge=panelEdge(st,.025);
   vec3 lacquer=mix(vec3(.082,.009,.006),vec3(.282,.032,.009),1.-smoothstep(.34,.45,r));
   albedo=mix(lacquer,albedo,max(max(edge,flower),max(bead,max(ring,petals))));
 }else if(layer>10.5){
   float rim=panelEdge(st,.068);
   float square=panelEdge(st*2.,.038);
   albedo*=1.-.44*rim-.21*square;
   power*=.88+.17*cos(6.283*cell.x);
 }else if(layer>9.5){
   vec2 board=uv*vec2(1.,.148);
   float knot=texture2D(grain,board*.48).b-.5;
   float stripe=sin((board.x+.067*knot+mottled*.011)*106.);
   albedo*=.94+.048*stripe+.42*mottled+.59*knot;
   if(finish.w>15.5){
     float wash=smoothstep(.051,.86,st.y);
     power*=.39+1.71*wash;
     beam=vec3(1.,.25,.137);
   }
 }else if(layer>8.5){
   bool courses=finish.w>17.5&&finish.w<19.5;
   vec2 brick=uv/(courses?vec2(2.19,.86):vec2(1.13,.58));
   brick.x+=.5*floor(brick.y);
   float seam=panelEdge(brick,courses?.011:.006);
   albedo*=.89+.154*noiseCell(floor(brick))+.56*mottled-.205*seam;
   beam=vec3(1.,.47,.23);
   if(finish.w>22.5){
     vec3 patchwork=texture2D(grain,uv*1.256).rgb-.5;
     albedo*=clamp(.9+1.81*patchwork.g+1.193*patchwork.b,.4,1.47);
     beam=vec3(.73,.81,1.12);
   }else if(finish.w>19.5){
     float wash=1.-smoothstep(.13,.72,abs(st.y-.63));
     power*=.26+wash*.782+.34*cos(southPoint.x*3.+southPoint.z*.61);
     power=max(.05,power);
     beam=vec3(1.,.497,.361);
   }else if(finish.w>17.5){
     float edge=abs(cell.x-.5)*2.;
     float site=step(18.5,finish.w);
     float width=mix(.59,.127+st.y*.457,site);
     float arris=line(brick.y-.021,.007);
     float washbrick=noiseCell(floor(brick));
     float drip=texture2D(grain,uv*vec2(.91,.048)).g-.5;
     float face=abs(surfaceFace(southPoint).z);
     albedo*=.931+.145*washbrick+.258*drip-.304*seam+.109*arris;
     float lamp=exp(-edge*edge/(width*width));
     float shade=smoothstep(.71,1.,st.y);
     float shade2=smoothstep(.009,.061,st.y);
     float depth=texture2D(grain,uv*.11).b-.5;
     float chips=texture2D(grain,uv*.89).b-.5;
     albedo*=.973+.336*depth+.67*chips-.29*shade-.17*(1.-shade2);
     beam=mix(vec3(1.,.387,.294),vec3(1.,.632,.363),site);
     float crest=1.-smoothstep(.034,.39,st.y);
     vec3 grad=mix(vec3(1.861,.112,.064),vec3(.893,.263,.226),smoothstep(.071,.826,st.y));
     grad=mix(grad*.852+vec3(.062,.077,.048),grad*vec3(1.29,.74,.85),face);
     beam=mix(grad,beam,site);
     float catchlight=.5+.5*sin(8.37*uv.x+drip);
     float uplight=.331+.371*lamp+.631*crest+.306*shade+.031*catchlight;
     float low=.147+.636*lamp+.368*shade+.221*crest;
     power*=mix(uplight,low,site);
   }else if(finish.w>8.5){
     float dx=abs(fract(st.x+.5)-.5);
     float cone=dx/(.075+.21*(1.-st.y));
     float wash=exp(-cone*cone)*(.23+1.62*st.y);
     float soffit=1.-smoothstep(.01,.153,1.-st.y);
     float shade=(1.-smoothstep(.032,.17,dx))*smoothstep(.91,.978,st.y);
     albedo*=.91+wash*.28*sgNight;
     beam=mix(vec3(.81,.32,.43),vec3(1.,.715,.328),min(1.,wash));
     power*=(.19+wash+soffit*.86)*(1.-.71*shade)*sgNight;
     vec2 q=uv*vec2(.341,.34);
     q.y-=.121*sgTime;
     q.x+=.113*sin(q.y*1.1+sgTime*.57);
     float spark=noiseCell(floor(q));
     vec2 delta=fract(q)-vec2(.28+.42*spark,.53);
     float petals=.112+.052*cos(5.*atan(delta.y,delta.x)+spark*4.+sgTime*.82);
     float mask=1.-smoothstep(petals-.021,petals+.02,length(delta));
     float tint=mask*smoothstep(.56,.73,spark)*sgNight;
     albedo=mix(albedo,mix(vec3(.91,.42,.019),vec3(.56,.41,.92),spark),tint);
     beam=mix(beam,vec3(.9,.8,1.01),tint);
     power+=1.84*tint;
   }
 }else if(layer>7.5){
   ${age}
 }else if(layer>6.5){
   float crease=line(st.x*15.,.086);
   float rim=smoothstep(.375,.502,abs(st.y-.5));
   albedo*=1.-.427*crease-.44*rim;
   power*=(1.07-.56*rim)*(.79+.223*sin(st.x*6.283));
   if(finish.w>20.5){
     float wire=line(st.x*10.,.051);
     float cover=abs(st.y-.513);
     power*=(1.-.96*wire)*(.57+1.24*exp(-cover*cover*18.));
     albedo*=1.-.743*wire;
     if(finish.w>21.5)beam=vec3(1.,.61,1.23);
   }
 }else if(layer>5.5){
   float bars=max(panelEdge(st,.051),panelEdge(st*vec2(5.,9.),.047));
   float ribs=panelEdge(st*vec2(1.,4.),.046);
   albedo*=mix(.56,.063,max(bars,ribs));
   power*=1.-.63*max(bars,ribs);
 }else if(layer>4.5){
   float bay=noiseCell(floor(st)+floor(southPoint.xz*.037));
   float frame=max(panelEdge(st,.032),line(st.x*3.,.031));
   vec2 q=vec2(st.x*14.,st.y*4.7);
   float shop=step(.11,cell.y)*(1.-step(.64,cell.y));
   float shelves=max(line(q.y,.08),line(q.x,.06));
   float jars=noiseCell(floor(q))*(1.-shelves);
   float glow=line(st.y-.844,.021)*(.36+.64*line(st.x*3.-.4,.28));
   vec3 stock=mix(vec3(.31,.072,.03),vec3(.93,.65,.34),jars);
   vec3 room=mix(vec3(.218,.142,.09),stock,shop)*(.16+.56*bay);
   albedo=mix(room,vec3(.043,.033,.026),frame)+glow*.53;
   albedo+=vec3(.025,.049,.081)*smoothstep(.15,.76,cell.y);
   beam=mix(vec3(.45,.678,.91),vec3(1.,.68,.37),step(.34,bay));
   power*=.32+.94*bay+1.38*glow;
 }else if(layer>3.5){
   ${fascia}
 }else if(layer>2.5){
   float rib=1.-smoothstep(.27,.43,length((cell-.5)*vec2(1.,1.2)));
   albedo*=.54+.69*rib;
 }else if(layer>1.5){
   float roll=line(st.x,.17),seam=line(st.y,.032);
   float wetTile=.51+.49*sin(st.x*6.283);
   if(finish.w>28.5){
     wetTile=mix(wetTile,.512,smoothstep(.194,.893,fwidth(st.x)));
     float n=texture2D(grain,southPoint.xz*.067).g-.5;
     albedo*=.971+n*.713;
     gloss*=.827+.176*wetTile;
   }
   albedo*=.76+.32*roll+.27*wetTile-.24*seam+.416*mottled;
   albedo*=.856+.241*noiseCell(floor(st*vec2(.16,.37)));
   beam=vec3(1.62,.77,.156);
   power*=.796+.162*cos(st.x*.164);
 }else if(layer>.5){
   vec2 point=southPoint.xz;
   vec2 block=point/vec2(1.15,.58);
   block.x+=floor(block.y)*.5;
   vec2 q=point/vec2(4.6,4.64);
   float frame=panelEdge(q,.043);
   float band=panelEdge(q,.011);
   float seam=panelEdge(block,.005);
   float fleck=texture2D(grain,point*.31).b-.5;
   float tile=noiseCell(floor(block));
   float pitting=texture2D(grain,point*1.65).b-.5;
   float damp=texture2D(grain,point*.0187).b-.5;
   albedo*=.871+.176*tile+.326*fleck-.23*frame-.447*seam+.23*band+.454*pitting+.31*damp;
   beam=vec3(.37,.41,.57)+st.x*vec3(3.8,1.48,.39)+st.y*vec3(.32,2.05,2.63);
   if(finish.w>36.5){
     ${flagstones}
   }
   ${aisles}
 }else if(finish.w>36.5){
   vec2 face=vec2(southPoint.x+southPoint.z,southPoint.y);
   float pit=texture2D(grain,face*1.92).g-.5;
   float runoff=texture2D(grain,face*vec2(.812,.113)).b-.5;
   float chisel=dot(surfaceFace(southPoint),vec3(.73,.63,-.34));
   albedo*=clamp(.921+1.06*pit+.693*runoff+.42*mottled,.534,1.327);
   beam=vec3(1.,.721,.456);
   power*=.89+.217*chisel;
 }else if(finish.w>35.5){
   // Shallow interwoven relief on the red bronze transoms. Darken the
   // hollow behind each curl and let a narrow top edge catch the sun.
   vec2 a=(cell-.5)*vec2(1.,1.34);
   float curl=cos(4.*atan(a.y,a.x));
   float bud=length(a)-.217-.079*curl;
   float fold=abs(length(abs(a)-vec2(.403,.341))-.208);
   float wave=abs(abs(a.y)-.444-.083*cos(st.x*6.283));
   float motif=min(min(abs(bud),fold),wave);
   float visible=1.-smoothstep(.08,.39,fwidth(st.x));
   float shadow=1.-smoothstep(.039,.083,motif);
   float raised=1.-smoothstep(.006,.044,motif);
   float glint=.38+.71*smoothstep(-.014,.014,bud)+.45*a.y;
   albedo*=.856+mottled*.84+visible*(glint*raised-.486*shadow);
   power*=.8+.131*raised;
 }else if(finish.w>27.5){
   float blush=smoothstep(.4,1.,st.y);
   float filament=.517+.483*sin(st.x*27.+st.y*7.);
   albedo=mix(albedo,vec3(.671,.156,.193),blush*(.494+filament*.197));
   albedo*=.791+filament*.179+.067*st.y+.421*mottled;
   beam=vec3(.428,.372,.31);
 }else if(finish.w>26.5){
   float t=atan(st.y,st.x)+mottled*.035;
   float r=length(st);
   float veins=1.-smoothstep(.017,.068,abs(sin(t*10.)));
   float forks=1.-smoothstep(.036,.092,abs(sin(t*33.+r*37.)));
   float node=1.-smoothstep(.031,.14,r);
   albedo*=.811+veins*.241+forks*.146+node*.128+.103*cos(t*14.)+.617*mottled;
   beam=vec3(.372,.519,.366);
 }else if(finish.w>25.5){
   vec2 boards=vec2(st.x*.164,st.y*5.77);
   boards.x+=floor(boards.y)*.473;
   float slat=noiseCell(floor(boards));
   vec2 grainUV=boards*vec2(.74,.271);
   vec3 wood=texture2D(grain,grainUV).rgb-.5;
   float seams=max(line(boards.x,.0013),line(boards.y,.026));
   float knots=abs(wood.g+.157*sin(boards.y*3.+wood.r*4.));
   albedo*=clamp(.861+slat*.33+wood.g*1.46+wood.b*1.039-.51*seams-knots*.362,.33,1.687);
   beam=vec3(.92,.627,.31);
 }else if(finish.w>24.5){
   albedo*=.57+.436*st.y+.141*line(st.x+.5,.083)+.641*mottled;
   beam=vec3(.58,.73,.41);
 }else if(finish.w>23.5){
   vec2 rock=southPoint.xz+vec2(.437,-.395)*southPoint.y;
   vec3 rough=texture2D(grain,rock*.612).rgb-.5;
   float damp=smoothstep(.029,.23,st.x+rough.g*.4);
   float fleck=texture2D(grain,rock*3.89).b-.5;
   float vein=sin(dot(southPoint,vec3(9.8,42.11,4.38))+rough.b*8.2+fleck*2.4);
   float moss=smoothstep(.041,.19,rough.g+rough.b+fleck*.33);
   albedo=mix(albedo,vec3(.113,.139,.046),moss);
   albedo*=clamp(.966+rough.b*2.61+rough.r+fleck*1.394+.108*vein,.23,1.87);
   albedo*=.353+.713*damp;
   gloss=.596-.482*damp;
   beam=vec3(.489,.601,.784);
 }else if(finish.w>19.5){
   float age=noiseCell(vec2(floor(st.x),2.));
   vec2 slope=vec2(southPoint.x+.63*southPoint.z,southPoint.y-.32*southPoint.z);
   vec3 leaf=texture2D(grain,slope*.437).rgb-.5;
   float shape=st.y+1.68*leaf.r+leaf.b+.11*abs(cell.x-.5);
   if(shape>.71+.178*age)discard;
   albedo*=clamp(.38+st.y*.721+1.92*leaf.b+leaf.g+.252*age,.16,1.787);
   beam=vec3(.671,.824,.49);
 }else if(finish.w>18.5){
   ${drip}
 }else if(finish.w>17.5){
   ${glass}
 }else if(finish.w>16.5){
   float bay=floor(st.x);
   float tone=noiseCell(vec2(bay,1.13));
   float along=abs(cell.x-.5);
   float reveal=smoothstep(.108,.274,along);
   float cool=step(.592,tone);
   float post=smoothstep(.398,.48,along);
   float high=smoothstep(.63,.87,st.y);
   float rail=max(line(st.y*2.,.035),line(st.x*4.,.038));
   float pane=max(.31,1.-rail*.64);
   vec3 wood=vec3(.084,.021,.014)*(.85+mottled);
   vec3 plaster=vec3(.59,.537,.451)*(.9+mottled*.41);
   albedo=mix(plaster,wood,post);
   albedo=mix(albedo,vec3(.176,.157,.141)*pane,(1.-reveal)*(1.-cool));
   beam=mix(vec3(1.,.587,.177),vec3(.497,.761,.881),max(reveal,cool));
   power*=(.124+.42*tone+.39*high)*(.31+.67*cool+3.16*(1.-reveal))*(1.-post);
   power*=mix(pane,1.,max(reveal,cool));
   albedo*=.71-.42*high+.13*st.y;
 }else if(finish.w>14.5){
   vec2 q=2.*st-1.;
   vec2 p=vec2(southPoint.x+southPoint.z*.47,southPoint.y+southPoint.z*.81);
   vec3 twig=texture2D(grain,p*.097+st*.136).rgb-.5;
   vec3 bud=texture2D(grain,p*.031+st*.017).rgb-.5;
   float mass=length(q)+twig.g*1.57+twig.b*2.71+bud.b*1.54;
   float gap=twig.g*.93+twig.r*.56+bud.r;
   if(mass>.851||gap<-.048)discard;
   float mixed=clamp(.44+twig.b*3.73+bud.b*2.44,0.,1.);
   vec3 white=vec3(1.,.946,.814);
   vec3 pink=vec3(.872,.367,.414);
   vec3 petals=mix(pink,white,mixed);
   vec3 green=vec3(.124,.162,.039);
   albedo=mix(green,petals,smoothstep(-.212,-.01,bud.g+bud.r*.736));
   albedo*=.968+.83*twig.r+.62*twig.g;
   power*=.34+.71*mixed;
   beam=vec3(1.,.74,.58);
 }else if(finish.w>13.5){
   vec2 clay=vec2(southPoint.x+southPoint.z*.762,southPoint.y);
   float glaze=texture2D(grain,clay*vec2(.144,.061)).b;
   float drop=sin(clay.x*14.+glaze*2.+.327*sin(clay.y*6.));
   float jade=smoothstep(.562,.645,glaze+.064*drop);
   float cream=1.-smoothstep(.348,.407,glaze+.058*drop);
   albedo=mix(albedo,vec3(.043,.254,.097),jade);
   albedo=mix(albedo,vec3(.98,.737,.438),cream);
   albedo*=.976+.53*mottled;
   beam=vec3(.97,.728,.549);
 }else if(finish.w>12.5){
   vec2 p=vec2(abs(st.x),st.y);
   float band=step(.061,p.x)*step(p.x,.939)*step(.126,p.y)*step(p.y,.903);
   vec3 wash=mix(vec3(.091,.117,.081),albedo,band);
   vec2 aspect=p*vec2(1.,1.921);
   float seal=step(.768,p.x)*step(p.x,.816)*step(.207,p.y)*step(p.y,.264);
   float sun=1.-smoothstep(.066,.068,length(aspect-vec2(.65,1.492)));
   wash=mix(wash,vec3(.64,.076,.031),max(seal,sun));
   float ink=0.;
   for(int j=0;j<4;j++){
     float a=float(j);
     float x=p.x*6.+3.71*a+sign(st.x)*1.823;
     float hill=.53-.105*a+.094*cos(x)+.063*sin(1.917*x)+.04*sin(x*3.71)+.055*mottled;
     float depth=p.y-hill;
     float weight=(1.-smoothstep(-.01,.01,depth))*smoothstep(-.19,.0,depth);
     ink+=weight*(.28+.119*a);
   }
   albedo=mix(wash,vec3(.027,.047,.048),band*min(.92,ink))*(1.+mottled*.45);
   power*=.98;
 }else if(finish.w>11.5){
   float tick=line(st.x*14.,.086);
   float border=panelEdge(st,.024);
   float bands=panelEdge(st,.014);
   albedo*=.93-.05*tick-.58*border+.11*bands+.35*mottled;
   power*=.81-.53*border;
 }else if(finish.w>10.5){
   float board=floor(st.x);
   float tint=noiseCell(vec2(board,1.));
   float seam=line(st.x,.026);
   albedo*=.88+.19*tint-.51*seam+.051*cos(132.*st.x+sin(st.y*6.+tint*9.))+.38*mottled;
   power*=1.-seam*.53;
 }else if(finish.w>9.5){
   float z=southPoint.z;
   float time=sgTime*1.27;
   float splash=step(1.,st.y);
   float along=st.y-time;
   float drift=z+.007*sin(15.*z+along*31.);
   vec2 flow=vec2(drift*.26,along*.217);
   float streak=texture2D(grain,flow).b-.5;
   float jet=texture2D(grain,vec2(southPoint.x*.32+drift*.64,along*.74)).b-.5;
   float edge=smoothstep(.71,1.,st.y);
   float stem=sin(z*31.+sin(z*11.+1.2)+sin(along*19.)*.8);
   float air=streak*2.37+jet*1.93+stem*.217;
   float gaps=smoothstep(.81,.996,abs(st.x))*(1.-splash);
   if(air<-.64+gaps*.58+splash*.49+step(2.,st.y)*.13)discard;
   albedo*=clamp(.839+.023*stem+air+.14*edge,.42,1.52);
   power*=.42+.42*edge+.14*jet;
   beam=mix(vec3(.121,.483,.756),vec3(.31,.76,1.07),.41+.37*sin(z*.47+sgTime*.36)+.13*stem);
 }else if(finish.w>7.5){
   float jet=texture2D(grain,vec2(southPoint.x*.41,st.y*1.6-sgTime*.9)).g;
   float pulse=sin(st.y*37.-sgTime*13.);
   if(jet+.062*pulse<.221)discard;
   albedo*=.41+.84*jet+.21*pulse;
   beam=vec3(.74,.83,1.09);
   power*=.64+.263*cos(sgTime*1.77+southPoint.x*.12);
 }else if(finish.w>6.5){
   float fold=panelEdge(st,.047);
   albedo*=.84+.13*fold+.143*st.y;
   power*=1.18-.31*fold+.18*sin(sgTime*2.44+.41*southPoint.z);
   beam=vec3(.87,.89,1.);
 }else if(finish.w>5.5){
   float a=noiseCell(vec2(floor(st.x),1.));
   vec2 q=(cell-vec2(.5,.34+.42*a))*vec2(.58,1.);
   float r=length(q);
   float theta=atan(q.y,q.x);
   float bloom=.191+.052*sin(theta*5.);
   if(r>bloom&&cell.y>.2+.138*sin(st.x*4.5))discard;
   if(r>bloom)albedo=vec3(.047,.156,.025);
   else if(r<.068)albedo=vec3(.89,.471,.029);
   else albedo=mix(albedo,vec3(.98,.67,.61),step(.77,a));
 }else if(finish.w>4.5){
   vec2 q=cell*vec2(2.,1.)-vec2(1.,.5);
   float radius=length(q);
   float angle=atan(q.y,q.x);
   float petals=.8+.2*cos(8.*angle);
   float spiral=abs(radius-.39*petals);
   float gold=1.-smoothstep(.014,.028,spiral);
   float peony=1.-smoothstep(.0,.028,abs(radius-.245*petals));
   vec2 corner=abs(q)-vec2(.625,.176);
   float cloud=length(corner)-.108-.03*cos(5.*atan(corner.y,corner.x));
   float lamp=1.-smoothstep(.0,.014,abs(cloud));
   float wave=.27*sin(q.x*7.+sgTime*.35);
   float strand=1.-smoothstep(.011,.023,abs(abs(q.y)-.271+wave*.51));
   vec3 pattern=vec3(.932,.051,.171)*peony+albedo*gold;
   pattern+=vec3(.092,.83,.93)*lamp+vec3(.278,.97,.49)*strand*.64;
   pattern+=vec3(.54,.287,.97)*(1.-smoothstep(.013,.037,abs(radius-.11)));
   albedo=vec3(.027,.009,.008)+pattern;
   beam=vec3(1.,.95,.92);
   power*=.81+.195*cos(sgTime*1.7+5.*q.x);
 }else if(finish.w>3.5){
   float cover=noiseCell(floor(st)+floor(southPoint.xy));
   float side=line(st.x,.049);
   float title=smoothstep(.48,.51,cell.y)*(1.-smoothstep(.84,.87,cell.y));
   title*=1.-smoothstep(.244,.31,abs(cell.x-.5));
   float print=line(st.y*23.,.134)*step(.34,cell.x)*step(cell.x,.64);
   vec3 jacket=mix(vec3(.028,.19,.141),vec3(.53,.053,.021),cover);
   jacket=mix(jacket,vec3(.11,.082,.039),step(.61,cover));
   jacket=mix(jacket,vec3(.469,.277,.114),step(.86,cover));
   float gilding=line(st.y-.11,.016)+line(st.y-.23,.016);
   albedo=mix(jacket,albedo*(1.-.91*print),title)*(1.-side*.87)+gilding*.31;
 }else if(finish.w>2.5){
   float spray=texture2D(grain,vec2(southPoint.z*3.1,st.y*5.-sgTime*2.)).g;
   float flow=sin(44.*st.y-sgTime*13.)+.6*cos(61.*st.y-sgTime*15.);
   albedo*=.83+.47*flow+.36*spray;
   beam=vec3(.317,.77,.96);
   power*=.86+.17*sin(sgTime*2.73+southPoint.z);
 }else if(finish.w>1.5){
   beam=vec3(.79,1.,1.01);
 }
 diffuseColor.rgb=albedo*dye.a*(1.-.23*sgWet);
 totalEmissiveRadiance=power*albedo*beam*dye.a*(.012+.988*sgNight)+skyLight;
 if(abs(layer-8.)<.5)totalEmissiveRadiance=vec3(0.);
 if(finish.w>14.5&&finish.w<15.5)totalEmissiveRadiance+=albedo*dye.a*(1.-sgNight)*.196;
`

const sheen=`
 vec3 eye=normalize(vViewPosition);
 vec3 sun=mat3(viewMatrix)*sgLightDir;
 float spec=pow(max(0.,dot(normal,normalize(eye+sun))),28.+83.*gloss);
 float rim=pow(max(0.,1.-dot(normal,eye)),3.);
 outgoingLight+=(gloss+sgWet*.26)*(1.-sgNight)*(vec3(.96,.83,.64)*spec*.53+vec3(.14,.21,.31)*rim);
 if(abs(layer-9.)<.5&&finish.w>22.5){
   vec3 n=inverseTransformDirection(normal,viewMatrix);
   vec3 lamp=normalize(vec3(.328,.64,-.694));
   float wash=pow(max(0.,dot(lamp,n)),1.44);
   float glint=pow(max(0.,dot(normal,normalize(eye+mat3(viewMatrix)*lamp))),32.);
   outgoingLight+=sgNight*(albedo*(.08+wash*1.36)+gloss*glint*.084)*vec3(.74,.87,1.14);
 }
 if(abs(layer-8.)<.5){
   ${spotlights}
 }
 #include <opaque_fragment>
 #ifndef TONE_MAPPING
 if(abs(layer-1.)<.5)gl_FragColor.a=.19;
 #endif
`
let masks
export const letterAtlas=()=>masks??=lettering()
const cache=new WeakMap()
export function tangFinish(u){
  if(cache.has(u))return cache.get(u)
  const mat=new T.MeshLambertMaterial({flatShading:true,side:T.DoubleSide})
  mat.customProgramCacheKey=()=> 'xian-tang'
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{grain:{value:plate('rock')},letters:{value:letterAtlas()},
      sgNight:u.sgNight,sgWet:u.sgWet,sgLightDir:u.sgLightDir,sgTime:u.skyTime,
      skyEdge:u.sgAir,skyTop:u.sgZenith})
    s.vertexShader=varyings+`
      attribute vec4 pigment;
      attribute vec4 inlay;
      uniform float sgTime;
    `+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      if(inlay.w>7.5&&inlay.w<8.5){
        float wave=.41+.33*sin(sgTime*1.27+position.x*.088);
        transformed.y-=uv.x*4.*uv.y*(1.-uv.y)*wave;
      }else if(inlay.w>6.5&&inlay.w<7.5){
        transformed.y+=.047*sin(position.x*.253+position.z*.145+sgTime*1.81);
      }
      if(abs(inlay.w-25.)<.5&&inlay.x<.5){
        float gust=.051*sin(sgTime*1.358+position.z*.38)+.031*sin(sgTime*2.32+position.x*.955);
        transformed.xz+=vec2(.87,-.48)*gust*uv.y*uv.y;
      }
      southPoint=transformed;
      patinaNormal=normalMatrix*normal;
      panel=uv;
      dye=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
      finish=inlay*vec4(1.,.05,.00392157,1.);
    `)
    s.fragmentShader=varyings+fields+s.fragmentShader
      .replace('#include <color_fragment>',pigments)
      .replace('#include <normal_fragment_maps>',relief)
      .replace('#include <opaque_fragment>',sheen)
  }
  cache.set(u,mat)
  return mat
}
