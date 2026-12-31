import * as T from 'three'
import {eave,hall} from './roof.js'
import {viewingPrints} from './viewing-prints.js'
import {exhibitionPrints} from './exhibition-prints.js'
import {gateLight,collectionLight} from './lighting.js'
import {architecturalDepth} from '../render/caster.js'
import {paint} from '../heritage/finishes.js'
import {random} from '../../../src/engine/sampling.js'
import signs from './signs.json' with {type:'json'}

const lettering=27,labels=Object.keys(signs)
export const M={
  flag:paint(0x984834,.49,0,.08,31),stripe:paint(0xc69349,.52,0,.14,31),
  band:paint(0xaf966f,.15,5,.06),weathered:paint(0xa18b6c,.15,5,.06),
  register:paint(0xffffff,.24,26,.22),
  black:paint(0x272426,.11),mahogany:paint(0x4e3024,.16,7,.23),
  slateFloor:paint(0x4d4946,.17,4,.44),lining:paint(0x3c3937,.16),
  felt:paint(0x221a1a,.17),linen:paint(0xb3aa9d,.32),slip:paint(0xc29463,.42,3),
  biscuit:paint(0xd6bc95,.46,3),limestone:paint(0xd8cdb9,.32,1),
  crimson:paint(0x872526,.38),jade:paint(0x507052,.51,0,.47),amber:paint(0xbf7433,.61,0,.53),
  legends:paint(0xf8e9cb,.72,23,.26),diagram:paint(0xe7dfc6,.45,24,.19),
  detail:paint(0xe4e1d9,.38,25,.11),bead:paint(0xb49a7b,.43,16,.37,28),
  plans:[20,21,22].map(id=>paint(0xffffff,.65,id,.05)),
  step:paint(0x999897,.39,19,.4),
  podium:paint(0xcfa471,.47,18,.13),patina:paint(0x543928,.21,0,.23),
  screenBar:paint(0xc0ae98,.46,0,.24),louver:paint(0xc7b7a4,.47,10,.22),
  adobe:paint(0xbf9863,.34,1,.047),ochre:paint(0xba936d,.44,1,.12),
  sandstone:paint(0xc7a16f,.58,0,.19),sand:paint(0xae9c85,.15,5,.07),
  soil:paint(0x9b7c57,.12,3),clay:paint(0x846545,.15,3),
  brick:paint(0x96918a,.17,2,.12),brickwork:paint(0x777671,.17,2,.08),
  stone:paint(0xb1a99d,.14,4,.11),cap:paint(0xdad2be,.29,0,.19),ash:paint(0x726c60,.13,0,.11),
  iron:paint(0x504943,.11,0,.43),bronze:paint(0x826142,.63,0,.51),
  gold:paint(0xc09b55,.93,0,.78),rim:paint(0xffc976,3.4,0,.45),
  aged:paint(0x745235,.39,0,.28),nail:paint(0xc1996c,.44,0,.29),
  stop:paint(0xb7916d,.48,11,.18),barrel:paint(0xd3ad7e,.54,0,.24),
  hip:paint(0xbe9369,.43,6,.15),slate:paint(0x79716b,.17,6,.15),
  pillar:paint(0xc49d73,.53,0,.16),dou:paint(0xb48b68,.46,0,.13),
  door:paint(0xd8a56c,.41,8,.13),screen:paint(0xd3a976,.51,9,.11),
  grille:paint(0xe1ba81,.47,10,.16),wood:paint(0x896448,.24,0,.18),
  plank:paint(0x9f805e,.23,7,.13),corten:paint(0x835e48,.26,16,.24),
  rust:paint(0x994634,.29,0,.36),steel:paint(0x575354,.31,0,.43),
  plaster:paint(0xe0d6c4,.27,0,.11),lacquer:paint(0x953b2c,.74,0,.24),
  shadow:paint(0x362c25,.08),glass:paint(0x445059,.16,10,.67),
  warm:paint(0xffe1ab,4.4,0),museum:paint(0x706556,.32,4,.31),
  tile:paint(0x8d8471,.56,11,.07),grass:paint(0x79844b,.08,12),
  rush:paint(0x7b864e,.04),straw:paint(0xb3a368,.05),
  fescue:paint(0x9ba45f,.24,13),oat:paint(0xc1b080,.22,13),
  reed:paint(0x9b995a,.12,13),chalk:paint(0xe2d7bc,.62),
  aggregate:paint(0x918d83,.15,17,.08),
  asphalt:paint(0x6b6766,.16,17,.09),line:paint(0xdfb74c,.16),
  gilded:paint(0xb69142,.31,0,.49),
  darkClay:paint(0x7f5937,.32,1,.13),
  framing:paint(0xe5ded0,.31,15,.11),frame:paint(0x613b31,.36,0,.17),
  shingle:paint(0xb2aba0,.24,6,.11),truss:paint(0x93989a,.19,0,.33),
  paper:paint(0xe6dac4,.22,0,.07),brass:paint(0xc7ad80,.43,0,.38),
  loess:paint(0xa78b61,.13,3),
  inset:paint(0xaf8949,.33,14,.48),
  highlight:paint(0xd8b992,.43,4,.18)
}

