import * as T from 'three'
import couplets from './couplets.json' with {type:'json'}
import halls from './halls.json' with {type:'json'}
import inscriptions from './inscriptions.json' with {type:'json'}
import {towerLight} from './floodlights.js'
import {towerDaylight} from './tower-daylight.js'
import {brickwork} from './brick.js'
import {pagodaBrick} from './pagoda-brick.js'
import {memorialPrints,stonePrints} from './engravings.js'
import {paintedBays} from './painting.js'
import {letterPrint} from './blessing.js'
import {bellTrim} from './bell-trim.js'
import {eavePrints} from './tiles.js'
import {castLegend,chasing} from './casting.js'
import {reliefs} from './reliefs.js'
import {templePrints} from './temple-painting.js'
import {marketPrints} from '../cien/markets.js'

const {PI,cos,sin}=Math
const size=256
export function paint(rgb,light=0,layer=0,gloss=0,lamp=0){
 return {rgb,light:Math.round(light*20),layer,gloss:Math.round(gloss*255),lamp}
}
export const lightKind={statue:6,silk:7,roof:8,ridge:9,screen:10,copper:11,plaster:12,banner:13,strip:14,carving:15,bronze:16,lacquer:17,scroll:18,gilding:19,lightBox:20,pipe:21,frieze:22,flagstone:23,stoneRail:24,eastStele:25,westStele:26,dayan:27,capping:28,granite:29,leaf:30,conductor:31}
const messages=[...Object.values(inscriptions),...halls.map(h=>h[3]).filter(Boolean)]
const templeGate=halls.find(h=>h[5]==='shanmen'&&h[3])[3]
const blackBoards=new Set([templeGate,inscriptions.mahavira,inscriptions.birth,
 ...halls.filter(h=>h[5]==='tusita'||h[5]==='mahavira').map(h=>h[3])])
const cedarLayer=16+messages.length
const beamLayer=cedarLayer+1+couplets.length
const storyLayer=beamLayer+4
const castingLayer=storyLayer+16
const eaveLayer=castingLayer+1
const letterLayer=eaveLayer+2
const stoneLayer=letterLayer+2
const marketLayer=stoneLayer+3
const memorialLayer=marketLayer+10
const canopyLayer=memorialLayer+4
const censerLayer=canopyLayer+2
const archLayer=censerLayer+1
const brocadeLayer=archLayer+1
const layerCount=brocadeLayer+1
export const inscription=paint(0x665b42,.314,censerLayer,.613,lightKind.bronze)
export const brocade=paint(0xfff4e5,1.04,canopyLayer,.095)
export const spring=paint(0xfff2dd,1.26,canopyLayer+1,.126)
export const memorial=(east,half)=>paint(0xfff8dd,1.86,memorialLayer+(east?0:2)+half,.068)
export const marketStone=n=>paint(0xdfd6c9,.72,marketLayer+(n>>1),.158,lightKind.carving)
export const lintelStone=paint(0xbfb09d,.82,stoneLayer,.123)
export const steleStone=[lightKind.eastStele,lightKind.westStele].map(side=>
 [1,2].map(half=>paint(0x807567,.58,stoneLayer+half,.128,side)))
export const festivalLetters=paint(0xfff9ed,1.86,letterLayer,.114,lightKind.lightBox)
export const festivalTower=paint(0xffeedc,1.71,letterLayer+1,.174,lightKind.lightBox)
export const bellMetal=paint(0x836749,.521,castingLayer,.657,lightKind.bronze)
export function carving(g,id,a,b,y,h,z){
 const story=g.frame.i*16+id
 const u=(story&1)*.5,v=(story&2)*.25
 const p=paint(0xffeecb,1.32,storyLayer+(story>>2),.43,lightKind.carving)
 g.wall(a,y,b,y+h,z,p,[u+.004,-v-.496,u+.496,-v-.004])
 for(const x of [a,b])g.box(x,y,z,.024,h+.022,.026,M.walnut)
 for(const lift of [y,y+h])g.box((a+b)*.5,lift,z,b-a+.026,.036,.033,M.lacquer)
}
export function scroll(g,i,x,y,z){
 const chars=couplets[i]
 const gold=i===1||i===2
 const cell=4
 const ink=paint(0xffffff,gold?1.46:1.71,cedarLayer+i+1,.24,lightKind.scroll)
 const h=2.41/chars.length,w=gold?.128:.118
 g.box(x,y,z,.279,2.72,.067,gold?M.bronze:M.ink)
 for(let j=0;j<chars.length;j++){
  const u=j%cell/cell,v=1-Math.floor(j/cell)/cell
  const b=y+2.57-j*h
  g.wall(x-w,b-h,x+w,b,z+.037,ink,[u+.01,v-.24,u+.24,v-.01])
 }
}
export function tablet(text){
 const index=messages.indexOf(inscriptions[text]||text)
 return paint(0xffffff,1.7,16+index,.14)
}

