import * as T from 'three'
import {paint} from '../heritage/finishes.js'
import words from './inscriptions.json' with {type:'json'}

const {PI,cos,sin}=Math
const keys=Object.entries(words).filter(([,s])=>typeof s==='string').map(([,s])=>s)
const labels=[...new Set([...keys,...words.floor,...words.departments,...words.stores.flat()])]
export const signStart=40
export const posterStart=24

export function letters(s,rgb,bright){
 const layer=signStart+labels.indexOf(s)
 return paint(rgb,bright,layer,0,2)
}
export function write(m,id,x,y,v,w,h,rgb=0xfff2da,bright=2.08){
 const str=words[id]??id
 m.wall(x-w/2,y,x+w/2,y+h,v,letters(str,rgb,bright))
}
export function directory(m,i,x,y,v,w,h){
 write(m,words.floor[i],x-w*.352,y,v,w*.18,h)
 write(m,words.departments[i],x+w*.13,y+.12*h,v,w*.55,h*.72)
}
export function brand(i,seed){
 return words.stores[i][(seed*3+i)%8]
}
export function poster(i,light=1.3){return paint(0xffffff,light,posterStart+i,0,2)}

function texture(bytes,w,h,count,letters=false){
 const map=new T.DataArrayTexture(bytes,w,h,count)
 if(letters)map.format=T.RedFormat
 else map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.anisotropy=4
 map.needsUpdate=true
 return map
}
function canvas(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c.getContext('2d',{willReadFrequently:true})
}

function type(g,s,x,y,w,h,c,font=0){
 g.save()
 g.fillStyle=c
 g.font=font===1?'700 76px "Noto Serif CJK SC",serif':
  font===2?'400 75px Georgia,serif':'700 75px "Noto Sans CJK SC","Microsoft YaHei",sans-serif'
 g.textAlign='center'
 g.textBaseline='alphabetic'
 const a=g.measureText(s),a0=a.actualBoundingBoxAscent,b=a.actualBoundingBoxDescent
 g.translate(x,y)
 g.scale(w/a.width,h/(a0+b))
 g.fillText(s,0,(a0-b)/2)
 g.restore()
}

export function signs(){
 const w=512,h=96,g=canvas(w,h)
 const mask=new Uint8Array(labels.length*w*h)
 labels.forEach((s,i)=>{
  g.clearRect(0,0,w,h)
  const style=s===words.saga?0:i<keys.length?0:i%3
  type(g,s,w/2,h/2,w-16,h-15,'white',style)
  const rgba=g.getImageData(0,0,w,h).data
  for(let j=0;j<w*h;j++)mask[i*w*h+j]=rgba[4*j+3]
 })
 return texture(mask,w,h,labels.length,true)
}

