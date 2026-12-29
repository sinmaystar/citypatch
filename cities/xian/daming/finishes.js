import * as T from 'three'
import {gateLight} from './lighting.js'
import {paint} from '../heritage/finishes.js'
import {random} from '../../../src/engine/sampling.js'
import signs from './signs.json' with {type:'json'}

const lettering=17,labels=Object.keys(signs)
export const M={
  adobe:paint(0xb49370,.36,1,.017),ochre:paint(0xac8866,.46,1,.17),
  sandstone:paint(0xcfb38f,.66,0,.24),sand:paint(0xd0b693,.18,5,.08),
  soil:paint(0x9b7c57,.12,3),clay:paint(0x846545,.15,3),
  brick:paint(0x96918a,.17,2,.12),brickwork:paint(0x777671,.17,2,.08),
  stone:paint(0xb1a99d,.14,4,.11),cap:paint(0xdad2be,.29,0,.19),ash:paint(0x726c60,.13,0,.11),
  iron:paint(0x504943,.11,0,.43),bronze:paint(0x826142,.63,0,.51),
  gold:paint(0xbc8a48,1.24,0,.78),rim:paint(0xffc976,3.4,0,.45),
  hip:paint(0xae8862,.43,6,.26),slate:paint(0x79716b,.17,6,.15),
  pillar:paint(0xb7926c,.64,0,.24),dou:paint(0x916342,.82,0,.23),
  door:paint(0xb29170,.32,8,.14),screen:paint(0xb1906d,.46,9,.12),
  grille:paint(0xa68c70,.49,10,.13),wood:paint(0x896448,.24,0,.18),
  plank:paint(0x9f805e,.23,7,.13),corten:paint(0x835e48,.26,16,.24),
  rust:paint(0x994634,.29,0,.36),steel:paint(0x575354,.31,0,.43),
  plaster:paint(0xe0d6c4,.27,0,.11),lacquer:paint(0x953b2c,.74,0,.24),
  shadow:paint(0x362c25,.08),glass:paint(0x445059,.16,10,.67),
  warm:paint(0xffe1ab,4.4,0),museum:paint(0x706556,.32,4,.31),
  tile:paint(0x8d8471,.56,11,.07),grass:paint(0x79844b,.08,12),
  rush:paint(0x7b864e,.04),straw:paint(0xb3a368,.05),
  reed:paint(0x9b995a,.12,13),chalk:paint(0xe2d7bc,.62),
  asphalt:paint(0x706c66,.16,0,.09),gilded:paint(0xb39254,.34,0,.56),
  darkClay:paint(0x75593e,.39,1,.13),
  framing:paint(0xe5ded0,.31,15,.11),frame:paint(0x613b31,.36,0,.17),
  shingle:paint(0xb2aba0,.24,6,.11),truss:paint(0x93989a,.19,0,.33),
  paper:paint(0xe6dac4,.22,0,.07),brass:paint(0xc7ad80,.43,0,.38),
  loess:paint(0xa78b61,.13,3),
  inset:paint(0xaf8949,.33,14,.48),
  highlight:paint(0xd8b992,.43,4,.18)
}