export const M={
 azure:paint(0xfffbea,2.93,beamLayer,.176),frieze:paint(0xfbe9bf,2.1,beamLayer+1,.053,lightKind.frieze),
 lintel:paint(0xfff8e9,2.46,beamLayer,.26,lightKind.gilding),
 apron:paint(0xffefcc,2.02,beamLayer+3,.23,lightKind.gilding),
 shutter:paint(0xffefce,1.29,beamLayer+2,.106),
 brick:paint(0xbab7af,.73,1,.09,1),rampart:paint(0xbab7af,2.03,1,.09,1),dark:paint(0x54493f,.1,1),
 loess:paint(0xc4a68d,1.5,2,.03,2),ash:paint(0xc3b6a2,.64,2,.035,2),
 coping:paint(0xa59686,.6,1,.06),stone:paint(0xc7bba7,.82,3,.11),
 marble:paint(0xe6dbc2,1.23,3,.12),walk:paint(0xa59785,.39,11,.12),
 emerald:paint(0x356456,1.28,4,.55,lightKind.roof),slate:paint(0x726e68,.13,4,.21),
 beam:paint(0xffffff,3.25,5,.19),brocade:paint(0xd9caa8,2.37,6,.12),
 screen:paint(0xffe9cf,1.46,7,.09),fret:paint(0xded2a6,1.7,8,.2),
 eave:paint(0xffedc9,2.13,eaveLayer,.139,lightKind.gilding),
 terminal:paint(0xe1e7ca,.743,eaveLayer+1,.435,lightKind.roof),
 drip:paint(0xffffff,2.22,9,.16),teeth:paint(0xc8b098,.87,10),
 meander:paint(0xe4d6bd,.87,archLayer,.083),vine:paint(0xffecd0,2.17,brocadeLayer,.17),
 border:paint(0xc9bca7,.87,12),scroll:paint(0xecc479,2.74,12,.17),
 gable:paint(0xffffff,1.65,13),drum:paint(0xffe495,2.07,14),lattice:paint(0xe1d2bf,.9,15),
 lacquer:paint(0xa73120,1.28,0,.46,lightKind.lacquer),red:paint(0x882419,1.22,0,.13),
 walnut:paint(0x582d1a,2.3,3,.11),soffit:paint(0x5c442d,2.21,3),
 lime:paint(0xe2cbab,1.46,3),teal:paint(0x49756a,1.93,0,.13),
 jade:paint(0x436e54,1.1,0,.46),metal:paint(0x6f5738,.61,3,.7),
 gilt:paint(0xf0be59,2.25,0,.95),bronze:paint(0xb58942,2,3,.6),
 ink:paint(0x241915,.28),lamp:paint(0xffd789,5.8,0,.05),
 flame:paint(0xe51f15,3.85,0,.32,lightKind.silk),amber:paint(0xffc464,4.65),
 void:paint(0x1c1411,.15),glass:paint(0x354143,.46,0,.36),
 cedar:paint(0x77964c,.23,cedarLayer),cypress:paint(0x5e7c4d,.23,cedarLayer)
}

