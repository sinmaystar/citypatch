import {markings} from './markings.js'
import {DataArrayTexture,DoubleSide,LinearFilter,LinearMipmapLinearFilter,MeshLambertMaterial,RedFormat} from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {paint} from '../heritage/finishes.js'
import {faceDirection} from '../render/face.js'
import {stillWater} from '../render/water.js'
import {hours} from './market.js'
import words from './words.json' with {type:'json'}

export const P={
  dial:paint(0xf2efdf,.619,42,.195),
  polished:paint(0x716a66,.294,37,.576),lime:paint(0xf2ede4,1.547,1,.189,3),
  bark:paint(0x604837,.197,1,.087),scar:paint(0x795d46,.177,1,.063),
  atriumLight:paint(0xe2f0ef,1.134,0,.154,1),
  walkwayGlass:paint(0x627c8f,.462,41,.526),
  campusBrick:paint(0xa87e58,.17,3,.094),campusStep:paint(0xc4bcaf,.33,17,.211),
  chalkBrick:paint(0xe2dacc,.214,35,.125),earth:paint(0x796b63,.147,36,.144),
  porcelain:paint(0xdde2df,.307,1,.124),porphyry:paint(0xb2aca6,.37,37,.518),
  siding:paint(0x156dc5,.22,38,.462),oxide:paint(0x233a3e,.166,0,.341),
  chalk:paint(0xe4dccb,.26,1,.094),understory:paint(0x556d3a,.11,34,.087),
  limestone:paint(0xdebf9d,.38,32,.18),mosaic:paint(0xc6b49e,.17,33,.23),
  lacquer:paint(0xe53547,1.23,0,.41),enamel:paint(0x247ec8,1.14,0,.28),
  shell:paint(0xe5d3ce,2.13,40,.41,3),warmMarble:paint(0xd9bfa9,1.13,2,.33,3),
  unionStep:paint(0xddd8cc,.982,17,.234,3),worn:paint(0xf4f1e9,.944,39,.141,3),
  litBridge:paint(0x88c5e6,.436,26,.521),
  skyGlass:paint(0x91b9c4,.334,43,.451),pineGlass:paint(0x254044,.209,43,.278),
  transom:paint(0x6895a1,.268,44,.421),sage:paint(0xabbbad,.327,1,.217),
  carmine:paint(0xc82826,.41,1,.125),
  redBrick:paint(0xc86747,.31,3,.11),terracotta:paint(0x97402b,.179,1,.15),
  cobalt:paint(0x5dafe6,.51,26,.61),
  maple:paint(0xc69259,.389,29,.39),padding:paint(0x255f63,.53,0,.17),
  entryGlass:paint(0x173141,.29,26,.32),upperBand:paint(0x245d7b,.37,26,.53),
  daylight:paint(0x80b0ca,.61,26,.21),standBlue:paint(0x3988b4,.59,0,.31),
  alloy:paint(0x697584,.13,1,.39),brickPaving:paint(0xc18165,.18,24,.16),
  diodes:paint(0xb02920,1.19,0,.19,2),
  turf:paint(0xb05a4e,.146,31,.132),
  running:paint(0xb25a48,.139,27,.21),tennis:paint(0x416889,.146,28,.22),
  track:paint(0xac706a,.13,1,.24),playField:paint(0x879c80,.14,25,.23),
  bay:paint(0x776d62,.15,30,.18),
  asphalt:paint(0x776d62,.15,1,.18),sugar:paint(0xe3ac70,.47),crisp:paint(0xb35127,.44),
  shutter:paint(0x979690,.114,22,.29),bulb:paint(0xffde9d,4.22,23,.23,1),
  lantern:paint(0xff3821,1.87,23,.11,1),scarlet:paint(0xe92c1b,1.39,23,.11,1),
  coals:paint(0x802816,1.54,23,.11,1),
  vermilion:paint(0xb54c39,.37),maroon:paint(0x733c3d,.17,0,.42),indigo:paint(0x265389,.2,0,.32),
  cyan:paint(0x1da6d4,.25,0,.44),amber:paint(0xfcc531,.36,0,.38),
  facing:paint(0xe4d6cc,.28,2,.12),buff:paint(0xb49c8a,.15,2,.16),
  sand:paint(0xdaceb9,.22,2,.12),cream:paint(0xebe1d1,.26,2,.14),
  reveal:paint(0x9c907e,.12,2,.1),joint:paint(0x73695b,.1,1),
  rose:paint(0xb48674,.11,3),rust:paint(0x915c46,.11,3),
  ivory:paint(0xe4e0d8,.24,1,.17),cement:paint(0x8a8781,.16,1),
  tread:paint(0xaa9d89,.19,17,.07),granite:paint(0xada89f,.13,5,.18),paving:paint(0xb5b0a4,.13,5,.25),
  dark:paint(0x65645e,.14,5,.17),trim:paint(0x797672,.16,5,.18),
  marble:paint(0xb7ab99,.45,5,.38),tile:paint(0x596068,.09,4,.33),
  boulder:paint(0xd4baa0,.23,1,.17),shingle:paint(0x495562,.11,19,.31),
  striped:paint(0xccc5b8,.18,21,.22),hedge:paint(0x42512a,.12,8),lawn:paint(0x838444,.12,8),
  brush:paint(0x758237,.14,8),water:paint(0x456861,.09,11,.64),
  oak:paint(0x996740,.5,13,.24),beech:paint(0xbc9866,.55,13,.27),
  walnut:paint(0x73452e,.44,13,.31),paper:paint(0xeee5ce,.36,0,.03),
  black:paint(0x181b1f,.17,0,.12),white:paint(0xedece4,.47,0,.17),
  ink:paint(0x142132,.33),jade:paint(0x286456,.33),
  ochre:paint(0xca7f36,.38),red:paint(0xb52a25,.68),
  steel:paint(0x777e80,.23,0,.56),silver:paint(0xc0c6c4,.26,0,.76),
  brass:paint(0xbda06a,.37,0,.59),bronze:paint(0x54402f,.21,0,.41),
  gold:paint(0xebca6f,1.27,0,.51),iron:paint(0x383c3d,.19,0,.27),
  glow:paint(0xffdeac,2.97,0,.15,1),light:paint(0xfff1de,2.42,0,.11,1),
  screen:paint(0x8abaca,1.7,0,.18,1),frame:paint(0x414f57,.17,0,.24),
  curtain:paint(0x2f5266,.48,20,.5),glass:paint(0x2d5065,.41,9,.46),slate:paint(0x102031,.41,9,.31),
  clear:paint(0x548995,.51,9,.47),blue:paint(0x225771,.54,9,.44),
  recess:paint(0x171e26,.1,1),slot:paint(0x1a2737,.36,16,.18),
  plinth:paint(0x9d998e,.24,2,.28),rail:paint(0x6a6861,.174,0,.31)
}