const inks=labels.map((id,i)=>paint(0xffffff,id==='gate'?1.12:.93,lettering+i,.18))
export const label=id=>inks[labels.indexOf(id)]

// Each print repeats on its own mip chain. Only real signage uses text.
function atlas(){
  const size=256,n=lettering+labels.length
  const bytes=new Uint8Array(size*size*4*n)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const g=canvas.getContext('2d',{willReadFrequently:true}),rng=random(7439)
  const gray=a=>'rgb('+a+','+a+','+a+')'
  function rect(c,x=0,y=0,w=size,h=size){
    g.fillStyle=typeof c==='number'?gray(c):c
    g.fillRect(x,y,w,h)
  }
  function line(c,width,x,y,u,v){
    g.strokeStyle=typeof c==='number'?gray(c):c
    g.lineWidth=width
    g.beginPath()
    g.moveTo(x,y)
    g.lineTo(u,v)
    g.stroke()
  }
  function save(i,grain=0){
    const b=g.getImageData(0,0,size,size).data
    if(grain)for(let j=0;j<b.length;j+=4){
      const a=(rng()-.5)*grain
      b[j]+=a;b[j+1]+=a;b[j+2]+=a
    }
    bytes.set(b,i*size*size*4)
  }
  function blocks(index,cols,rows,base,gap,grain,shift){
    rect(base*.56)
    const w=size/cols,h=size/rows
    for(let i=0;i<rows;i++)for(let j=-1;j<cols;j++){
      const x=j*w+(i%2)*w*shift,y=i*h,value=base+24*(rng()-.5)
      rect(value+14,x,y,w-gap,h-gap)
      rect(value,x+1,y+1,w-gap-1,h-gap-1)
    }
    save(index,grain)
  }
  rect(237)
  for(let i=0;i<940;i++){
    const x=rng()*256,y=rng()*256
    rect(230-9*rng(),x,y,3+8*rng(),1.4+2*rng())
  }
  save(0,44)
  // Horizontal rammed lifts with variable grain, broken seams and form ties.
  rect(221)
  for(let i=0;i<20;i++){
    const y=i*12.8
    rect(211+31*rng(),0,y,256,12.8)
    line(156,1.3,0,y,256,y)
    line(246,.82,0,y+1,256,y+1)
    for(let j=0;j<32;j++){
      const x=rng()*256,v=y+12*rng()
      line(183+rng()*71,.52+rng(),x,v,x+rng()*96,v+1.3*rng()-.65)
    }
  }
  for(let i=0;i<1600;i++){
    const x=256*rng(),y=256*rng(),r=.46+rng()*1.42
    rect(124+115*rng(),x,y,r,.62*r)
  }
  for(const u of [4,251])for(let i=0;i<3;i++){
    const a=42+i*85.3
    rect(240,u-1.5,a-1,3.3,2.8)
    rect(145,u-1.2,a-1.5,2.8,2.4)
  }
  line(138,.89,0,0,0,256)
  line(248,.87,1,0,1,256)
  line(144,1.48,0,0,256,0)
  save(1,31)
  blocks(2,7,15,226,1.37,40,.5)
  rect(235)
  for(let i=0;i<790;i++){
    const x=rng()*256,y=rng()*256,c=151+104*rng()
    line(c,.8+rng()*1.42,x,y,x+7*rng()-3.5,y+10*rng())
  }
  for(let i=0;i<10;i++){
    const y=26*i+6
    line(206,1.25,0,y,256,y+4*rng())
  }
  for(let k=0;k<41;k++){
    let x=rng()*256,y=rng()*256
    for(let i=0;i<7;i++){
      const u=x+7*rng()-3.5,v=y+rng()*6
      line(159,.87,x,y,u,v)
      line(237,.87,x+1.2,y,u+1.2,v)
      x=u
      y=v
    }
  }
  save(3,32)
  blocks(4,4,6,233,1.12,27,.5)
  rect(236)
  line(154,.72,0,0,0,256)
  line(147,.81,0,0,256,0)
  save(5,53)
  rect(168)
  for(let i=0;i<8;i++)for(let j=0;j<9;j++){
    const x=32*i,y=j*256/9
    rect(193,x,y+1,32,25)
    line(119,2,x,y,x+32,y)
    rect(104,x+6,y,18,29)
    rect(179,x+5,y,17,27)
    rect(239,x+6,y+1,9,25)
    rect(212,x+8,y+3,10,24)
    line(136,1,x+4,y+26,x+21,y+26)
  }
  save(6,20)
  blocks(7,2,16,235,1.4,24,.5)
  for(let i=0;i<370;i++){
    const x=rng()*256,y=rng()*256
    line(198+45*rng(),.43,x,y,x+50*rng(),y+.51)
  }
  save(7,21)
  rect(227)
  for(let i=0;i<3900;i++){
    const x=256*rng(),y=256*rng()
    line(204+rng()*41,.69,x,y,x+.18,y+7+34*rng())
  }
  for(let i=0;i<12;i++)rect(i===6?126:196,i*256/12,0,.81,256)
  save(8,17)
  for(const k of [-1,1]){
    for(let i=0;i<5;i++)for(let j=0;j<7;j++){
      const x=128+k*(19+i*22),y=30+j*32.4
      const circle=(c,u,v,r)=>{
        g.fillStyle=typeof c==='number'?gray(c):c
        g.beginPath();g.arc(u,v,r,0,2*Math.PI);g.fill()
      }
      circle(117,x,y+2,5.3)
      circle(188,x,y,4.72)
      circle(252,x-1,y-1,3.47)
      if(!i&&j===3)circle('#593823',x,y+4,8.1)
    }
  }
  save(9,9)
  // Fine louvres share a mip chain between the larger metal rails.
  rect(137)
  for(let i=0;i<21;i++){
    const x=i*256/21
    rect(203,x,0,6.6,256)
    rect(252,x+.68,0,4.3,256)
  }
  save(10)
  rect(213)
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6
    g.beginPath()
    g.ellipse(128+Math.cos(t)*62,128+Math.sin(t)*62,42,14,t,0,2*Math.PI)
    g.strokeStyle=gray(121)
    g.lineWidth=5.8
    g.stroke()
  }
  for(const r of [22,101,114]){
    g.beginPath()
    g.arc(128,128,r,0,2*Math.PI)
    g.stroke()
  }
  save(11,24)
  rect(208)
  for(let i=0;i<6700;i++){
    const x=rng()*256,y=rng()*256
    line(119+136*rng(),1.12,x,y,x+7*rng()-3.5,y+5*rng())
  }
  save(12,43)
  g.clearRect(0,0,256,256)
  for(let i=0;i<113;i++){
    const x=30+rng()*196,a=20+rng()*202
    line(140+111*rng(),1.5,x,256,x+31*rng()-15,a)
    if(i%4===0)line('#f3cd86',6,x,256,x+7,224)
  }
  // Overlap a few curved leaves and pale seed heads on the thin reeds.
  const seed=random(131038)
  for(let j=0;j<142;j++){
    const x=16+224*seed(),dx=(seed()-.5)*86,y=27+208*seed()
    g.beginPath()
    g.moveTo(x,256)
    g.quadraticCurveTo(x+dx*.37,y+12,x+dx,y)
    g.quadraticCurveTo(x+dx*.39,y+12,x+3,256)
    g.fillStyle=gray(139+116*seed())
    g.fill()
    if(y<68&&j%5===0)line('#ffedbf',2.6,x+dx,y,x+dx+5,y-3)
  }
  save(13)
  g.clearRect(0,0,256,256)
  for(let i=0;i<16;i++){
    const x=16*i+8
    rect(204,x-1.7,0,3.4,256)
    rect(245,x-1.7,0,1,256)
    rect(212,x-5.6,29,11.2,48)
    rect(142,x-4,33,8,39)
    rect(236,x-3,38,6,29)
    rect(147,x-2,47,4,13)
  }
  rect(225,0,26,256,7)
  save(14)
  rect('#f6f4ed')
  rect('#75493b',0,0,256,21)
  for(let i=0;i<3;i++){
    const x=i*256/3
    rect('#633e35',x,0,7,256)
    rect('#7c4c39',x+6,0,4,256)
    rect('#9f755d',x+10,46,74,190)
    rect('#543d37',x+14,51,66,166)
    for(let a=0;a<5;a++)rect('#825847',x+15+13*a,52,4,165)
    for(const y of [113,166,211])rect('#75493b',x+13,y,69,7)
    rect('#b8a398',x+10,24,2,18)
  }
  rect('#704138',0,42,256,7)
  rect('#45322b',0,236,256,6)
  save(15,17)
  rect(219)
  for(let i=0;i<790;i++){
    const x=rng()*256,y=rng()*256
    line(194+rng()*41,.81,x,y,x+.34,y+rng()*142)
  }
  save(16,17)
  rect(231)
  for(let j=0;j<5300;j++){
    const x=256*rng(),y=256*rng(),r=.4+1.45*rng()
    rect(159+96*rng(),x,y,r,r*.82)
  }
  save(17,44)
  // This is the brick relief of the modern cladding panels. A wider
  // joint runs at the panel boundary, independently of the brick bond.
  rect(171)
  for(let i=0;i<20;i++)for(let j=-1;j<6;j++){
    const x=256*(j+.5*(i%2))/6,y=12.8*i
    const tone=226+44*(rng()-.5)
    rect(tone-41,x,y,42.1,12.4)
    rect(tone+14,x+.7,y+1.03,41.43,11.37)
    rect(tone,x+1.11,y+1.21,40.74,10.41)
  }
  line(117,1.36,0,0,0,256)
  line(255,.71,1,0,1,256)
  line(156,.86,0,0,256,0)
  save(18,48)
  rect(158)
  for(let i=0;i<32;i++){
    rect(232,8*i,0,4,256)
    rect(179,8*i+4,0,1,256)
  }
  save(19,14)
  exhibitionPrints(g,save)
  viewingPrints(g,save)
  // In the long-lens view the stone register reads as tight vertical
  // bands. Individual characters cannot be identified at that distance.
  rect('#b4b0a6')
  rect('#7c796e',22,21,212,214)
  rect('#b7b5ab',23,23,210,210)
  for(let col=0;col<17;col++){
    for(let row=0;row<10+(col%3)-1;row++){
      const x=29+11.77*col,y=31+17*row
      for(let i=0;i<5;i++)rect(56+56*rng(),x+rng()*4,y+rng()*13,1+3*rng(),2+4*rng())
    }
  }
  save(26,36)
  for(const [i,id] of labels.entries()){
    const plaque=id==='gate',text=signs[id]
    rect(plaque?'#d7a94d':'#594733')
    g.strokeStyle=plaque?'#edc769':'#c9ab75'
    g.lineWidth=5
    g.strokeRect(7,7,242,242)
    g.fillStyle=plaque?'#865723':'#ffefca'
    g.textAlign='center'
    g.textBaseline='middle'
    g.font='bold 72px KaiTi, "Noto Serif CJK SC", serif'
    if(plaque){
      for(let j=0;j<3;j++){
        g.save()
        g.translate(128,60+68*j)
        g.scale(.96,.84)
        g.fillStyle='#ffe18a'
        g.fillText(text[j],1,2)
        g.fillStyle='#865723'
        g.fillText(text[j],0,0)
        g.restore()
      }
    }else{
      g.save()
      g.translate(128,123)
      g.scale(1,2.12)
      g.fillText(text,0,0,222)
      g.restore()
    }
    save(lettering+i,9)
  }
  const map=new T.DataArrayTexture(bytes,size,size,n)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.generateMipmaps=true
  map.anisotropy=4
  map.needsUpdate=true
  return map
}