// Original lightbox artwork. Each design gets independent mip levels to
// keep its outline clean at the shallow angles on Xiaozhai East Road.
export function prints(){
 const w=384,h=512,n=8,g=canvas(w,h)
 const bytes=new Uint8Array(w*h*n*4)
 function store(i){
  bytes.set(g.getImageData(0,0,w,h).data,i*w*h*4)
  g.clearRect(0,0,w,h)
 }
 function rect(x,y,w,h,c){
  g.fillStyle=c
  g.fillRect(x,y,w,h)
 }
 function oval(x,y,a,b,c,angle=0){
  g.beginPath()
  g.ellipse(x,y,a,b,angle,0,2*PI)
  g.fillStyle=c
  g.fill()
 }
 function poly(c,...p){
  g.beginPath()
  for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  g.closePath()
  g.fillStyle=c;g.fill()
 }
 function fade(x,y,u,v,...stops){
  const gradient=g.createLinearGradient(x,y,u,v)
  stops.forEach((c,i)=>gradient.addColorStop(i/(stops.length-1),c))
  return gradient
 }
 function title(a,b,c){
  type(g,a,w/2,74,222,44,c,1)
  type(g,b,w/2,124,194,12,c,2)
 }
 function flower(x,y,r){
  for(let i=0;i<5;i++){
   const a=i*2*PI/5
   oval(x+cos(a)*r*.48,y+sin(a)*r*.48,r*.56,r*.375,
    fade(x,y,x+r*cos(a),y+r*sin(a),'#821a37','#e14756','#ffa89f','#fff1ca'),a)
  }
  for(let i=0;i<16;i++){
   const a=i*2.4
   oval(x+r*.23*cos(a),y+r*.23*sin(a),r*.045,r*.046,'#ffdb9b')
  }
 }
 rect(0,0,w,h,fade(0,0,w,h,'#4d071b','#c92742','#ff8e7d'))
 for(let i=0;i<36;i++){
  const t=i*.106
  const x=195+216*sin(2.4*t),y=257+221*cos(1.86*t)
  flower(x,y,15+23*(1+sin(i*17.2)))
 }
 oval(192,256,133,133,fade(55,150,320,384,'#fff7d9','#f7c38b','#d65151'))
 oval(192,256,127,127,'#be1534')
 type(g,words.campaign,192,229,199,47,'#ffefb5',1)
 type(g,'S A G A',192,283,124,22,'#fff0cd',2)
 type(g,words.campaignSub,192,322,121,14,'#fff0cd')
 store(0)

 rect(0,0,w,h,fade(0,0,w,h,'#52232d','#ed9875','#ffdfc2','#bf5939'))
 for(let i=0;i<7;i++)flower(15+354*(i%2),204+i*48,53+15*sin(i*17))
 title('PERLE','E A U   D E   P A R F U M','#4a1727')
 oval(190,435,136,24,'#44150759')
 const gold=fade(142,0,244,0,'#643926','#ffc781','#fff9db','#d29b54','#5a2413')
 rect(160,163,64,68,gold)
 rect(138,163,108,37,gold)
 for(let i=0;i<4;i++){
  const color=['#fff3da','#8f4028','#fcc266','#d4632b'][i]
  oval(192,326,110-5*i,114-9*i,fade(82,227,303,433,color,'#fdb65f',color,'#7a3122'))
 }
 oval(154,261,56,9,'#fffaedab',-.52)
 rect(136,289,112,68,'#fff1d3')
 type(g,words.fragrance,192,314,65,19,'#3e2323',1)
 type(g,'PERLE',192,342,32,7,'#3e2323',2)
 store(1)

 rect(0,0,w,h,fade(0,0,w,h,'#0a151e','#426174','#040811'))
 title('NORTH','A U T O M A T I C','#eed2a2')
 g.save();g.translate(192,337);g.rotate(.32)
 rect(-68,-186,136,420,fade(-68,0,68,0,'#100f0c','#88756e','#493e34','#100f0c'))
 for(let i=0;i<9;i++)rect(-66,-182+47*i,132,3,'#1b1711')
 for(const [r,c] of [[142,'#18120c'],[139,'#9e9282'],[131,'#fffbe7'],[120,'#151b26']]){
  oval(0,0,r,r,fade(-r,-r,r,r,c,'#716558',c))
 }
 oval(0,0,116,116,fade(-70,-112,105,97,'#030712','#274558','#010c10'))
 for(let j=0;j<60;j++){
  const bold=j%5===0
  rect(bold?-2:-1,89+(bold?0:13),bold?4:2,bold?19:6,'#e6c9a0')
  g.rotate(PI/30)
 }
 type(g,'N O R T H',0,-46,69,11,'#fff4dd',2)
 poly('#e2bd7d',-4,5,3,-5,80,-62)
 poly('#fff2c0',-3,5,4,-3,-65,-46)
 oval(0,0,7,7,'#fff2d6')
 g.restore()
 store(2)

 rect(0,0,w,h,fade(0,0,w,h,'#f9ecdc','#e4ae78','#bd673d'))
 title(words.coats,'A U T U M N   /   W I N T E R','#421714')
 poly('#5a3028',87,203,163,171,221,171,292,205,366,439,304,461,276,349,298,511,79,511,105,346,68,458,17,435)
 poly('#b36537',87,203,169,169,192,317,192,502,79,502,105,304,59,452,6,432)
 poly('#90502e',226,169,294,203,370,432,312,450,271,302,298,502,190,502,190,317)
 poly('#d18d56',96,212,159,165,193,326,114,251,139,238)
 poly('#b76f3e',275,208,226,166,190,326,261,251,237,235)
 for(let i=0;i<4;i++)oval(201,337+41*i,5,5,'#59342d')
 rect(89,369,192,16,'#58352a')
 rect(166,365,44,25,gold)
 store(3)

 rect(0,0,w,h,fade(0,0,w,h,'#ebbd8c','#e0ede6','#79bab1'))
 oval(265,206,70,70,'#fff7bc')
 for(let i=0;i<8;i++){
  const top=262+i*37
  for(let j=0;j<30;j++){
   const y=top+33*cos(j*.33+i*.4)+17*sin(j*.9-i)
   poly('rgb('+[86-i*10,140-i*12,127-i*9]+')',j*15-44,520,j*15,y,j*15+98,520)
  }
 }
 title(words.sport,'F I N D   Y O U R   T R A I L','#154139')
 store(4)

 rect(0,0,w,h,fade(0,0,w,h,'#200907','#971c10','#b63219'))
 title(words.noodles,'X I A O Z H A I    ·    X I ’ A N','#f9dfa9')
 oval(192,344,176,158,'#62180c')
 oval(192,329,182,163,'#fcf3dc')
 oval(192,329,162,146,'#9c431a')
 for(let j=0;j<26;j++){
  g.strokeStyle=['#ffe596','#f0b451','#ed8636'][j%3]
  g.lineWidth=8+7*sin(j)
  g.beginPath()
  g.ellipse(192+45*cos(j),330+33*sin(j*13),82,18+j*1.86,j*1.71,0,2*PI)
  g.stroke()
 }
 for(let j=0;j<130;j++){
  const x=192+116*sin(j)*cos(43*j),y=335+92*sin(j*13)*cos(j*6)
  oval(x,y,6+4*sin(j*37),4,['#487327','#cf2a15','#85170e','#7d982f'][j%4],j)
 }
 store(5)

 rect(0,0,w,h,fade(0,0,w,h,'#0b061b','#162a53','#189ba5'))
 title('PIXEL','C A P T U R E   L I G H T','#eefaff')
 for(let i=0;i<3;i++){
  g.save();g.translate(75+i*104,245+66*i);g.rotate(-.42)
  const c=['#3555ab','#3d3552','#e8c069'][i]
  rect(-68,-116,136,263,fade(-50,-120,65,130,c,'#afc2c6',c))
  rect(-64,-110,80,76,c)
  for(const [x,y] of [[-45,-91],[-45,-55],[-10,-72]]){
   oval(x,y,16,16,'#181624');oval(x,y,12,12,'#23445b');oval(x-3,y-4,4,4,'#a7dfe1')
  }
  g.restore()
 }
 store(6)

 // A narrow bamboo branch in the same mipmapped page as the artwork.
 g.lineWidth=1.7
 g.strokeStyle='#ddd'
 function leaf(x,y,u,v){
  const x1=x+u,y1=y+v,dx=v*.123,dy=u*.123
  g.fillStyle=fade(x,y,x1,y1,'#6d6d6d','#fff')
  g.beginPath()
  g.moveTo(x,y)
  g.quadraticCurveTo(x+.42*u-dx,y+.32*v+dy,x1,y1)
  g.quadraticCurveTo(x+.31*u+dx,y+.72*v-dy,x,y)
  g.fill()
 }
 for(let j=0;j<9;j++){
  const angle=j*2.4
  const dx=141*cos(angle),dy=-196-99*sin(angle)
  const cy=h-j*20
  g.beginPath();g.moveTo(w/2,h)
  g.lineTo(w/2,cy);g.lineTo(w/2+dx,cy+dy*.85);g.stroke()
  for(let k=1;k<=12;k++){
   const u=w/2+dx*k/14,v=cy+dy*.85*k/14
   const a=sin(angle+k)*.89+dx*.0042
   leaf(u,v,sin(a)*88,-64*cos(a)-18*sin(j*17+k))
  }
 }
 store(7)
 return texture(bytes,w,h,n)
}