const names=Object.keys(words)
const span=text=>Math.min(1,text.length/7)
const script=new Set(['xue','sheng','huo','dong','zhong','xin','gym','tu','shu','guan','northwest','nw','library','xisu','snnu','maxim','alumni'])
export function letters(g,name,x,y,z,w,h,p=P.ink,vertical=false){
  const i=names.indexOf(name)
  if(i===-1)throw Error(name)
  const u=span(words[name])
  const uv=vertical?[u,0,u,1,0,1,0,0]:[0,0,u,1]
  g.wall(x-w/2,y,x+w/2,y+h,z,{...p,layer:64+i},uv)
}

function typeAtlas(){
  const w=640,h=88,canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const pixels=new Uint8Array(w*h*names.length)
  for(let i=0;i<names.length;i++){
    const name=names[i],text=words[name],width=w*span(text)
    ctx.clearRect(0,0,w,h)
    ctx.save()
    ctx.fillStyle='#fff'
    ctx.font=script.has(name)?'bold 78px "STKaiti","KaiTi","Noto Serif CJK SC",serif':
      'bold 75px "Noto Sans CJK SC",Arial,sans-serif'
    if(name==='xisu')ctx.font='600 82px "STKaiti","KaiTi","Noto Serif CJK SC",serif'
    const box=ctx.measureText(text)
    ctx.scale((width-8)/box.width,1)
    if(['xue','sheng','huo','dong','zhong','xin'].includes(name))ctx.transform(1,-.026,-.149,1,6.722,1.26)
    if(name==='xisu')ctx.transform(1,-.004,-.135,1,4.2,2.42)
    ctx.textAlign='center'
    ctx.fillText(text,box.width*.5*width/(width-8),(h+box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)*.5)
    ctx.restore()
    const data=ctx.getImageData(0,0,w,h).data
    for(let j=0;j<w*h;j++)pixels[i*w*h+j]=data[4*j+3]
  }
  const tex=new DataArrayTexture(pixels,w,h,names.length)
  tex.format=RedFormat
  tex.anisotropy=4
  tex.minFilter=LinearMipmapLinearFilter
  tex.magFilter=LinearFilter
  tex.generateMipmaps=true
  tex.needsUpdate=true
  return tex
}