const cache=new WeakMap()
let texture
export function material(u,gate,museum,study){
  if(cache.has(u))return cache.get(u)
  const mat=new T.MeshLambertMaterial({flatShading:true,side:T.DoubleSide})
  const illumination={...gateLight(gate),...collectionLight(museum)}
  mat.customProgramCacheKey=()=> 'xian_daming'
  mat.onBeforeCompile=s=>{
    texture??=atlas()
    const {sgNight,sgLightDir,sgWet,sgTime}=u
    Object.assign(s.uniforms,illumination,{sgNight,sgLightDir,sgWet,sgTime,parkPrint:{value:texture},
      studyOrigin:{value:new T.Vector3(study.x,study.y,study.z)},
      gateRotation:{value:new T.Vector2(Math.cos(gate.angle),Math.sin(gate.angle))}})
    const vary='varying vec4 dmTint,dmFinish; varying vec2 dmUV; varying vec3 dmWorld;\n'
    s.vertexShader=vary+'uniform float sgTime; attribute vec4 pigment,inlay;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      if(inlay.w==31.){
        float phase=position.x*.23+sgTime*3.6-uv.x*5.8;
        transformed.z+=uv.x*(.154*sin(phase)+.051*sin(sgTime));
        transformed.y+=uv.x*.061*sin(phase+1.4);
      }
      dmWorld=(modelMatrix*vec4(transformed,1.)).xyz;
      dmUV=vec2(uv.x,1.-uv.y);
      dmTint=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
      dmFinish=inlay*vec4(1.,.05,1./255.,1.);
    `)
    s.fragmentShader=vary+`
      uniform highp sampler2DArray parkPrint;
      uniform float sgNight,sgWet;
      uniform vec3 sgLightDir;
      uniform sampler2D gateLight,collectionLux;
      uniform vec3 collectionOrigin,studyOrigin;
      uniform vec4 gateBounds;
      uniform vec2 gateLevels,gateRotation;
    `+s.fragmentShader.replace('#include <color_fragment>',`
      // During departure the kite uses the same coverage as its flyer.
      if(dmFinish.w>31.5){
        float coverage=(dmFinish.w-32.)/223.;
        if(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>coverage)discard;
      }
      float id=floor(dmFinish.x+.5),power=dmFinish.y,gloss=dmFinish.z;
      vec2 uvp=dmUV;
      bool paving=(id==4.||id==5.||id==7.||id==12.);
      vec3 face=abs(cross(dFdx(dmWorld),dFdy(dmWorld)));
      vec2 p=face.y>max(face.x,face.z)?dmWorld.xz:face.x>face.z?dmWorld.zy:dmWorld.xy;
      if(id==1.)uvp=p*vec2(.217,.37);
      if(id==2.)uvp=p*(dmFinish.w==29.?vec2(.59,.97):vec2(.435,.596));
      if(id==3.)uvp=p*.68;
      if(id==4.)uvp=p*.37;
      if(id==5.)uvp=p*.117;
      if(id==7.)uvp=p*.52;
      if(id==12.)uvp=p*.51;
      if(id==16.)uvp=p*.56;
      if(id==17.)uvp=p*1.08;
      if(id==18.)uvp=p*vec2(.25,.32);
      vec4 print=texture(parkPrint,vec3(uvp,id));
      if(print.a<.35)discard;
      vec3 tint=dmTint.rgb*print.rgb;
      float relief=dot(print.rgb,vec3(.29,.52,.19));
      float bump=.002;
      // The satin bronze reveal has much finer grain than the adjoining
      // weathering steel information leaf, which retains its long streaks.
      if(abs(dmFinish.w-28.)<.5){
        tint=dmTint.rgb*(.795+.04*relief);
        bump=.00009;
      }
      if(id<=7.||id==12.||id==17.||id==18.){
        float dust=texture(parkPrint,vec3(p*.087,3.)).g;
        float grit=texture(parkPrint,vec3(p*.89,0.)).r;
        float tone=texture(parkPrint,vec3(p*.019,3.)).g;
        tint*=.57+.21*dust+.21*tone+.22*grit;
        if(id==1.){
          float silt=texture(parkPrint,vec3(p*vec2(.122,.93),1.)).g;
          float streak=texture(parkPrint,vec3(p*vec2(.17,.12),16.)).g;
          tint*=.72+.32*silt+.19*streak;
          relief+=silt*.21+streak*.19;
        }
        if(id==3.){
          vec2 strata=vec2(dot(dmWorld.xz,vec2(.093,.127)),dmWorld.y*.6);
          float band=texture(parkPrint,vec3(strata+vec2(0.,.069*dust),1.)).r;
          float seep=texture(parkPrint,vec3(strata*vec2(2.,.29),3.)).g;
          tint*=.13+.4*dust+.24*grit+.29*band+.29*seep;
          relief+=band*.36+seep*.27;
        }
        if(id==17.)gloss+=sgWet*.55;
        if(id==18.||id==5.){
          float grain=texture(parkPrint,vec3(p*vec2(.21,.56),3.)).g;
          float stain=texture(parkPrint,vec3(p*vec2(.16,.1),16.)).g;
          tint*=.34+.49*grain+.41*stain;
          relief+=grain*.24+stain*.13;
        }
        if(id==2.)tint*=.67+.32*dust+.18*tone;
        // Small uneven bricks, roughly 24 x 7 cm, on the old lane.
        if(dmFinish.w==29.){
          vec2 q=uvp*vec2(7.,15.)+vec2(.17,.24)*(grit-.5);
          q.x+=mod(floor(q.y),2.)*.5;
          vec2 rim=abs(fract(q+.5)-.5);
          float edge=smoothstep(.009,.094,min(rim.x*2.73,rim.y));
          tint*=mix(.46,1.,edge);
          relief+=edge*.16;
        }
        relief+=dust*.19+grit*.21;
        bump=id==3.?.018:id==6.?.032:id==1.?.023:paving?.008:.014;
        if(paving)gloss+=sgWet*.58*smoothstep(.47,.81,tone);
      }
      vec3 lamp=vec3(1.05,.72,.48);
      vec2 local=(dmWorld.xz-gateBounds.xy)*gateBounds.zw;
      // Approximate the visible sky from each point beneath the balcony
      // or the curved eave. The direct sun and local lights stay separate.
      float skylight=1.,display=0.;
      if(max(abs(local.x),abs(local.y))<.5){
        float h=(dmWorld.y-gateLevels.x)*gateLevels.y;
        if(id==1.||id==18.)tint*=.76+.24*smoothstep(.0,.29,h);
        float height=dmWorld.y-gateLevels.x;
        vec2 r=gateRotation;
        vec2 span=abs(mat2(r.x,-r.y,r.y,r.x)*(dmWorld.xz-gateBounds.xy));
        if(height>8.&&height<25.){
          float lip=${eave.lip.toFixed(3)}-.50;
          vec2 extent=vec2(${eave.x.toFixed(3)},${eave.z.toFixed(3)});
          float camber=pow(clamp(max(span.x/extent.x,span.y/extent.y),0.,1.),4.);
          bool low=height<14.07;
          vec2 inside=(low?vec2(${hall.deckX},${hall.deckZ}):extent)-span;
          float recess=max(0.,min(inside.x,inside.y));
          float gap=(low?14.07:lip+1.42*camber)-height;
          float cover=recess/max(.1,length(vec2(gap,recess)));
          skylight=1.-.435*cover*smoothstep(-.19,.21,gap);
        }
        // Exhibition lighting also illuminates the enclosed dig by day.
        bool dig=span.x<36.6&&span.y<16.72&&height<10.86;
        bool gallery=span.x>36.6&&span.x<104.25&&span.y<4.76&&height<7.87;
        if(sgNight>.001||dig||gallery){
          vec4 profile=texture2D(gateLight,local+.5);
          vec4 blend=max(vec4(0.),1.-abs(vec4(0.,1.,2.,3.)-max(0.,h)));
          float lux=dot(profile,blend);
          power+=.83*lux;
          if(dig||gallery)display=.086+.67*lux;
        }
      }
      if(id==8.||id==9.||id==10.){
        float jamb=smoothstep(.0,.19,min(dmUV.x,1.-dmUV.x));
        float head=smoothstep(.0,.26,dmUV.y);
        skylight*=mix(.72,1.,jamb*head);
      }
      vec3 room=dmWorld-collectionOrigin;
      float covered=0.,localGloss=gloss;
      vec3 keyDirection=vec3(0.,1.,0.);
      if(room.x> -6.9&&room.x<13.3&&room.z> -36.9&&room.z<11.1&&room.y<4.62){
        covered=(1.-smoothstep(3.98,4.62,room.y))*(1.-smoothstep(-4.,10.,room.z));
        vec2 p=(room.xz+vec2(8.,38.))/vec2(24.,56.);
        vec4 falloff=max(vec4(0.),1.-abs(vec4(0.,1.,2.,3.)-clamp(room.y,0.,3.)));
        // Small objects need a much finer relief than the surroundings.
        if(room.z< -5.)bump*=id==2.?.49:.104;
        p.y*=.5;
        float lux=dot(texture2D(collectionLux,p),falloff);
        vec4 field=texture2D(collectionLux,p+vec2(0.,.5));
        vec2 tilt=mix(field.rg,field.ba,clamp(room.y-1.,0.,1.))*2.-1.;
        keyDirection=vec3(tilt.x,sqrt(max(.01,1.-dot(tilt,tilt))),tilt.y);
        skylight*=1.-covered*.938;
        gloss*=1.-covered;
        lamp=mix(lamp,vec3(1.02,.865,.711),covered);
        display=mix(display,.135+lux*1.22,covered);
        power=mix(power,.15+1.33*lux+.5*power,covered);
      }
      vec3 galleryPoint=dmWorld-studyOrigin;
      if(abs(galleryPoint.x)<15.26&&abs(galleryPoint.z)<10.37&&galleryPoint.y<3.79){
        covered=1.-smoothstep(9.15,10.37,-galleryPoint.z);
        vec2 spacing=vec2(6.22,2.17);
        vec2 bay=mod(galleryPoint.xz+vec2(0.,2.53)+.5*spacing,spacing)-.5*spacing;
        float track=exp(-dot(bay,bay)*.32);
        vec2 axis=sin(bay*6.283/spacing)*spacing*.19;
        keyDirection=normalize(vec3(-axis.x,max(.11,3.55-galleryPoint.y),-axis.y));
        float edge=max(smoothstep(12.6,14.25,abs(galleryPoint.x)),smoothstep(3.,4.1,galleryPoint.z));
        float lux=.21+.34*track+.26*edge;
        skylight*=1.-covered*.904;
        gloss*=1.-covered;
        lamp=mix(lamp,vec3(1.02,.91,.82),covered);
        display=mix(display,lux,covered);
        power=mix(power,lux+.45*power,covered);
      }
      diffuseColor.rgb=tint*dmTint.a*(1.-.185*sgWet*(1.-covered));
      totalEmissiveRadiance=lamp*tint*dmTint.a*mix(.084*power+display,power,sgNight);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      // Foliage catches light on both faces. Approximate a rounded
      // canopy so the individual grass cards do not read as dark stripes.
      if(id==13.){
        normal=normalize(mix(normal,mat3(viewMatrix)*vec3(0.,1.,0.),.78));
        bump=.00018;
      }
      vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
      vec3 bu=cross(b,normal),bv=cross(normal,a);
      float denom=max(abs(dot(a,bu)),.0000001);
      normal=normalize(normal-bump*(bu*dFdx(relief)+bv*dFdy(relief))/denom);
    `).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      // A piece of gilding and its shadowed return receive the same
      // irradiance sample. Resolve that difference at the surface.
      if(covered>0.){
        vec3 direction=mat3(viewMatrix)*keyDirection;
        float diffuse=.59+.81*max(0.,dot(normal,direction));
        vec3 halfRay=normalize(direction+normalize(vViewPosition));
        float glint=pow(max(0.,dot(normal,halfRay)),18.+51.*localGloss);
        totalEmissiveRadiance*=mix(1.,diffuse,covered);
        totalEmissiveRadiance+=covered*display*lamp*glint*localGloss*.57;
      }
      reflectedLight.directDiffuse*=1.-covered;
      reflectedLight.indirectDiffuse*=skylight;
    `).replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition),sun=mat3(viewMatrix)*sgLightDir;
      float spec=pow(max(0.,dot(normal,normalize(sun+eye))),19.+gloss*81.);
      float rim=pow(max(0.,1.-dot(normal,eye)),4.);
      outgoingLight+=gloss*(1.-sgNight)*(.44*spec*vec3(1.,.86,.65)+rim*vec3(.14,.18,.23));
      #include <opaque_fragment>
    `)
  }
  cache.set(u,mat)
  return mat
}

let maskedDepth
export function cutoutDepth(){
  if(maskedDepth)return maskedDepth
  // A cutout shares its batch with the sunlit pavement and the walls.
  // Preserve the architectural slope bias even on the masked passes.
  const mat=architecturalDepth.clone()
  mat.customProgramCacheKey=()=> 'xian_daming_cutouts'
  mat.onBeforeCompile=s=>{
    texture??=atlas()
    s.uniforms.parkPrint={value:texture}
    const varying='varying vec3 dmMask;\n'
    s.vertexShader=varying+'attribute vec4 inlay;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      dmMask=vec3(uv.x,1.-uv.y,inlay.x);
    `)
    s.fragmentShader=varying+'uniform highp sampler2DArray parkPrint;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
      #include <alphatest_fragment>
      if(((dmMask.z>12.5&&dmMask.z<14.5)||abs(dmMask.z-23.)<.5)&&texture(parkPrint,dmMask).a<.35)discard;
    `)
  }
  return maskedDepth=mat
}