const inks=labels.map((id,i)=>paint(0xffffff,id==='gate'?1.8:.93,lettering+i,.18))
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
  rect(226)
  for(let i=0;i<16;i++){
    const y=16*i
    rect(229+rng()*10,0,y,256,15.2)
    for(let j=0;j<3;j++){
      const x=rng()*256
      line(214+rng()*14,.6,x,y+j*3+3,x+rng()*105,y+j*3+3.26)
    }
  }
  line(147,.74,0,0,0,256)
  line(177,.86,0,0,256,0)
  save(1,19)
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
  blocks(5,2,2,239,.93,41,0)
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
  rect(239)
  for(let i=0;i<12;i++)rect(i===6?151:219,i*256/12,0,.81,256)
  save(8,13)
  rect(220)
  for(let j=0;j<9;j++)for(let i=0;i<9;i++){
    const x=i*32,y=j*32
    for(const a of [1,-1]){
      line(157,4,x,y,x+16*a,y+16)
      line(236,2.3,x-1,y,x+16*a-1,y+16)
      line(157,4,x,y+32,x+16*a,y+16)
      line(236,2.3,x-1,y+32,x+16*a-1,y+16)
    }
    rect(252,x-4,y-4,8,8)
  }
  save(9)
  rect(185)
  for(let i=0;i<20;i++)rect(229,2+i*12.8,0,8.5,256)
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
  save(13)
  g.clearRect(0,0,256,256)
  for(let i=0;i<16;i++){
    const x=16*i+8
    rect(204,x-1.7,0,3.4,256)
    rect(245,x-1.7,0,1,256)
    rect(210,x-5,35,10,46)
    rect(141,x-3.5,39,7,38)
    rect(235,x-2,48,4,19)
  }
  rect(225,0,86,256,7)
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
  for(const [i,id] of labels.entries()){
    const plaque=id==='gate',text=signs[id]
    rect(plaque?'#b98a43':'#594733')
    g.strokeStyle=plaque?'#f1cb73':'#c9ab75'
    g.lineWidth=5
    g.strokeRect(7,7,242,242)
    g.fillStyle=plaque?'#ffdf87':'#ffefca'
    g.textAlign='center'
    g.textBaseline='middle'
    g.font='bold 72px KaiTi, "Noto Serif CJK SC", serif'
    if(plaque){
      for(let j=0;j<3;j++){
        g.save()
        g.translate(128,56+72*j)
        g.scale(1.88,.94)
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
export function material(u,gate){
  if(cache.has(u))return cache.get(u)
  const mat=new T.MeshLambertMaterial({flatShading:true,side:T.DoubleSide})
  const illumination=gateLight(gate)
  mat.customProgramCacheKey=()=> 'xian_daming'
  mat.onBeforeCompile=s=>{
    texture??=atlas()
    const {sgNight,sgLightDir,sgWet}=u
    Object.assign(s.uniforms,illumination,{sgNight,sgLightDir,sgWet,parkPrint:{value:texture}})
    const vary='varying vec4 dmTint,dmFinish; varying vec2 dmUV; varying vec3 dmWorld;\n'
    s.vertexShader=vary+'attribute vec4 pigment,inlay;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      dmWorld=position;
      dmUV=vec2(uv.x,1.-uv.y);
      dmTint=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
      dmFinish=inlay*vec4(1.,.05,1./255.,1.);
    `)
    s.fragmentShader=vary+`
      uniform highp sampler2DArray parkPrint;
      uniform float sgNight,sgWet;
      uniform vec3 sgLightDir;
      uniform sampler2D gateLight;
      uniform vec4 gateBounds;
      uniform vec2 gateLevels;
    `+s.fragmentShader.replace('#include <color_fragment>',`
      float id=floor(dmFinish.x+.5),power=dmFinish.y,gloss=dmFinish.z;
      vec2 uvp=dmUV;
      bool paving=(id==4.||id==5.||id==7.||id==12.);
      vec3 face=abs(cross(dFdx(dmWorld),dFdy(dmWorld)));
      vec2 p=face.y>max(face.x,face.z)?dmWorld.xz:face.x>face.z?dmWorld.zy:dmWorld.xy;
      if(id==1.)uvp=p*vec2(.178,.312);
      if(id==2.)uvp=p*vec2(.435,.596);
      if(id==3.)uvp=p*.68;
      if(id==4.)uvp=p*.37;
      if(id==5.)uvp=p*.15;
      if(id==7.)uvp=p*.52;
      if(id==12.)uvp=p*.51;
      if(id==16.)uvp=p*.56;
      vec4 print=texture(parkPrint,vec3(uvp,id));
      if(print.a<.35)discard;
      vec3 tint=dmTint.rgb*print.rgb;
      float relief=dot(print.rgb,vec3(.29,.52,.19));
      float bump=.002;
      if(id<=7.||id==12.){
        float dust=texture(parkPrint,vec3(p*.087,3.)).g;
        float grit=texture(parkPrint,vec3(p*.89,0.)).r;
        float tone=texture(parkPrint,vec3(p*.019,3.)).g;
        tint*=.57+.21*dust+.21*tone+.22*grit;
        if(id==3.){
          vec2 strata=vec2(dot(dmWorld.xz,vec2(.093,.127)),dmWorld.y*.6);
          float band=texture(parkPrint,vec3(strata+vec2(0.,.069*dust),1.)).r;
          float seep=texture(parkPrint,vec3(strata*vec2(2.,.29),3.)).g;
          tint*=.13+.4*dust+.24*grit+.29*band+.29*seep;
          relief+=band*.36+seep*.27;
        }
        if(id==2.)tint*=.67+.32*dust+.18*tone;
        relief+=dust*.19+grit*.21;
        bump=id==3.?.018:id==6.?.032:paving?.008:.014;
        if(paving)gloss+=sgWet*.58*smoothstep(.47,.81,tone);
      }
      vec3 lamp=vec3(1.05,.72,.48);
      vec2 local=(dmWorld.xz-gateBounds.xy)*gateBounds.zw;
      if(max(abs(local.x),abs(local.y))<.5){
        float h=(dmWorld.y-gateLevels.x)*gateLevels.y;
        if(id==1.)tint*=.71+.29*smoothstep(.0,.35,h);
        if(sgNight>.001){
          vec4 profile=texture2D(gateLight,local+.5);
          vec4 blend=max(vec4(0.),1.-abs(vec4(0.,1.,2.,3.)-max(0.,h)));
          power+=.83*dot(profile,blend);
        }
      }
      diffuseColor.rgb=tint*dmTint.a*(1.-.185*sgWet);
      totalEmissiveRadiance=power*lamp*tint*dmTint.a*mix(.084,1.,sgNight);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);
      vec3 bu=cross(b,normal),bv=cross(normal,a);
      float denom=max(abs(dot(a,bu)),.0000001);
      normal=normalize(normal-bump*(bu*dFdx(relief)+bv*dFdy(relief))/denom);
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
  const mat=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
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
      if(dmMask.z>12.5&&dmMask.z<14.5&&texture(parkPrint,dmMask).a<.35)discard;
    `)
  }
  return maskedDepth=mat
}