const trading='sgHour>='+hours.open.toFixed(1)+'&&sgHour<'+hours.close.toFixed(1)

const vary=/* glsl */`
  varying vec3 sitePos;
  varying vec2 bay;
  varying vec4 colorant,finish;
`
const fields=faceDirection+/* glsl */`
  uniform float sgNight,sgWet,sgHour,skyTime,sgDirect;
  uniform vec3 sgLightDir,sgAir,sgZenith;
  uniform sampler2D aggregate;
  uniform highp sampler2DArray inscriptions;
  float patina(vec2 p){
    vec3 q=fract(p.xxy*vec3(.1531,.1981,.1123));
    q+=dot(q,q.yxz+19.3);
    return fract((q.x+q.z)*q.y);
  }
  vec2 score(vec2 q,vec2 width){
    vec2 delta=max(vec2(.00001),fwidth(q));
    vec2 seam=abs(fract(q+.5)-.5);
    return (1.-smoothstep(width-delta,width+delta,seam))*min(vec2(1.),width*2.2/delta);
  }
`
const surface=/* glsl */`
  float k=floor(finish.x+.5),shine=finish.z;
  vec3 n=surfaceFace(sitePos);
  vec2 uvw=abs(n.y)>.71?sitePos.xz:vec2(abs(n.z)>abs(n.x)?sitePos.x:sitePos.z,sitePos.y);
  vec3 coarse=texture2D(aggregate,uvw*vec2(.074,.041)).rgb-.5;
  vec3 speck=texture2D(aggregate,uvw*.752).rgb-.5;
  vec3 base=colorant.rgb;
  float rough=0.;
  float lit=finish.y;
  bool stepStone=k==17.;
  bool roofTile=k==19.;
  if(roofTile)k=4.;
  if(k==21.){
    float x=(uvw.x+.039*uvw.y)/2.31;
    base*=.813+.186*smoothstep(-fwidth(x),fwidth(x)+.0001,sin(x*3.14159));
    k=5.;
  }
  if(k==30.){
    vec2 border=score(bay,vec2(.0185,.0094));
    base=mix(base,vec3(.81,.78,.68),max(border.x,border.y));
    k=1.;
  }
  bool thinBrick=k==35.,earth=k==36.;
  if(thinBrick)k=3.;
  if(earth)k=2.;
  if(k==42.){
    float a=sgHour*.523599,b=sgHour*6.283185;
    vec2 hour=vec2(sin(a),cos(a)),minute=vec2(sin(b),cos(b));
    float h=length(bay-hour*clamp(dot(bay,hour),-.12,.529))-.047;
    float m=length(bay-minute*clamp(dot(bay,minute),-.139,.773))-.029;
    float r=length(bay),d=max(.002,length(fwidth(bay))*.48);
    float slot=abs(fract(atan(bay.x,bay.y+.001)*1.909859+.5)-.5);
    float tick=max(slot-.069,abs(r-.858)-.082);
    float ink=min(min(h,m),min(r-.087,tick));
    base*=.033+.967*smoothstep(-d,d,ink);
  }
  if(k==39.){
    vec2 west=(bay-vec2(5.4,-5.464))/vec2(1.33,1.16);
    vec2 east=(bay-vec2(-2.56,-1.911))/vec2(.95,.57);
    float wear=exp(-min(dot(west,west),dot(east,east)));
    float stain=smoothstep(.18,.391,wear*(.491+coarse.g*1.17+speck.r*2.88));
    base*=1.-.481*stain;
    k=1.;
  }
  if(k==40.){
    float vein=sin(sitePos.y*3.94+sitePos.x*6.48+coarse.g*5.13+speck.g*1.72);
    base*=.955+.111*coarse.g+.138*speck.r-.088*smoothstep(.891,.987,vein);
    rough=.007*speck.g;
  }
  if(k==37.){
    vec3 grain=texture2D(aggregate,uvw*vec2(8.73,13.73)).gbr-.5;
    base*=clamp(1.+grain.r*3.3+grain.b*4.8+coarse.r*.47,.23,2.66);
    rough=.006*grain.g;
  }
  if(k==38.){
    vec2 joint=score(uvw/vec2(1.361,1.174),vec2(.0076));
    base*=1.-.62*max(joint.x,joint.y);
  }
  bool limestone=k==32.;
  if(limestone)k=2.;
  if(k==33.){
    vec2 bands=score((uvw+vec2(1.54,.875))/2.32,vec2(.028));
    base=mix(base,vec3(.211,.121,.092),max(bands.x,bands.y));
    k=5.;
  }
  if(k==24.){
    float distance=abs(fract((sitePos.z-13524.1)/3.63+.5)-.5);
    float fade=max(.0001,fwidth(sitePos.z)/7.26);
    base=mix(vec3(.794,.702,.555),base,smoothstep(.153-fade,.153+fade,distance));
    k=5.;
  }
  if(stepStone)k=5.;
  bool slab=k==5.;
  bool walkway=k==41.;
  bool portico=k==43.||k==44.;
  bool gymGlass=k==26.||walkway||portico;
  bool glass=k==9.||k==16.||k==20.||gymGlass;
  vec3 lamp=vec3(1.,.795,.53);
  if(k==22.){
    if(${trading})discard;
    float ridge=sin(84.*uvw.y);
    base*=.81+.21*ridge;
    rough=.012*ridge;
  }else if(k==23.){
    if(!(${trading}))lit*=.03;
  }else if(k==25.||k==27.||k==28.||k==31.){
    ${markings}
  }else if(k==29.){
    vec2 board=uvw/vec2(.127,1.86);
    board.y+=patina(floor(board.xx))*4.;
    vec2 gap=score(board,vec2(.006,.0013));
    float seam=max(gap.x,gap.y);
    float close=1.-smoothstep(.19,1.12,length(fwidth(board)));
    float grain=texture2D(aggregate,uvw*vec2(6.31,.392)).g-.5;
    base*=.97+.66*grain+.31*coarse.r+.25*close*(patina(floor(board))-.5)-.27*seam;
    float border=max(abs(bay.x)-11.51,abs(bay.y)-17.42);
    float w=max(.0001,fwidth(border));
    base=mix(base,vec3(.033,.136,.196),1.-smoothstep(.051-w,.051+w,abs(border)));
    base*=1.-.33*smoothstep(18.,29.,abs(bay.x));
    rough=.0012*grain;
  }else if(k>=64.){
    float coverage=texture(inscriptions,vec3(bay.x,1.-bay.y,k-64.)).r;
    float slope=fwidth(bay.y);
    float edge=.427-.126*smoothstep(.012,.09,slope)+.17*smoothstep(.15,.31,slope);
    if(coverage<edge)discard;
    if(finish.w>1.5){
      vec2 b=vec2(98.*bay.x,17.*bay.y);
      float fade=1.-smoothstep(.19,.84,length(fwidth(b)));
      float pin=fade*(1.-smoothstep(.071,.144,length(fract(b)-.5)));
      base+=pin*vec3(.31,.28,.165);
      lit+=2.61*pin;
    }
  }else if(k>0.&&k<6.){
    base*=clamp(1.+speck.r*.38+coarse.g*.55,.61,1.38);
    rough=.017*speck.g;
    if(k>1.){
      vec2 stone=earth?vec2(.549,.287):limestone?vec2(.931,.331):vec2(1.195,.89);
      vec2 q=(roofTile?bay:uvw)/(slab?vec2(.824,.612):k==2.?stone:k==3.?vec2(.235,.081):vec2(.219,.347));
      if(thinBrick)q=uvw/vec2(.181,.063);
      if(k==3.||earth)q.x+=.5*mod(floor(q.y),2.);
      vec2 seams=score(q,k==3.?vec2(.023,.059):k==4.?vec2(.047,.066):vec2(.0065,.007));
      float joint=max(seams.x,seams.y);
      float tone=(patina(floor(q))-.5)*(1.-smoothstep(.24,.88,length(fwidth(q))));
      base*=1.+tone*.159-(thinBrick?.695:k==3.?-.26:.43)*joint;
      rough-=joint*.008;
      if(k==4.){
        float rib=cos(q.x*6.283185)*(1.-smoothstep(.16,.4,fwidth(q.x)));
        base*=1.+rib*.19;
        rough+=rib*.018;
      }
      if(k==2.)base*=.89+.11*smoothstep(.02,.36,fract(q.y)+.15*coarse.g);
    }
  }else if(k==34.){
    vec3 moss=texture2D(aggregate,uvw*vec2(4.4,5.1)).gbr-.5;
    vec3 grass=texture2D(aggregate,uvw*vec2(12.,1.36)).grb-.5;
    float growth=.52+coarse.g*1.94+speck.r*.89+moss.b*.76;
    vec3 shade=mix(vec3(.06,.038,.015),base,smoothstep(.168,.551,growth));
    float scale=1.-smoothstep(.16,.83,length(fwidth(uvw*6.)));
    float litter=scale*smoothstep(.18,.29,moss.r)*smoothstep(.04,.26,grass.b);
    base=mix(shade,vec3(.482,.276,.097),litter);
    base*=clamp(.54+1.02*growth+1.82*moss.g+1.62*grass.r,.32,2.22);
    rough=.036*moss.b+.086*grass.r;
  }else if(k==8.){
    vec2 leaves=texture2D(aggregate,uvw*2.25).gb-.5;
    base*=clamp(.91+coarse.b*.87+speck.b*.82+leaves.x*2.2,.28,1.55);
    rough=leaves.y*.05;
  }else if(k==11.){
    vec2 a=texture2D(aggregate,uvw*.39+.042*skyTime).gr-.5;
    vec2 b=texture2D(aggregate,uvw.yx*vec2(.64,1.07)-skyTime*.058).gr-.5;
    rough=(a.x+b.y)*.029;
    base*=1.+a.y*.82+b.x*.59;
  }else if(k==13.){
    float grain=texture2D(aggregate,uvw*vec2(.568,6.93)).b-.5;
    base*=1.+grain*.54+coarse.r*.31;
    rough=grain*.0013;
  }else if(k==14.){
    vec2 edge=score(vec2(bay.x,bay.y*6.),vec2(.054,.02));
    vec2 w=max(fwidth(bay),vec2(.0001));
    float paperLabel=1.-smoothstep(.06-w.y,.06+w.y,abs(.17-bay.y));
    float spine=1.-smoothstep(.011-w.y,.011+w.y,abs(.862-bay.y));
    base=mix(base,vec3(.78,.723,.592),max(paperLabel,spine)*.85)*(1.-edge.x*.57);
  }
  vec3 roomLight=vec3(0.);
  if(glass){
    vec2 q=fract(bay);
    vec2 rail=score(bay,k==16.?vec2(.183,.033):vec2(.018,.016));
    if(gymGlass)rail=score(bay,vec2(.008,.008));
    float bar=max(rail.x,rail.y);
    float seed=patina(floor(bay)+floor(sitePos.xy*.018));
    if(k==20.)seed=patina(floor(bay/vec2(3.,2.))+8.);
    float transom=1.-smoothstep(.016,.049,abs(q.y-.762));
    float ao=smoothstep(.0,.118,min(q.x,1.-q.x))*smoothstep(.0,.174,1.-q.y);
    float blind=smoothstep(.63+seed*.48,.69+seed*.48,q.y);
    if(gymGlass){blind=0.;ao=.986;transom=0.;}
    base*=mix(.43,1.,ao)*(.85+.35*seed);
    base+=vec3(.076,.084,.086)*blind;
    base=mix(base,vec3(.026,.039,.044),max(bar,transom*.62));
    float occupied=smoothstep(5.,7.,sgHour)-smoothstep(21.5,23.7,sgHour);
    float bulb=step(.46,seed)*occupied*.81+.062;
    if(k==20.)bulb*=.48+.52*smoothstep(.13,.86,seed);
    roomLight=mix(vec3(1.,.68,.344),vec3(.73,.86,.91),step(.77,seed))*
      sgNight*lit*bulb*ao*(1.-bar)*(.31+.65*blind+.16*transom);
    if(gymGlass){
      float wall=shine<.4?.198:gl_FrontFacing?.36:.116;
      roomLight=vec3(.64,.792,.884)*sgNight*lit*wall*(.92+.18*seed)*(1.-bar);
      base*=1.-.59*sgNight;
    }
    if(k==16.)base=mix(base,vec3(.695,.625,.495),bar);
    if(walkway){
      float wall=1.-smoothstep(.009,.016,abs(q.y-.742));
      float sash=max(wall,bar);
      base=mix(base,vec3(.018,.033,.041),sash);
      float row=step(.613,patina(vec2(floor(bay.x),1.)));
      vec2 box=(q-vec2(.52,.593))*vec2(1.,3.64);
      float radius=length(box),w=min(.12,length(fwidth(box)));
      float ceilingDisc=1.-smoothstep(.093-w,.104+w,radius);
      roomLight+=row*vec3(1.,.917,.631)*(2.18*ceilingDisc+.422*exp(-24.*radius*radius));
    }
    lit=k==16.?.143:gymGlass?.199:.065;
  }
  diffuseColor.rgb=base*colorant.a*(1.-sgWet*(slab?.26:.093));
  float warm=mix(finish.w>.5?.48:.069,1.,sgNight);
  // Warm stone in the deep portal receives diffuse light from the forecourt.
  if(finish.w>2.5)warm=mix(.112,.231,sgNight);
  totalEmissiveRadiance=(lamp*base*lit*warm+roomLight)*colorant.a;
`
const reflections=/* glsl */`
  vec3 e=normalize(vViewPosition);
  vec3 ray=inverseTransformDirection(reflect(-e,normal),viewMatrix);
  float fresnel=pow(max(0.,1.-dot(normal,e)),3.);
  float polish=shine+(slab?.39:.073)*sgWet;
  float sunlit=pow(max(0.,dot(ray,sgLightDir)),17.+128.*polish);
  outgoingLight+=vec3(1.,.92,.77)*polish*sgDirect*sunlit*.36;
  if(glass||shine>.55||slab){
    vec2 a=ray.xz/max(.016,length(ray.xz));
    float trees=.136+.057*sin(11.*a.x+15.*a.y)+.064*cos(28.*a.x)+.126*coarse.g;
    float air=smoothstep(trees-.057,trees+.064,ray.y);
    vec3 sky=mix(sgAir,sgZenith,smoothstep(.09,.87,ray.y));
    vec3 mirror=mix(vec3(.026,.04,.033),sky,air);
    float reflectance=glass?.125+.265*fresnel:slab?sgWet*(.023+.169*fresnel):.26+.37*fresnel;
    if(gymGlass){
      float skyView=smoothstep(-.06,.18,ray.y);
      mirror=mix(vec3(.06,.121,.158),sky*vec3(.5,1.02,1.52),skyView);
      reflectance=(.24+.429*fresnel)*clamp(colorant.b*1.6,.31,1.);
    }
    if(portico){
      float crown=trees-.056+.21*speck.g+.124*coarse.b;
      float openSky=smoothstep(crown-.026,crown+.032,ray.y);
      vec3 leaves=vec3(.046,.089,.049)*(.94+speck.r*2.71);
      mirror=mix(leaves,sky*vec3(.82,1.06,1.13),openSky);
      reflectance=.198+.311*fresnel;
      if(k==44.){
        // Project the reflected grid onto a horizontal plane so the
        // frame moves across the glass as the observer climbs the steps.
        vec2 plane=sitePos.xz+ray.xz*(443.35-sitePos.y)/max(ray.y,.083);
        vec2 cells=(plane-vec2(-6828.,13496.625))/vec2(1.83,3.27);
        vec2 chord=score(cells,vec2(.021,.035));
        vec2 web=score(vec2(cells.x+.78*cells.y,cells.x-.78*cells.y),vec2(.015));
        float grid=max(max(chord.x,chord.y),max(web.x,web.y));
        mirror=mix(mirror,vec3(.068,.109,.12),grid*.917);
        outgoingLight*=1.-.339*grid*(1.-sgNight);
      }
    }
    outgoingLight+=mirror*reflectance*(1.-sgNight*.89);
  }else if(k==29.){
    vec2 top=bay-ray.xz*(15.2/max(.001,ray.y));
    float spot=length(vec2(abs(top.x)-8.21,mod(top.y+3.5,7.)-3.5));
    float beam=(1.-smoothstep(.27,2.18,spot))*(1.-smoothstep(34.,36.,abs(top.y)));
    outgoingLight+=vec3(1.,.92,.76)*(.034+.092*beam)*(.13+fresnel);
  }
  #include <opaque_fragment>
  #ifndef TONE_MAPPING
    if(slab&&n.y>.85)gl_FragColor.a=.125;
    if(k==11.&&n.y>.92)gl_FragColor.a=${stillWater};
  #endif
`