// Small repeatable prints. Separate array layers preserve the right mip
// and avoid bleeding between a narrow name board and a neighbouring roof.
function prints(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const g=canvas.getContext('2d',{willReadFrequently:true})
 const bytes=new Uint8Array(size*size*4*layerCount)
 let seed=273
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)>>>8)/16777216
 const gray=v=>'rgb('+v+','+v+','+v+')'
 function rect(color,x=0,y=0,w=256,h=256){
  g.fillStyle=color
  g.fillRect(x,y,w,h)
 }
 function line(color,width,...xy){
  g.beginPath()
  for(let i=0;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1])
  g.strokeStyle=color
  g.lineWidth=width
  g.stroke()
 }
 function disc(color,x,y,r){
  g.fillStyle=color
  g.beginPath()
  g.arc(x,y,r,0,2*PI)
  g.fill()
 }
 const store=(i,grain=0)=>{
  const pixels=g.getImageData(0,0,256,256).data
  if(grain)for(let j=0;j<pixels.length;j+=4){
   const v=(random()-.64)*grain
   pixels[j]+=v;pixels[j+1]+=v;pixels[j+2]+=v
  }
  bytes.set(pixels,i*256*256*4)
  g.clearRect(0,0,256,256)
 }
 rect('#fff')
 store(0)
 for(let m=1;m<3;m++){
  rect(m===1?'#918f8c':'#a5998a')
  const pitch=m===1?8:10
  const w=256/pitch
  for(let row=0;row<32;row++){
   for(let j=0;j<pitch;j++){
    const x=(j-(row%2)*.5)*w,y=row*8
    const v=205+random()*38
    const base=m===1?gray(v):'rgb('+v+','+(v-4)+','+(v-7)+')'
    for(const u of (x<0?[x,x+256]:[x])){
     rect(m===1?'#49433e':'#897568',u,y+.2,w-.7,7.5)
     rect(base,u+.4,y+.8,w-1.2,6.75)
     rect('#fff6',u+.5,y+1,w-1.6,.63)
     if(random()<.3)rect('#231a1640',u+random()*w*.72,y+random()*5,w*.25,1.5)
    }
   }
  }
  store(m,39)
 }
 // Periodic multi-scale noise for firing marks and mineral streaks.
 const noise=new Float32Array(65536)
 for(const step of [64,32,16,8,4,2,1]){
  const cells=256/step,src=Float32Array.from({length:cells*cells},random)
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   const i=Math.floor(x/step),j=Math.floor(y/step),u=x/step-i,v=y/step-j
   const a=j*cells,b=((j+1)%cells)*cells,k=(i+1)%cells
   noise[y*256+x]+=((src[a+i]*(1-u)+src[a+k]*u)*(1-v)+(src[b+i]*(1-u)+src[b+k]*u)*v-.5)*(.28+step/135)
  }
 }
 const pixels=g.createImageData(256,256)
 for(let i=0;i<65536;i++){
  const j=i*4
  pixels.data[j]=pixels.data[j+1]=pixels.data[j+2]=206+111*noise[i]
  pixels.data[j+3]=255
 }
 g.putImageData(pixels,0,0)
 store(3)
 for(let i=0;i<8;i++){
  const x=i*32,grad=g.createLinearGradient(x,0,x+32,0)
  for(const [at,v] of [[0,196],[.18,172],[.25,99],[.30,153],[.39,254],[.62,223],[.74,96],[.85,171],[1,196]])grad.addColorStop(at,gray(v))
  rect(grad,x,0,32,256)
  for(let j=0;j<8;j++){
   const y=j*32
   rect('#261b1255',x,y,32,2.1)
   rect('#fff8',x,y-1,32,1.2)
   rect('#fefaeb1c',x+9,y+2,11,30*random())
   rect('#fff8',x+9,y+10,13,1.3)
   rect('#221e1755',x+9,y+11.5,13,2.5)
  }
 }
 store(4,18)
 const cream='#eac881',gold='#cb9644',navy='#1c3557',green='#214e43'
 function rosette(x,y,r){
  disc(cream,x,y,r)
  disc(navy,x,y,r*.89)
  for(let i=0;i<8;i++)disc(gold,x+r*.56*cos(i*PI/4),y+r*.56*sin(i*PI/4),r*.2)
  disc(cream,x,y,r*.29)
  disc('#a63623',x,y,r*.13)
 }
 for(const layer of [5,6]){
  rect(layer===5?navy:'#685236')
  for(const y of [6,28,218,244])rect(gold,0,y,256,5)
  rect(layer===5?green:'#886137',0,46,256,165)
  line(cream,4,0,59,66,59,88,88,168,88,190,59,256,59)
  line(cream,4,0,196,66,196,88,167,168,167,190,196,256,196)
  for(const dir of [-1,1]){
   g.save()
   g.translate(128,128)
   g.scale(dir,1)
   for(let i=0;i<4;i++){
    g.beginPath()
    g.moveTo(18,20-i*7)
    g.bezierCurveTo(46,44-i*8,53,-74+i*7,79,-43+i*5)
    g.bezierCurveTo(96,-27+i*5,56,-15+i*3,94,13+i*7)
    g.bezierCurveTo(116,36+i*4,119,-28+i*5,106,-7)
    g.strokeStyle=i%2?cream:gold
    g.lineWidth=2.1
    g.stroke()
   }
   g.scale(.64,1)
   rosette(183,0,25)
   rosette(95,17,18)
   g.restore()
  }
  g.save()
  g.translate(128,128)
  g.scale(.45,1)
  rosette(0,0,layer===5?66:37)
  g.restore()
  for(let j=0;j<16;j++)disc(cream,j*16+7,17,3.5)
  store(layer,40)
 }
 rect('#290f0b')
 for(let i=-8;i<17;i++){
  line('#a0452b',4,i*32,0,i*32-256,256)
  line('#8e301b',4,i*32,0,i*32+256,256)
 }
 for(let i=0;i<16;i++)for(let j=0;j<16;j++)if((i+j)%2===0)disc('#d2934d',i*16,j*16,2.4)
 store(7)
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  const x=128*i,y=128*j
  rect(green,x,y,128,11)
  rect(green,x,y,11,128)
  line(green,11,x+35,y,x+35,y+42,x+98,y+42,x+98,y+93,x+67,y+93,x+67,y+65)
  line(green,11,x+35,y+128,x+35,y+68,x+5,y+68)
  line(green,11,x+67,y+4,x+67,y+26)
  line(green,11,x+95,y+5,x+95,y+42)
 }
 store(8)
 rect('#5d2911')
 for(let i=0;i<4;i++){
  const x=64*i
  rect('#522016',x,0,64,74)
  disc('#18281a',x+32,54,31)
  disc('#6d9971',x+32,54,27)
  disc(green,x+32,54,22)
  disc('#a79956',x+32,54,10)
  line('#bc8744',6,x,92,x+32,144,x+64,92)
  rect('#27170c',x,147,64,109)
  rect('#b36e30',x+12,156,40,85)
  rect(cream,x+17,165,30,61)
  rect('#80501e',x+22,174,20,43)
 }
 store(9,22)
 rect('#625648')
 for(let i=0;i<8;i++){
  const x=i*32
  g.fillStyle='#d4c7b7'
  g.beginPath();g.moveTo(x,0);g.lineTo(x+32,0);g.lineTo(x+16,256);g.closePath();g.fill()
  line('#f6f1e1',3,x,0,x+16,256)
 }
 store(10,27)
 rect('#827968')
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){
  rect(gray(221+random()*20),64*i+1,64*j+1,62,62)
  rect('#fff9',64*i+1,64*j+1,62,1)
 }
 store(11,30)
 rect('#a69278')
 for(let i=0;i<4;i++){
  const x=i*64
  line('#635647',11,x,188,x+19,188,x+19,57,x+52,57,x+52,188,x+64,188)
  line('#f7f0da',9,x,168,x+16,168,x+16,37,x+49,37,x+49,168,x+64,168)
 }
 store(12,19)
 rect('#9d4930')
 for(const sign of [-1,1]){
  g.save()
  g.translate(128,230);g.scale(sign*.65,1)
  for(let i=0;i<4;i++){
   g.beginPath()
   const y=i*22
   g.moveTo(0,-y)
   g.bezierCurveTo(104,-140+y,53,24,147,-5)
   g.strokeStyle=cream;g.lineWidth=3;g.stroke()
  }
  g.restore()
 }
 rosette(128,108,17)
 line(cream,2,128,40,128,95)
 store(13,12)
 rect('#a52418')
 disc('#592019',128,128,127)
 disc('#ceb37f',128,128,110)
 disc('#e2cca4',128,128,102)
 for(let i=0;i<40;i++)disc(gold,128+116*cos(i*PI/20),128+116*sin(i*PI/20),4.7)
 store(14,27)
 for(let i=-4;i<8;i++){
  line('#a9957b',15,i*64,0,i*64-256,256)
  line('#c8b598',15,i*64,0,i*64+256,256)
 }
 store(15)
 for(let i=0;i<messages.length;i++){
  const text=[...messages[i]].reverse()
  rect(gold)
  const dark=blackBoards.has(messages[i])
  rect(dark?'#181c1d':'#12244d',4,6,248,244)
  g.font='bold 80px STKaiti,KaiTi,"Noto Serif CJK SC",serif'
  g.textAlign='center'
  g.textBaseline='middle'
  g.save()
  g.translate(10.5,0)
  g.scale(2.57/text.length,2.1)
  for(let j=0;j<text.length;j++){
   const a=(j+.5)*256/2.8
   g.fillStyle='#16100a'
   g.fillText(text[j],a+1,63)
   g.fillStyle='#ffcc68'
   g.fillText(text[j],a,61)
  }
  g.restore()
  store(i+16,10)
 }
 rect('#687263')
 for(let i=0;i<2680;i++){
  const x=random()*266-5,y=random()*271-5
  const t=random()*2-1,w=1+random()*2,h=3+random()*8
  line(gray(128+124*random()),w,x,y,x+t*h,y-h)
 }
 store(cedarLayer,39)
 for(const [i,text] of couplets.entries()){
  const warm=i===1||i===2
  rect(warm?'#d9ac61':'#342021')
  g.font='bold '+(warm?52:48)+'px STKaiti,KaiTi,"Noto Serif CJK SC","Noto Sans CJK SC",serif'
  g.textAlign='center'
  g.textBaseline='middle'
  for(let j=0;j<text.length;j++){
   const x=j%4*64+32,y=Math.floor(j/4)*64+31
   g.fillStyle=warm?'#f4ca84':'#140703'
   g.fillText(text[j],x+.5,y+1.65)
   g.fillStyle=warm?'#311a10':'#efc574'
   g.fillText(text[j],x,y)
  }
  store(cedarLayer+1+i,14)
 }
 paintedBays(g,store,beamLayer,random)
 reliefs(g,store,storyLayer)
 chasing(g,store,castingLayer)
 eavePrints(g,store,eaveLayer)
 letterPrint(g,store,letterLayer)
 stonePrints(g,store,stoneLayer)
 marketPrints(g,store,marketLayer)
 memorialPrints(g,store,memorialLayer)
 templePrints(g,store,canopyLayer)
 castLegend(g,store,censerLayer,templeGate)
 bellTrim(g,store,archLayer,brocadeLayer)
 const texture=new T.DataArrayTexture(bytes,256,256,layerCount)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.magFilter=T.LinearFilter
 texture.minFilter=T.LinearMipmapLinearFilter
 texture.generateMipmaps=true
 texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=4
 texture.needsUpdate=true
 return texture
}

