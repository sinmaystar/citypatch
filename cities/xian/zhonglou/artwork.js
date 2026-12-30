import * as T from 'three'
import {paint} from '../heritage/finishes.js'
import signs from './signs.json' with {type:'json'}
import {campaigns} from './posters.js'
import {drawWrappers} from '../avenue/wrappers.js'

const campaign=new Set(['spring','blossom','season','perfume','fashionWeek'])
const letters=Object.keys(signs).filter(id=>!campaign.has(id))
// Layers 0–7 are stone, tile and glass. Between the two bounds lie
// the painted friezes, screen campaigns and individual poster designs.
export const firstLayer=8
export const firstSign=23
export const firstPrint=firstSign+letters.length
const packaging=firstPrint+8
export const wrapper=paint(0xffffff,1.21,packaging,.323,2)
let prints
export async function preparePrints(url){
 const page=new Image()
 page.src=url
 await page.decode()
 prints=page
}
export const photograph=i=>paint(0xffffff,.881,firstPrint+i,.176)
const plaques=Object.fromEntries(letters.map((id,index)=>{
 const text=signs[id]
 const spaced=id==='kaiyuan'||id==='hotel'
 const aspect=text.length*(spaced?1.58:1.15)
 return [id,{layer:firstSign+index,aspect}]
}))
export function sign(id,rgb=0xffedc9,light=2.7){
 const {layer,aspect}=plaques[id]
 return {...paint(rgb,light,layer,.2),aspect}
}

