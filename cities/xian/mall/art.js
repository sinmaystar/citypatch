import * as T from 'three'
import {paint} from '../heritage/finishes.js'
import words from './inscriptions.json' with {type:'json'}

const {PI,cos,sin}=Math
const keys=Object.entries(words).filter(([,s])=>typeof s==='string').map(([,s])=>s)
const labels=[...new Set([...keys,...words.floor,...words.departments,...words.stores.flat()])]
export const signStart=41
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
 else{
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=T.RepeatWrapping
 }
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.anisotropy=2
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

export function signs(items=labels){
 const w=512,h=96,g=canvas(w,h)
 const mask=new Uint8Array(items.length*w*h)
 items.forEach((s,i)=>{
  g.clearRect(0,0,w,h)
  const style=items!==labels||s===words.saga||i<keys.length?0:i%3
  type(g,s,w/2,h/2,w-16,h-15,'white',style)
  const rgba=g.getImageData(0,0,w,h).data
  for(let j=0;j<w*h;j++)mask[i*w*h+j]=rgba[4*j+3]
 })
 return texture(mask,w,h,items.length,true)
}

// Original lightbox artwork. Each design gets independent mip levels to
// keep its outline clean at the shallow angles on Xiaozhai East Road.
let artwork
export function prints(){
 if(artwork)return artwork
 const w=384,h=512,n=15,g=canvas(w,h)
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
 type(g,words.art.campaign,192,283,124,22,'#fff0cd',2)
 type(g,words.campaignSub,192,322,121,14,'#fff0cd')
 store(0)

 rect(0,0,w,h,fade(0,0,w,h,'#52232d','#ed9875','#ffdfc2','#bf5939'))
 for(let i=0;i<7;i++)flower(15+354*(i%2),204+i*48,53+15*sin(i*17))
 title(words.art.perfume,words.art.fragrance,'#4a1727')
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
 type(g,words.art.perfume,192,342,32,7,'#3e2323',2)
 store(1)

 rect(0,0,w,h,fade(0,0,w,h,'#0a151e','#426174','#040811'))
 title(words.art.watch,words.art.automatic,'#eed2a2')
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
 type(g,words.art.dial,0,-46,69,11,'#fff4dd',2)
 poly('#e2bd7d',-4,5,3,-5,80,-62)
 poly('#fff2c0',-3,5,4,-3,-65,-46)
 oval(0,0,7,7,'#fff2d6')
 g.restore()
 store(2)

 rect(0,0,w,h,fade(0,0,w,h,'#f9ecdc','#e4ae78','#bd673d'))
 title(words.coats,words.art.coats,'#421714')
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
 title(words.sport,words.art.sport,'#154139')
 store(4)

 rect(0,0,w,h,fade(0,0,w,h,'#200907','#971c10','#b63219'))
 title(words.noodles,words.art.street,'#f9dfa9')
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
 title(words.art.phone,words.art.capture,'#eefaff')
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
  const x1=x+u,y1=y+v,dx=v*.119,dy=u*.119
  g.fillStyle=fade(x,y,x1,y1,'#6d6d6d','#fff')
  g.beginPath()
  g.moveTo(x,y)
  g.quadraticCurveTo(x+.42*u-dx,y+.32*v+dy,x1,y1)
  g.quadraticCurveTo(x+.31*u+dx,y+.72*v-dy,x,y)
  g.fill()
 }
 for(let j=0;j<9;j++){
  const angle=j*2.4
  const dx=125*cos(angle),dy=-187-107*sin(angle)
  const cy=h-j*20
  g.beginPath();g.moveTo(w/2,h)
  g.lineTo(w/2,cy);g.lineTo(w/2+dx,cy+dy*.85);g.stroke()
  for(let k=1;k<=12;k++){
   const u=w/2+dx*k/14,v=cy+dy*.85*k/14
   const a=sin(angle+k)*.844+dx*.0058
   leaf(u,v,sin(a)*80,-59*cos(a)-21*sin(j*17+k))
  }
 }
 store(7)
 function bottle(x,y,size,index){
  const base=['#ab5240','#e1c4a3','#392728','#d18e82','#fdd196'][index%5]
  const top=y-size
  rect(x-9,top,18,size,fade(x-9,top,x+9,top,base,'#f8dbbc',base,'#231717'))
  rect(x-5,top-9,10,9,fade(x-5,0,x+4,0,'#815d31','#ffedb2','#967456'))
  rect(x-7,top+size*.38,14,11,'#fae9da')
  rect(x-4,top+size*.52,8,1,'#3b302b')
 }
 function rack(y){
  rect(0,y,w,18,fade(0,y,0,y+18,'#ffc575','#fff3d1','#a86d44','#311c13'))
 }
 rect(0,0,w,h,'#4c2923')
 for(let i=0;i<6;i++){
  const y=85+i*85
  rect(0,y-86,w,86,fade(0,y-86,0,y,'#ffe7b5','#995f4c','#492621','#ac8270'))
  for(let j=0;j<16;j++)bottle(j*24+13,y-13,39+12*cos(i*12+Math.floor(j/4)*31),i+Math.floor(j/4))
  rack(y-15)
 }
 store(8)

 rect(0,0,w,h,fade(0,0,0,h,'#693927','#b69f89','#2a201b','#8d6951'))
 for(let i=0;i<2;i++){
  const y=256*i
  rack(y);rect(0,y+39,w,5,gold)
  for(let j=0;j<12;j++){
   const x=j*32
   const col=['#bb7844','#cfc5b7','#5b727f','#eee6d8','#3d2d33','#ad5549'][i*3+Math.floor(j/4)]
   poly('#281c15',x,y+73,x+35,y+42,x+55,y+73)
   rect(x+34,y+38,3,15,'#cbb894')
   poly(fade(x,0,x+43,0,'#211814',col,'#402f2a',col),x,y+68,x+33,y+54,
    x+52,y+72,x+68,y+200,x+39,y+197,x+45,y+230,x+2,y+227)
   poly('#251c1866',x+33,y+58,x+19,y+126,x+9,y+75)
  }
 }
 rack(493)
 store(9)

 rect(0,0,w,h,fade(0,0,w,h,'#0e2027','#293438','#1d1212'))
 for(let i=0;i<3;i++){
  const y=40+163*i
  for(let j=0;j<3;j++){
   const x=j*128+64
   poly(fade(x-53,0,x+54,0,'#8e806e','#eee6d7','#c5b9a1'),x-25,y,x+25,y,x+54,y+39,x+34,y+103,x-34,y+103,x-54,y+39)
   g.beginPath();g.ellipse(x,y+3,29,61,0,0,PI)
   g.strokeStyle='#a1712f';g.lineWidth=3;g.stroke()
   oval(x,y+64,6,10,'#845324')
   oval(x,y+62,5,8,j%2?'#186644':'#9b251f')
   rect(x-42,y+103,84,6,gold)
  }
  rack(y+119)
 }
 store(10)

 rect(0,0,w,h,'#e4ded2')
 for(let i=0;i<4;i++){
  const y=i*128
  rect(0,y,w,103,fade(0,y,0,y+113,'#646062','#edeae6','#868184'))
  for(let j=0;j<5;j++){
   const x=j*76+12
   rect(x,y+18,47,86,'#0e0d14')
   rect(x+4,y+22,39,76,fade(x+4,y+22,x+39,y+98,'#080824',i%2?'#267388':'#da807e','#74cfe3'))
   rect(x+18,y+22,14,4,'#100f1b')
  }
  rack(y+109)
 }
 store(11)

 // The bowls on the counter use the same central crops as the menu.
 function dish(i,x,y){
  if(i===3){
   oval(x+8,y+4,38,39,'#72371c')
   g.strokeStyle='#d4ac7c'
   g.lineWidth=7
   g.beginPath();g.ellipse(x+34,y+2,11,17,0,0,PI*2);g.stroke()
   oval(x-1,y,34,38,fade(x-34,y,x+34,y,'#b2885e','#fff1b9','#b47d52'))
   oval(x-1,y,29,32,'#4b290f')
   oval(x-2,y-2,27,30,fade(x-26,y-22,x+21,y+24,'#8b4210','#da8425','#864719'))
   for(let j=0;j<4;j++)oval(x-12+7*j,y-14+5*j,4,12,j%2?'#3e4621':'#544d14',j*1.92)
   return
  }
  oval(x+1,y+4,58,47,'#602210')
  oval(x,y,58,47,fade(x-20,y-38,x+23,y+38,'#fffcec','#d8b888','#f6eacf'))
  oval(x,y,53,42,'#d9c699')
  oval(x,y,51,40,i===0?'#bb8d51':i===1?'#ad3511':'#99623d')
  if(i===0){
   for(let j=0;j<9;j++){
    const a=j*PI*.25,u=x+(j?34*cos(a):0),v=y+(j?24*sin(a):0)
    oval(u,v+3,15,8,'#945527',a)
    oval(u,v,15,9,fade(u-7,v-7,u+7,v+7,'#fff6dc','#efbc6b'),a)
    for(let k=-2;k<3;k++)oval(u+4*k*cos(a),v+4*k*sin(a),1,4,'#daa968',a+.22*k)
   }
  }else if(i===1){
   for(let j=0;j<34;j++){
    const a=j*1.76
    g.strokeStyle=j%3?'#f5b956':'#ffd28e'
    g.lineWidth=1+j%4
    g.beginPath();g.moveTo(x+40*cos(a),y+32*sin(a))
    g.bezierCurveTo(x+48*cos(j),y+45*sin(j),x-34*sin(j),y-45*cos(j),x+36*cos(a+2),y+31*sin(a+2))
    g.stroke()
   }
  }else{
   for(let j=0;j<51;j++){
    const r=5.84*Math.sqrt(j),a=j*2.4
    const u=x+r*cos(a),v=y+.76*r*sin(a)
    rect(u-4,v-3,10,8,j%6?'#ebcd94':'#653825')
    rect(u-4,v-3,8,2,'#ffeeaf')
   }
  }
  for(let j=0;j<31;j++){
   const a=j*2.4
   oval(x+38*cos(a)*sin(j+1),y+24*sin(a),j%2?3:2,2,j%3?'#4f712f':'#ad230a',j)
  }
 }
 rect(0,0,w,h,'#2e130a')
 for(let i=0;i<4;i++){
  const y=i*128
  rect(2,y+5,w-4,118,fade(0,0,w,0,'#63190c','#ae3a17','#c56025'))
  rect(9,y+11,w-18,1,'#e9ad68');rect(9,y+116,w-18,1,'#e9ad68')
  dish(i,82,y+64)
  type(g,[words.dumpling,words.noodle,words.paomo,words.drinks][i],246,y+57,149,39,'#ffedc9',1)
  type(g,words.art.menu,246,y+93,114,13,'#dda05f',2)
 }
 store(12)

 rect(0,0,w,h,fade(0,0,0,h,'#efe2ca','#faeacb','#c49f6a'))
 oval(225,134,51,51,'#c9593c')
 for(let i=0;i<15;i++){
  const y=201+i*22
  for(let j=0;j<64;j++){
   const t=y+54*cos(i*4.23+j*.117)+19*sin(i*8.5+j*.63)
   poly('rgba('+[139-i*8,152-i*9,135-i*8,.81]+')',j*6-39,h,j*6,t,j*6+45,h)
  }
 }
 type(g,words.hills,89,101,108,49,'#554132',1)
 rect(69,151,46,12,'#b83928')
 store(13)

 // The arc over the bridge is the only landscape lightbox.
 g.save()
 g.scale(.5,1)
 rect(0,0,768,h,fade(0,0,768,h,'#061620','#38505e','#254250','#081a26'))
 function coat(x,y,right){
  g.save()
  g.translate(x,y)
  if(right)g.scale(-1,1)
  const wool=fade(-97,0,88,0,'#060d16','#1b2533','#121e29','#030a11')
  const satin=fade(-64,0,53,0,'#0c1720','#325261','#243747','#0b1823')
  poly('#141720',-74,36,-27,16,27,16,76,37,96,213,70,242,55,128,106,473,-125,473,-57,139,-71,241,-101,216)
  poly(wool,-67,38,-27,15,25,16,69,39,41,162,119,474,-124,474,-48,169)
  poly(satin,-71,39,-43,66,-75,245,-103,220)
  poly(wool,69,39,44,66,73,234,102,207)
  poly('#08121a',-27,17,-22,-5,22,-5,28,17,9,104)
  poly(satin,-41,23,-23,5,15,144,-51,54,-29,54)
  poly(satin,44,23,22,5,-4,161,53,55,28,56)
  for(let j=0;j<9;j++){
   const t=j/8-.5
   poly(j%2?satin:wool,t*106,151,t*207-13,473,t*207+13,473)
  }
  rect(-52,155,101,19,wool)
  rect(-13,154,25,21,'#a3885e')
  rect(-10,157,19,15,'#0c2029')
  for(let j=0;j<3;j++)oval(8,190+28*j,3.2,4,'#827755')
  if(right){
   const silk=fade(-37,0,34,0,'#293645','#9fa5a2','#424e59','#7c827e')
   poly(silk,-32,14,-19,-16,23,3,37,21,21,47,-25,33)
   poly(silk,28,22,14,50,34,224,68,276,43,170)
  }
  g.restore()
 }
 coat(162,57,false)
 coat(607,82,true)
 type(g,words.coats,384,217,158,40,'#e0bc82',1)
 type(g,words.art.coats,384,267,184,13,'#d6c69f',2)
 type(g,words.campaignSub,384,462,146,14,'#bec7be')
 g.restore()
 store(14)
 return artwork=texture(bytes,w,h,n)
}