let print
const cache=new WeakMap()
export function material(uniforms){
  if(cache.has(uniforms))return cache.get(uniforms)
  const m=new MeshLambertMaterial({side:DoubleSide,flatShading:true})
  m.customProgramCacheKey=()=> 'xian-guodu'
  m.onBeforeCompile=s=>{
    const {sgNight,sgWet,sgLightDir,sgAir,sgZenith,sgHour,sgDirect,skyTime}=uniforms
    print??=typeAtlas()
    Object.assign(s.uniforms,{sgNight,sgWet,sgLightDir,sgAir,sgZenith,sgHour,sgDirect,skyTime,
      inscriptions:{value:print},aggregate:{value:plate('rock')}})
    s.vertexShader=vary+'attribute vec4 pigment,inlay;\n'+s.vertexShader
      .replace('#include <shadowmap_vertex>','#undef HAS_NORMAL\n#include <shadowmap_vertex>')
      .replace('#include <begin_vertex>',`
      #include <begin_vertex>
      sitePos=transformed;
      bay=uv;
      colorant=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
      finish=inlay*vec4(1.,.05,.00392157,1.);
    `)
    s.fragmentShader=vary+fields+s.fragmentShader
      .replace('#include <color_fragment>',surface)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        // Blend the light on adjacent treads and risers once they take up
        // less than two pixels. The collision and silhouette keep every step.
        if(stepStone){
          vec3 slope=normalize(mat3(viewMatrix)*vec3(.42*bay.x,1.,.42*bay.y));
          normal=normalize(mix(normal,slope,smoothstep(35.,91.,length(vViewPosition))));
        }
        vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
        vec3 u=cross(b,normal),v=cross(normal,a);
        normal=normalize(normal-(u*dFdx(rough)+v*dFdy(rough))/max(abs(dot(u,a)),1.e-7));
      `)
      .replace('#include <opaque_fragment>',reflections)
  }
  cache.set(uniforms,m)
  return m
}

const depths=new WeakMap()
export function inscriptionDepth(original,uniforms){
  if(depths.has(uniforms))return depths.get(uniforms)
  const m=original.clone()
  m.customProgramCacheKey=()=> 'xian-guodu-letters'
  m.onBeforeCompile=s=>{
    print??=typeAtlas()
    s.uniforms.inscriptions={value:print}
    s.uniforms.sgHour=uniforms.sgHour
    const atlas='varying vec3 glyph;\n'
    s.vertexShader=atlas+'attribute vec4 inlay;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
      #include <begin_vertex>
      glyph=vec3(uv.x,1.-uv.y,inlay.x-64.);
    `)
    s.fragmentShader=atlas+'uniform float sgHour;\nuniform highp sampler2DArray inscriptions;\n'+s.fragmentShader
      .replace('#include <alphatest_fragment>',`
      #include <alphatest_fragment>
      if(glyph.z== -42.&&${trading})discard;
      if(glyph.z>=0.&&texture(inscriptions,glyph).r<.42)discard;
    `)
  }
  depths.set(uniforms,m)
  return m
}