// Keep the studio's eight city photographs together after the signs.
export function lettering(){
 const w=512,h=160
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const g=canvas.getContext('2d',{willReadFrequently:true})
 const n=packaging+1-firstLayer,bytes=new Uint8Array(n*w*h*4)
 function store(i){
  bytes.set(g.getImageData(0,0,w,h).data,(i-firstLayer)*w*h*4)
  g.clearRect(0,0,w,h)
 }
 function rect(c,x=0,y=0,a=w,b=h){
  g.fillStyle=c;g.fillRect(x,y,a,b)
 }
 function line(c,t,...points){
  g.beginPath()
  for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.strokeStyle=c;g.lineWidth=t;g.stroke()
 }
 function disc(c,x,y,r){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2)
  g.fillStyle=c;g.fill()
 }
 function text(c,x,y,size,id,serif,width,weight=700){
  g.save()
  g.fillStyle=c;g.textAlign='center';g.textBaseline='middle'
  g.font=weight+' '+size+'px '+(serif?'"Noto Serif CJK SC",SimSun,serif':'"Noto Sans CJK SC","Microsoft YaHei",sans-serif')
  const str=signs[id]
  if(id==='hotel')g.letterSpacing='72px'
  if(id==='kaiyuan')g.letterSpacing='36px'
  g.translate(x,y)
  if(width)g.scale(width/g.measureText(str).width,1)
  g.fillText(str,0,0)
  g.restore()
 }
 function fade(l,r){
  const ramp=g.createLinearGradient(0,0,w,h)
  ramp.addColorStop(0,l);ramp.addColorStop(1,r)
  rect(ramp)
 }
 function bloom(x,y,r){
  g.save();g.translate(x,y)
  for(let i=0;i<6;i++){
   g.rotate(Math.PI/3);disc('#fa7474a6',0,r*.48,r*.48)
   disc('#ffc7af9e',0,r*.49,r*.3)
   line('#c03733a8',1,0,0,0,r*.65)
  }
  disc('#fff3ae',0,0,r*.18)
  g.restore()
 }
 rect('#ffe4cb')
 for(let i=0;i<4;i++){
  const x=i*128
  line('#b75433',8,x,86,x+64,18,x+128,86)
  line('#c16040',7,x+20,70,x+64,119,x+108,70)
  for(let j=0;j<5;j++)disc('#c97657',x+32+16*j,76,5.5)
 }
 for(const y of [7,144])rect('#99503a',0,y,512,5)
 store(8)
 rect('#1e1616')
 for(let x=0;x<=512;x+=32){
  rect('#edbd71',x-2,0,4,160)
  for(let y=0;y<160;y+=32)line('#e79947',2,x,y+16,x+16,y,x+32,y+16,x+16,y+32,x,y+16)
 }
 store(9)
 for(let i=0;i<4;i++){
  fade(...[['#1b3044','#2c6168'],['#f7b7a0','#ffe6c9'],['#462016','#9f563e'],['#693535','#ba8056']][i])
  if(i<2){
   for(let j=0;j<10;j++){
    g.beginPath()
    g.moveTo(-5,118+j*4)
    g.bezierCurveTo(131,66+j*5,320,185+j,519,40+j*6)
    g.strokeStyle='#f6b76c82';g.lineWidth=1.5;g.stroke()
   }
   disc('#f2d993',422,75,43)
   for(let j=0;j<14;j++)bloom(29+Math.sin(j*7)*63,12*j,9+14*Math.cos(j*13)**2)
   for(let j=0;j<6;j++)bloom(422+j*16,162-j*7,18+j)
   text(i?'#923830':'#ffe3a9',233,63,58,i?'blossom':'spring',true,226)
   text(i?'#731811':'#ffe6be',238,115,19,'season',false,168)
  }else if(i===2){
   for(let j=0;j<13;j++)disc('#ffd39814',381+Math.sin(41*j)*68,102+65*Math.cos(j*21),14+j)
   for(const x of [335,411]){
    rect('#e0ae6e',x,56,58,91);rect('#b96c3c',x+5,61,48,80)
    rect('#fad999',x+4,12,50,34);rect('#eec68c',x+13,45,32,14)
    rect('#fff1d8',x+8,80,42,45)
    text('#5f402d',x+29,100,14,'paris',true,36)
   }
   text('#f0ad7b',146,66,62,'perfume',true,152)
   text('#ffd79c',145,118,19,'beauty',false,136)
  }else{
   for(let j=0;j<23;j++){
    g.beginPath()
    g.moveTo(260+j*8,-5)
    g.bezierCurveTo(131+j*18,90,420+j*6,89,262+j*11,165)
    g.strokeStyle=j%3?'#e8a46b':'#ffe4be';g.lineWidth=3;g.stroke()
   }
   text('#ffe4d0',125,70,42,'fashionWeek',true,208)
   text('#fff3c6',124,115,16,'mall',false,109)
  }
  store(10+i)
 }
 g.save()
 g.scale(3.2,1)
 g.translate(80,80)
 g.rotate(Math.PI/4)
 for(const color of ['#6b0e0e','#e72b17','#ff7656']){
  const size=color==='#6b0e0e'?8:color==='#e72b17'?5:1
  for(let k=0;k<2;k++){
   for(const i of [-24,0,24]){
    g.beginPath();g.roundRect(i-7,-50,14,100,6)
    g.strokeStyle=color;g.lineWidth=size;g.stroke()
   }
   g.rotate(Math.PI/2)
  }
 }
 disc('#d95320',0,0,21);disc('#ffde63',0,0,16);disc('#d34d12',0,0,7)
 g.restore()
 store(14)
 // Slim backlit posters for the windows. Draw in portrait proportions.
 g.save();g.scale(5,1)
 function ellipse(c,x,y,w,h){
  g.beginPath();g.ellipse(x,y,w,h,0,0,2*Math.PI)
  g.fillStyle=c;g.fill()
 }
 function tint(x,w,...colors){
  const ramp=g.createLinearGradient(x,0,x+w,0)
  colors.forEach((c,i)=>ramp.addColorStop(i/(colors.length-1),c))
  return ramp
 }
 rect('#134041')
 disc('#275251',50,82,68)
 disc('#e1ae63',50,72,36)
 ellipse('#0d2c36',51,136,44,6)
 const glaze=tint(18,66,'#7a887f','#e0e6d5','#fffbe4','#c5ddcf','#6c938f')
 g.beginPath()
 g.moveTo(41,37);g.bezierCurveTo(52,80,4,61,24,125)
 g.lineTo(29,136);g.lineTo(74,136)
 g.bezierCurveTo(102,67,58,76,62,37)
 g.closePath();g.fillStyle=glaze;g.fill()
 ellipse('#1d4847',51,37,12,2.7)
 ellipse('#d49553',50.5,37,9,.9)
 for(let i=0;i<18;i++){
  const x=45+20*Math.sin(i*11)
  const y=93+14*Math.cos(i*9)
  line('#4f827c',.68,69,124,x,y)
  ellipse('#366260ad',x,y,1.66,3.4)
 }
 text('#f5d5a5',52,17,12,'porcelain',true,31)
 store(16)
 rect(tint(0,105,'#152731','#274454','#152630'))
 for(let j=0;j<33;j++)disc('#ffeac612',55+48*Math.cos(4*j),73+56*Math.sin(j*11),1+j%9)
 const ore=tint(22,56,'#ea9743','#f3b676','#fff6dc','#c58234','#fde4ac','#f8bb58')
 for(const r of [31,24,18]){
  g.beginPath();g.arc(51,87,r,0,2*Math.PI)
  g.strokeStyle=ore;g.lineWidth=r/8;g.stroke()
 }
 for(let i=0;i<18;i++){
  const a=i*.349
  disc(ore,51+36*Math.sin(a),87+36*Math.cos(a),i%2===0?1.5:2.8)
 }
 disc('#f5d984',51,52,8);disc('#faefd9',50,51,6);disc('#fff',48,49,3)
 text('#f4c196',52,23,12,'goods',true,34)
 store(17)
 rect('#a9683f');disc('#c9936d',61,24,64)
 for(let i=0;i<12;i++)bloom(3+12*Math.cos(7*i),15+16*i,7)
 ellipse('#7d492e',52,121,39,9)
 ellipse('#ffddaf',52,119,38,8)
 ellipse('#a76848',52,118,29,4)
 ellipse('#ffeac6',51,79,27,42)
 ellipse('#d09770',51,79,25,9)
 ellipse('#5d331d',51,80,22,7)
 for(let i=1;i<4;i++)ellipse('#c4966e',50,81-i*2,i*4,1.2)
 ellipse('#e2b988',78,96,12,14);ellipse('#af754e',78,96,7,10)
 text('#f9e4c4',53,24,12,'flavor',true,30)
 store(18)
 rect('#164b42')
 for(let i=0;i<12;i++){
  rect('#ebdec3',10,36+i*7,82,4.2)
  rect('#ebdec3',10+i*7,35,3.4,86)
 }
 rect('#f3e3c2',13,39,76,77)
 rect('#ce7562',16,42,70,70)
 disc('#fbd884',59,66,19)
 rect('#874d39',19,90,64,17);rect('#b87a61',33,77,36,12)
 for(let i=0;i<3;i++){
  for(const x of [36,44,52,60,68])rect('#7b3a29',x,60+i*10,2,10)
  line('#633525',3,23,56+i*10,30,60+i*10,73,60+i*10,79,56+i*10)
  line('#5b3c31',1.8,51,47,28,60,75,60,51,47)
 }
 ellipse('#633429',51,105,6,11)
 text('#e7cc98',51,18,11,'post',true,55)
 text('#efdebd',51,139,7,'china',false,51)
 store(19)
 rect('#5c2330')
 for(let j=-13;j<33;j++){
  g.beginPath();g.moveTo(j*4,0)
  g.bezierCurveTo(j*3+75,38,j*4-25,104,j*4+43,160)
  g.strokeStyle=['#792739','#b0444a','#e69370','#f3c492','#ca7567','#932738'][((j+18)%6)]
  g.lineWidth=4.6;g.stroke()
 }
 rect('#411f29c0',28,0,47,53)
 text('#ffebc8',51,19,13,'silk',true,39)
 store(20)
 rect('#732819')
 disc('#a0442d',47,31,72)
 rect('#946334',9,87,84,32)
 ellipse('#946334',51,119,42,18)
 for(const y of [100,108,116])ellipse('#e9ae54',51,y,42,17)
 ellipse('#d49d57',51,91,42,23)
 ellipse('#673519',51,91,38,20)
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3,x=51+24*Math.cos(a),y=90+12*Math.sin(a)
  ellipse('#fff5cc',x,y,11,6.6)
  for(let j=-1;j<=1;j++)line('#dbb47e',1,x+j*5,y,x+j*3,y-7)
 }
 text('#fce3ac',51,29,14,'dumplings',true,87)
 store(21)
 rect('#52241e')
 disc('#a35a33',50,116,68)
 ellipse('#ead2af',51,100,39,36)
 ellipse('#fff8e0',51,87,45,24)
 ellipse('#9f5322',51,87,41,20)
 for(let i=0;i<31;i++){
  const x=52+31*Math.cos(i*4.98),y=86+14*Math.sin(i*4.98)
  ellipse(i%3?'#ead4a2':'#4b6827',x,y,2+i%5,3)
 }
 for(let i=0;i<4;i++)line('#ffeedf84',2,39+i*6,75,42+i*5,66,35+i*6,54,45+i*5,45)
 text('#f9c677',51,26,16,'mutton',true,59)
 store(22)
 g.restore()
 for(const [index,id] of letters.entries()){
  if(campaigns(id,{g,rect,fade,text,line,bloom,disc})){
   store(firstSign+index)
   continue
  }
  const serif=['kaiyuan','hotel','bell','dumplings','antique','mutton','craft','goods','silk','milk','art','gem'].includes(id)
  text('#fff',256,73,137,id,serif,489)
  store(firstSign+index)
 }
 for(let k=0;k<8;k++){
  if(prints){
   const a=prints.width/4,b=prints.height/2
   g.drawImage(prints,k%4*a,Math.floor(k/4)*b,a,b,0,0,w,h)
  }else rect('#564736')
  store(firstPrint+k)
 }
 drawWrappers(g)
 store(packaging)
 const tex=new T.DataArrayTexture(bytes,w,h,n)
 tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter
 tex.magFilter=T.LinearFilter;tex.anisotropy=4;tex.needsUpdate=true
 return tex
}