const materials=new WeakMap()
let patterns
export function finish(uniforms){
 if(materials.has(uniforms))return materials.get(uniforms)
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:true})
 mat.customProgramCacheKey=()=> 'xian_heritage'
 mat.onBeforeCompile=shader=>{
  patterns??=prints()
  const {sgNight,sgSolar,sgLightDir,sgDirect,sgWet,sgTime}=uniforms
  Object.assign(shader.uniforms,{sgNight,sgSolar,sgLightDir,sgDirect,sgWet,sgTime,
   xaBellGrade:uniforms.xaBellGrade??{value:0},xaRaster:uniforms.xaRaster??{value:720},
   xaPrint:{value:patterns}})
  const varyings=`
   varying vec3 xaWorld;
   varying vec3 xaNormal;
   varying vec2 xaUV;
   varying vec4 xaTint;
   varying vec4 xaFinish;
  `
  shader.vertexShader=varyings+`
   uniform float sgTime,xaRaster;
   attribute vec4 pigment;
   attribute vec4 inlay;
  `+shader.vertexShader.replace('#include <shadowmap_vertex>',`
   // A curved roof shares a batch with flat walls. The latter have no
   // authored normal to normalise for shadow bias. Use the depth offset.
   #undef HAS_NORMAL
   #include <shadowmap_vertex>
  `).replace('#include <begin_vertex>',`
   #include <begin_vertex>
   if(abs(mod(inlay.w,128.)-${lightKind.banner}.)<.5){
    float phase=position.x*.69+position.z*.44+sgTime*3.65-uv.x*5.74;
    float gust=sin(sgTime*1.13+position.x*.157);
    transformed.z+=uv.x*(.143*sin(phase)+.058*gust);
    transformed.y+=uv.x*(.057*sin(phase+1.62)+.034*gust);
   }
   bool wire=abs(mod(inlay.w,128.)-${lightKind.conductor}.)<.5;
   if(wire){
    // A 16 mm lightning conductor recedes into the hip cap as its
    // diameter falls below a pixel. Keep the stanchions attached.
    float depth=max(.1,-(modelViewMatrix*vec4(position,1.)).z);
    float diameter=.008*projectionMatrix[1][1]*xaRaster/depth;
    transformed.y-=.245*(1.-smoothstep(.54,1.12,diameter));
   }
   xaWorld=transformed;
   xaNormal=normalMatrix*normal;
   xaUV=vec2(uv.x,-uv.y);
   xaTint=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
   xaFinish=inlay*vec4(1.,.05,.00392157,1.);
   if(wire)xaFinish.w-=${lightKind.conductor}.;
  `)
  shader.fragmentShader=varyings+`
   uniform highp sampler2DArray xaPrint;
   uniform float sgNight,sgWet,sgDirect;
   uniform vec3 sgLightDir,sgSolar;
   ${brickwork}
   ${pagodaBrick}
   ${towerLight}
   ${towerDaylight(lightKind,eaveLayer,archLayer,brocadeLayer)}
  `+shader.fragmentShader.replace('#include <color_fragment>',`
   float layer=xaFinish.x;
   vec4 art=texture(xaPrint,vec3(xaUV,layer));
   float gloss=xaFinish.z;
   float power=xaFinish.y;
   bool bell=xaFinish.w>127.5;
   float lamp=xaFinish.w-(bell?128.:0.);
   bool dayan=abs(lamp-${lightKind.dayan}.)<.5;
   bool capping=abs(lamp-${lightKind.capping}.)<.5;
   if(dayan)lamp=2.;
   if(capping)lamp=0.;
   bool statue=abs(lamp-${lightKind.statue}.)<.5;
   bool casting=abs(lamp-${lightKind.bronze}.)<.5;
   bool lacquer=abs(lamp-${lightKind.lacquer}.)<.5;
   bool calligraphy=abs(lamp-${lightKind.scroll}.)<.5;
   if(abs(lamp-${lightKind.eastStele}.)<.5)art.rgb=art.rrr;
   if(abs(lamp-${lightKind.westStele}.)<.5)art.rgb=art.ggg;
   if(abs(lamp-${lightKind.stoneRail}.)<.5){
    float width=fwidth(xaUV.x);
    art.a=mix(smoothstep(.047,.232,art.r),1.,smoothstep(.023,.072,width));
    art.rgb=vec3(.24+art.r*.94);
   }
   if(abs(lamp-${lightKind.flagstone}.)<.5){
    float cloud=texture(xaPrint,vec3(xaUV*.37,3.)).r;
    float marks=texture(xaPrint,vec3(xaUV*1.49,3.)).r;
    float stone=firing(floor(xaUV*4.));
    art.rgb*=.47+.33*cloud+.31*marks+.34*stone;
   }
   bool granite=abs(lamp-${lightKind.granite}.)<.5;
   if(granite||statue){
    vec2 uv=xaWorld.xy+vec2(.825,-.539)*xaWorld.z;
    float mottle=texture(xaPrint,vec3(uv*.99,3.)).r;
    float grain=texture(xaPrint,vec3(uv.yx*3.35,3.)).r;
    float pits=texture(xaPrint,vec3(uv*6.18,3.)).r;
    if(granite)art.rgb=vec3(.31+.473*mottle+.434*grain+.167*pits);
    if(statue){
     float patina=1.-smoothstep(.16,.477,mottle*.68+grain*.32);
     art.rgb=mix(vec3(.57+.336*mottle+.488*grain),vec3(.455,1.18,1.196),.619*patina);
     gloss*=.625+.556*pits+.154*grain;
    }
   }else if(layer>2.5&&layer<3.5)art.rgb=mix(vec3(1.),art.rgb,.28);
   if(layer>4.5&&layer<6.5)power*=.88+.15*cos(xaUV.x*6.28318);
   if(layer>7.5&&layer<8.5)art.rgb+=vec3(.14,.055,.011);
   // Only the stepped corbels carry a slope normal on the clay layer.
   bool courses=abs(layer-2.)<.5&&dot(xaNormal,xaNormal)>.36;
   float merge=courses?smoothstep(.009,.031,fwidth(xaUV.x)):0.;
   if(courses){
    vec2 surface=vec2(xaWorld.x+xaWorld.z,xaWorld.y);
    float run=texture(xaPrint,vec3(surface*vec2(.86,.147),3.)).r;
    float dust=texture(xaPrint,vec3(surface*.411,3.)).r;
    art.rgb=mix(art.rgb,vec3(.535/max(.5,xaTint.a)),merge*.59);
    art.rgb*=.647+.36*run+.228*dust;
   }
   vec3 tint=xaTint.rgb*art.rgb;
   bool glazed=abs(lamp-${lightKind.roof}.)<.5&&abs(layer-4.)<.5;
   float distantGlaze=glazed?smoothstep(.111,.384,8.*fwidth(xaUV.x)):0.;
   if(glazed){
    float tile=dot(art.rgb,vec3(.32,.53,.15));
    tint=xaTint.rgb*(.373+tile*.671)*rolledTiles(xaUV,8.*fwidth(xaUV));
   }
   vec2 bedding=vec2(0.);
   if(capping){
    art.rgb=vec3(1.);
    tint=xaTint.rgb;
    bedding.x=pitchedClay(tint,vec2(xaUV.x,-xaUV.y),xaWorld);
   }
   vec3 lampColor=vec3(1.,.61,.218);
   if(lamp>.5&&lamp<2.5){
    vec2 uv=vec2(xaWorld.x+xaWorld.z,xaWorld.y);
    float stain=texture(xaPrint,vec3(uv*vec2(.077,.109),3.)).r;
    float bloom=texture(xaPrint,vec3(uv*.39,3.)).r;
    tint*=.64+.36*stain+.18*bloom;
    vec2 wall=vec2(xaUV.x,-xaUV.y);
    if(layer>1.5){
     bool platform=lamp<1.5;
     if(platform)wall*=vec2(4.,1./.26);
     art.rgb=vec3(1.);
     tint=xaTint.rgb;
     bedding.x=firedClay(tint,wall,uv,stain,bloom,platform);
    }
    if(lamp>1.5){
     if(dayan){
      float runoff=smoothstep(.11,.64,1.-.53*stain-.47*bloom);
      tint*=1.+.33*(.46-runoff)+.14*(bloom-.56);
     }
     float uplight=exp(-wall.y*.62);
     float pool=.5+.5*cos(wall.x*1.86);
     power*=.73+.18*pool+uplight*(.08+.42*pool);
     lampColor=vec3(1.04,.49,.138);
    }else{
     float pool=.5+.5*cos(uv.x*.8);
     float height=platformHeight(xaUV);
     if(power>1.){
      float low=exp(-2.64*height);
      float chip=texture(xaPrint,vec3(xaUV*vec2(.34,.47),3.)).r;
      // The brick shader owns both the colour and relief of this joint.
      art.rgb=vec3(.653+.106*bloom+.137*stain);
      tint=xaTint.rgb*art.rgb;
      bedding=brickFace(tint,xaUV,stain,chip);
      tint*=mix(vec3(.643,.655,.531),vec3(1.13),sgNight)*(1.-bedding.y*sgWet);
      float uplight=.834+.131*pool+.321*pool*pool*low;
      float cornice=smoothstep(.85,.994,height);
      power*=(.254+1.037*low+.17*cornice)*mix(uplight,.918,smoothstep(.325,.84,height));
      lampColor=mix(vec3(1.393,.592,.077),vec3(.886,.611,.367),smoothstep(.047,.93,height));
      lampColor+=vec3(.137,.109,.075)*cornice;
      power*=.76+.28*pool+.148*low*pow(pool,5.);
     }else power*=.42+1.28*pool*pool*(1.04-height*.85)+.08*height;
     tint*=.76+.24*smoothstep(.0,.082,height)-.32*smoothstep(.9,.985,height);
    }
   }
   if(lamp>3.5&&lamp<4.5){
    float bay=fract((xaUV.x*4.-5.)/5.5+.5)-.5;
    float spotGain=exp(-6.8*bay*bay);
    float threshold=smoothstep(.25,.915,xaTint.a);
    float bayLight=.212+.449*spotGain;
    float stone=texture(xaPrint,vec3(xaUV*vec2(.5,.751),3.)).r;
    tint*=(.614+.27*stone)*(.52+.48*threshold);
    lampColor=mix(vec3(1.,.482,.173),vec3(1.315,.701,.284),threshold);
    power*=bayLight*(.86+.46*threshold);
    power*=mix(.67,1.74,smoothstep(.54,.95,xaTint.a))*(.7+.6*threshold);
   }
   if(lamp>4.5)lampColor=vec3(1.,.932,.71);
   if(abs(lamp-${lightKind.roof}.)<.5){
    lampColor=vec3(1.01,.87,.48);
    power*=.71+.3*xaTint.a*xaTint.a;
   }
   if(abs(lamp-${lightKind.ridge}.)<.5)lampColor=vec3(1.53,1.044,.449);
   if(abs(lamp-${lightKind.plaster}.)<.5)lampColor=vec3(1.15,.695,.165);
   float pits=0.;
   if(casting||lacquer||bell&&lamp>4.5&&lamp<5.5){
    vec2 surface=vec2(xaWorld.x+xaWorld.z,xaWorld.y);
    float stain=texture(xaPrint,vec3(surface*vec2(.84,.47),3.)).r;
    float marks=texture(xaPrint,vec3(surface*vec2(2.43,1.45),3.)).r;
    float grain=texture(xaPrint,vec3(surface*vec2(11.7,8.41),3.)).r;
    pits=clamp(1.17-.64*stain-.68*marks-.41*grain,0.,1.);
    if(casting){
     float burnish=layer>3.5?smoothstep(.52,.87,art.a):.176;
     float run=texture(xaPrint,vec3(surface*vec2(4.39,.652),3.)).r;
     float oxidation=smoothstep(.215,.766,pits+.33*(.59-run)-.13*burnish);
     tint*=.43+.287*marks+.195*grain+.129*run+.343*burnish;
     tint=mix(tint,vec3(.031,.045,.032),oxidation*.745);
     gloss=gloss*(1.08-oxidation*.86)*(.67+.464*burnish);
     lampColor=vec3(1.08,.812,.478);
    }else if(lacquer){
     float brush=texture(xaPrint,vec3(surface*vec2(5.9,.417),3.)).r;
     tint*=.667+.36*brush+.21*grain+.057*marks;
     tint=mix(tint,vec3(.137,.066,.032),smoothstep(.617,.903,pits)*.529);
     gloss*=1.-.846*pits;
     lampColor=vec3(1.12,.522,.117);
    }else tint*=clamp(1.267-.65*pits-.293*grain,.48,1.49);
   }
   if(abs(lamp-${lightKind.gilding}.)<.5){
    float leaf=smoothstep(.027,.617,art.r);
    float gold=layer<${eaveLayer}.?(.154+.355*leaf+.147*art.g):(.018+.47*art.r+.185*art.g);
    float wear=texture(xaPrint,vec3((xaWorld.xy+xaWorld.zy)*.75,3.)).r;
    tint=mix(tint,vec3(gold,gold*.606,gold*.059),.94*sgNight);
    tint*=.691+.482*wear;
    lampColor=vec3(1.098,.897,.155);
    gloss=.05+.371*leaf;
   }
   if(abs(lamp-${lightKind.lightBox}.)<.5){
    vec2 cell=fract(xaUV*(layer>${letterLayer}.5?1.:4.))-.5;
    float paper=texture(xaPrint,vec3(vec2(xaWorld.x+xaWorld.z,xaWorld.y)*1.13,3.)).r;
    power*=(.891+.223*paper)*(1.243-dot(cell,cell));
    lampColor=mix(vec3(1.334,.435,.146),vec3(1.427,1.072,.829),smoothstep(.082,.286,art.g));
   }
   if(calligraphy){
    float paper=1.-step(1.,abs(layer-${cedarLayer+2}.5));
    float ink=smoothstep(.145,.515,art.r);
    vec3 brush=mix(vec3(.004,.002,.001),vec3(1.,.693,.104),ink);
    tint=mix(tint,brush,paper);
    lampColor=mix(vec3(1.025,.862,.451),vec3(1.12,1.,.375),paper);
   }
   diffuseColor.rgb=tint*xaTint.a*(1.-.25*sgWet);
   if(abs(lamp-${lightKind.roof}.)<.5){
    diffuseColor.rgb*=mix(vec3(.493,.536,.631),vec3(1.),sgNight);
    gloss*=.6+.4*sgNight;
    float lowSun=(1.-smoothstep(.13,.52,sgLightDir.y))*sgDirect*(1.-sgNight);
    diffuseColor.rgb*=1.-.581*lowSun;
    gloss*=1.-.58*lowSun;
   }
   if(art.a<.36)discard;
   if(abs(lamp-${lightKind.banner}.)<.5)lampColor=vec3(.482,.293,.186);
   bool carved=abs(lamp-${lightKind.carving}.)<.5;
   float relief=carved||casting&&layer>3.5?art.a:dot(art.rgb,vec3(.3,.55,.15))+bedding.x;
   relief-=pits*.211;
   if(layer>3.5&&layer<4.5)relief+=.28*cos(xaUV.x*50.2655)*(1.-smoothstep(.017,.064,fwidth(xaUV.x)));
   vec3 luminous=tint+.13*vec3(dot(tint,vec3(.3,.55,.15)));
   if(lamp<.5&&layer<9.5){
    float red=smoothstep(.11,.48,tint.r-1.8*tint.g);
    luminous+=red*tint.r*vec3(.122,-.053,-.039);
   }
   if(lamp<.5&&layer<14.5)luminous+=.06*vec3(1.,.7,.13)*tint.g;
   if(abs(lamp-${lightKind.silk}.)<.5){
    float rib=.5+.5*cos(xaUV.x*100.531);
    float fine=1.-smoothstep(.009,.036,fwidth(xaUV.x));
    luminous=(tint*vec3(1.,.41,.35)+vec3(.134,.009,.002))*(.816+fine*(.22-.68*pow(rib,4.)));
   }
   if(abs(lamp-${lightKind.screen}.)<.5){
    luminous=vec3(.76,.005,.006)*(.276+art.r)+tint*vec3(.87,.423,.192);
   }
   totalEmissiveRadiance=power*sgNight*lampColor*luminous*mix(.1,1.,xaTint.a);
   totalEmissiveRadiance+=(1.-sgNight)*min(power,2.)*.016*tint;
   if(lamp>2.5&&lamp<3.5)totalEmissiveRadiance+=sgNight*vec3(1.5,.52,.09);
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   if(dot(xaNormal,xaNormal)>.36)normal=normalize(mix(normal,xaNormal,courses?.864*merge:glazed?.31+.69*distantGlaze:.91));
   vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
   vec3 r1=cross(dv,normal),r2=cross(normal,du);
   float det=max(abs(dot(du,r1)),.00000005);
   float depth=abs(layer-${archLayer}.)<.5?.012:granite?.009:carved?.037:casting?.014:statue?.011:glazed?.008*(1.-distantGlaze):(layer>.5&&layer<4.5)?.018:.001;
   normal=normalize(normal-depth*(r1*dFdx(relief)+r2*dFdy(relief))/det);
  `).replace('#include <opaque_fragment>',`
   vec3 sun=mat3(viewMatrix)*sgLightDir;
   if(dayan||capping){
    float direct=sgDirect*(1.-sgNight);
    float facing=smoothstep(.045,.68,dot(normal,sun));
    vec3 response=dayan?mix(vec3(.562,.539,.288),vec3(1.871,1.97,1.492),facing)
                       :mix(vec3(.737,.822,.559),vec3(1.683,1.613,1.454),facing);
    // High sun leaves the vertical faces in diffuse skylight while the
    // sloping courses still see the direct beam. Keep the latter muted.
    float overhead=smoothstep(.742,.969,sgSolar.y);
    vec3 noon=dayan?mix(vec3(1.141,1.373,1.536),vec3(1.38,1.57,1.598),facing)
                   :mix(vec3(.752,.946,1.066),vec3(1.05,1.267,1.986),facing);
    outgoingLight*=mix(vec3(1.),mix(response,noon,overhead),direct);
   }
   if(lamp>.5&&lamp<1.5){
    float front=dot(normal,sun);
    float lit=smoothstep(-.139,.31,front);
    float graze=(1.-smoothstep(.12,.44,sgLightDir.y))*smoothstep(.15,.46,front);
    float direct=sgDirect*(1.-sgNight);
    float boost=bell?.24:.72;
    outgoingLight*=1.+(boost*graze-(1.-lit)*(bell?.223:.315))*direct;
    if(bell){
     float east=smoothstep(.18,.65,sgLightDir.x)*(1.-smoothstep(.17,.482,sgLightDir.y));
     vec3 warmth=vec3(.915,.542,.141)*east-vec3(.073,.014,.094);
     outgoingLight*=1.+graze*direct*warmth;
    }
   }
   if(abs(lamp-${lightKind.plaster}.)<.5){
    // Bounce from the broad stone terrace below the projecting eaves.
    float facing=max(0.,dot(normal,sun));
    float glow=sgDirect*(.069+.418*facing)*(1.-sgNight);
    outgoingLight+=tint*glow*vec3(1.,.792,.447)*(.43+.57*xaTint.a);
   }
   if(lamp>3.5&&lamp<4.5){
    float wash=smoothstep(.106,.944,xaTint.a);
    vec2 arch=xaWorld.xz-(xaWorld.x< -210.?vec2(-384.375,-84.5):vec2(-60.625,-1.3125));
    vec2 outward=abs(arch.x)>abs(arch.y)?vec2(sign(arch.x),0.):vec2(0.,sign(arch.y));
    float pool=smoothstep(3.,17.,max(abs(arch.x),abs(arch.y)));
    float entrance=max(0.,dot(outward,sgLightDir.xz));
    outgoingLight+=vec3(.115,.041,.007)*wash*sgDirect*(1.-sgNight)*pool*entrance;
   }
   if(statue){
    vec3 bounce=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float openSky=smoothstep(-.127,.794,bounce.y);
    float wear=.11+1.52*openSky*openSky;
    float burnish=pow(max(0.,dot(bounce,sgLightDir)),8.)*sgDirect;
    vec3 sky=vec3(.129,.179,.306)*wear;
    vec3 beamLight=vec3(1.04,.958,.849)*burnish;
    outgoingLight+=gloss*(1.-sgNight)*(sky+beamLight);
    vec3 lower=mat3(viewMatrix)*normalize(vec3(-.57,-.48,.82));
    float contour=pow(max(0.,dot(normal,normalize(lower+normalize(vViewPosition)))),17.);
    float beam=max(0.,dot(lower,normal));
    float opposing=max(0.,dot(normal,mat3(viewMatrix)*normalize(vec3(.72,-.614,.201))));
    vec3 amber=vec3(1.042,.561,.204)*(.089+beam*1.25+.512*opposing);
    outgoingLight=mix(outgoingLight,
      outgoingLight*amber+contour*gloss*vec3(.521,.293,.094),sgNight);
   }
   vec3 eye=normalize(vViewPosition);
   if(casting||lacquer){
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float highlight=smoothstep(.13,.68,ray.y);
    float band=pow(max(0.,dot(normalize(ray.xz+vec2(.00001)),vec2(-.887,.462))),18.);
    float fill=clamp(.42-.34*n.x+.243*n.z+.18*n.y,.147,1.);
    if(casting){
     float direct=smoothstep(-.519,.79,n.z-.23*n.x-.60*n.y);
     fill=.076+.974*direct*direct;
    }
    float glow=mix(1.,fill,sgNight);
    float low=pow(max(.0,dot(ray,vec3(-.844,-.347,-.409))),9.);
    vec3 sky=vec3(.112,.121,.147)*highlight*(1.-sgNight);
    vec3 flood=vec3(.48,.317,.126)*(.071*band+.19*low)*sgNight*fill;
    vec3 metal=casting?vec3(1.,.83,.564):vec3(.867,.706,.572);
    outgoingLight=glow*outgoingLight+gloss*metal*(sky+flood);
   }
   if(abs(lamp-${lightKind.leaf}.)<.5){
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    vec3 lampDir=normalize(vec3(-.52,.78,.54));
    float wash=max(0.,dot(n,lampDir));
    float pool=.071+.765*wash+.103*max(0.,n.z);
    float glint=pow(max(0.,dot(ray,lampDir)),31.);
    float side=pow(max(0.,dot(ray,normalize(vec3(.791,.133,.47)))),26.);
    float rear=pow(max(0.,dot(ray,normalize(vec3(-.83,.25,-.773)))),13.);
    float burnish=texture(xaPrint,vec3(xaWorld.xy*4.38+xaWorld.z*vec2(.92,-2.32),3.)).r;
    outgoingLight*=.164+.451*wash;
    outgoingLight+=tint*(pool+gloss*vec3(1.,1.384,2.272)*(1.76*glint+1.34*side+.827*rear)*(.806+.186*burnish));
    gloss*=.055;
   }
   if(abs(lamp-${lightKind.copper}.)<.5){
    vec3 worldRay=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
    float sky=smoothstep(-.38,.31,worldRay.y);
    float glow=pow(max(0.,dot(worldRay,sgLightDir)),6.);
    float peak=pow(max(0.,dot(worldRay,sgLightDir)),52.);
    float light=.022+.187*sky+sgDirect*(1.81*glow+3.82*peak);
    outgoingLight+=vec3(1.,.675,.23)*light*(1.-sgNight);
   }
   float shininess=16.+gloss*90.;
   float spec=pow(max(0.,dot(normal,normalize(sun+eye))),shininess);
   float rim=pow(max(0.,1.-dot(eye,normal)),4.);
   if(glazed){
    float wetGlaze=1.+.31*sgWet;
    spec*=.71*wetGlaze;
    rim*=.65*wetGlaze;
   }
   float coat=(gloss+sgWet*.34)*(1.-.33*distantGlaze);
   outgoingLight+=coat*(1.-sgNight)*(vec3(1.,.87,.69)*spec*.53+vec3(.13,.2,.26)*rim);
   if(bell){
    vec3 worldNormal=inverseTransformDirection(normal,viewMatrix);
    outgoingLight=bellSun(outgoingLight,lamp,layer,worldNormal,art.rgb,glazed);
    if(lamp>4.5&&lamp<5.5)outgoingLight*=1.-.239*(1.-sgNight);
    if(sgNight>.001){
     vec3 lit=illumination(outgoingLight,lamp,layer,xaFinish.y,xaUV,xaWorld,worldNormal);
     outgoingLight=mix(outgoingLight,lit,sgNight);
    }
   }
   #include <opaque_fragment>
  `)
 }
 materials.set(uniforms,mat)
 return mat
}
