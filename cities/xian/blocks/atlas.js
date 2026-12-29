import * as T from 'three'
import {paintShop} from './interiors.js'

// A bay is one repeat, with independent mipmaps. Window alpha encodes
// reflective / lit area, so steel bars and frames stay opaque at night.
const kinds=[
  'lane','barred','enclosed','apartment','loggia','campus','timber','avenue',
  'office','metal','ribbon','hotel','warehouse','hall','entry','retail','counter','dining','curio','pastry'
]
const singles=[
  'plaster','brick','stone','roof','tiles','steel','fan','vent','shutter','sunshade',
  'parking','earth','stairs','collector','extract'
]
export const BAY=Object.fromEntries([...kinds,...singles].map((k,i)=>[k,i]))
export const varied=kinds.length

function tools(g,mask){
  let n=39387
  function random(){n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
  function rect(x,y,w,h,c,glass){
    g.fillStyle=c;g.fillRect(x,y,w,h)
    if(glass!==undefined){
      mask.fillStyle=glass?'white':'black'
      mask.fillRect(x,y,w,h)
    }
  }
  function ramp(x,y,w,h,a,b,cross=false,glass){
    const t=g.createLinearGradient(x,y,x+(cross?w:0),y+(cross?0:h))
    t.addColorStop(0,a);t.addColorStop(1,b)
    rect(x,y,w,h,t,glass)
  }
  function frame(x,y,w,h,color,width=1){
    x-=w/2;y-=h/2
    g.lineWidth=mask.lineWidth=width
    g.strokeStyle=color;g.strokeRect(x,y,w,h)
    mask.strokeStyle='black';mask.strokeRect(x,y,w,h)
  }
  function oval(x,y,w,h,c){
    g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2)
    g.fillStyle=c;g.fill()
  }
  function shadow(x,y,w,h,pad=4){
    ramp(x-pad,y,w+pad*2,h,'#150b02ac','#1d100200')
  }
  function ledge(x,y,w,h,c){
    shadow(x,y+h,w,h*2.4)
    rect(x,y,w,h,c,false);rect(x,y,w,1.3,'#fff9')
    rect(x,y+h-2,w,2,'#1a120e7c')
  }
  function streaks(x,y,w,h){
    for(let i=0;i<17;i++){
      const u=x+random()*w
      ramp(u,y,.6+random()*4,h*random(),'#341b0a26','#51352200')
    }
  }
  function glass(x,y,w,h,n,thick=3,office=false){
    const pitch=w/n
    rect(x-3,y-3,w+6,h+6,'#211e1d')
    for(let i=0;i<n;i++){
      const a=x+i*pitch,b=pitch+.5,light=random(),curtain=random()
      const head=office?light<.5?'#617c8e':'#526b82':light<.43?'#405055':'#48606c'
      ramp(a,y,b,h,head,office?'#233a48':'#12191e',false,true)
      if(curtain>.75){
        const l=h*(.2+random()*.74)
        rect(a,y,b,l,'#c7bba873')
        for(let v=y;v<y+l;v+=3.4)rect(a,v,b,1,'#14243165')
        rect(a,y+l,b,1.6,'#18130f7d')
      }else if(!office&&curtain<.49){
        const width=b*(.23+random()*.77),left=light>.5?a:a+b-width
        const fabric=['#c69d87a1','#d9c9aa92','#94aca9b2','#d8d3c695'][Math.floor(random()*4)]
        for(let j=0;j<width;j+=5.3)ramp(left+j,y,5.4,h,'#223a451c',fabric,true)
      }
      shadow(a,y,b,h*.155,0)
      ramp(a,y,b*.15,h,'#15121059','#19222800',true)
      rect(a,y,thick,h,'#263034',false)
      rect(a+thick,y,1.12,h,'#b6b8ab',false)
    }
    frame(x+w/2,y+h/2,w,h,'#343736',thick+1)
    frame(x+w/2,y+h/2,w+3,h+3,'#b9b9ad',1.45)
  }
  function bricks(dark){
    const h=7.12,w=23.28
    rect(0,0,256,256,dark?'#aea99f':'#bcb5aa')
    for(let j=0;j<36;j++)for(let i=-1;i<11;i++){
      const x=(i+j%2*.5)*w,y=j*h
      const v=Math.floor(157+random()*61)
      rect(x,y,w-.96,h-.99,'rgb('+v+','+(v-6)+','+(v-11)+')')
      rect(x,y,w-.96,.84,'#1d130a56')
      rect(x+.9,y+h-1.91,w-.5,.78,'#fff5')
    }
  }
  function condenser(x,y,size=1){
    g.save();g.translate(x,y);g.scale(size,size)
    shadow(0,36,59,17)
    ramp(-1,0,62,40,'#e5e4d9','#aaab9f')
    rect(0,1,58,1,'#fff')
    oval(20,20,16,16,'#778087')
    oval(20,20,15,15,'#30383a')
    for(let i=0;i<15;i++){
      const u=Math.sqrt(225-(i*2-14)**2)
      rect(20-u,6+i*2,u*2,.7,'#c4c7bc')
    }
    for(let j=6;j<=34;j+=7)rect(j,9,1,22,'#a0a398a8')
    oval(20,20,3.3,3.3,'#6b736f')
    rect(40,7,14,4,'#426175')
    rect(40,13,9,2,'#a34e37')
    rect(59,0,2,40,'#888d84')
    rect(-1,39,62,2,'#676b64')
    rect(6,40,5,4,'#474743');rect(46,40,5,4,'#474743')
    g.restore()
  }
  return {g,mask,rect,ramp,frame,oval,shadow,ledge,streaks,glass,bricks,condenser,random}
}

function finish(kind,{g,rect,ramp,oval,frame,shadow,streaks,bricks,condenser,random}){
  rect(0,0,256,256,'#f0eee8')
  if(kind==='plaster'){
    for(let j=0;j<9;j++){
      const y=random()*256
      oval(random()*256,y,random()*63,random()*23,'#583d2208')
      streaks(random()*256,y,50,25)
    }
  }else if(kind==='brick')bricks(true)
  else if(kind==='stone'||kind==='roof'){
    const dy=kind==='stone'?32:64
    for(let y=0;y<256;y+=dy)for(let x=0;x<256;x+=64){
      rect(x,y,64,dy,'rgba(62,54,43,'+random()*.116+')')
      rect(x,y,64,1.42,'#433d3377');rect(x,y,1.42,dy,'#44362a75')
      rect(x,y+1.42,64,1.1,'#fffe')
    }
    if(kind==='roof'){
      for(let i=0;i<14;i++)oval(random()*256,random()*256,random()*28,random()*24,'#271d1614')
      for(let j=0;j<3;j++){
        const x=random()*256
        rect(x,0,2.1,256,'#55453359')
        rect(x+2,0,.96,256,'#faf3e2b0')
      }
    }
  }else if(kind==='tiles'){
    for(let x=0;x<256;x+=16){
      ramp(x,0,10,256,'#a09d9c','#dcdad4',true)
      ramp(x+10,0,3,256,'#8e8f88','#fcf9ef',true)
      ramp(x+13,0,3,256,'#e1e0da','#514f4a',true)
      for(let y=0;y<256;y+=16){
        shadow(x,y,16,3.6,0)
        rect(x,y,16,16,'rgba(54,41,27,'+random()*.166+')')
        rect(x,y+15,16,1,'#fff6')
      }
    }
  }else if(kind==='steel'){
    for(let x=0;x<256;x+=16){
      rect(x,0,2.7,256,'#797b7c')
      rect(x+3,0,3,256,'#bbb9b4')
      for(let y=2;y<256;y+=128)oval(x+5,y,1.1,1,'#514f50')
    }
    rect(0,0,256,2.2,'#43352c99');streaks(0,2,256,155)
  }else if(kind==='fan'){
    g.save();g.scale(4.185,6.24);condenser(1,0);g.restore()
  }else if(kind==='vent'||kind==='shutter'){
    const step=kind==='vent'?11:6
    for(let y=0;y<256;y+=step){
      ramp(0,y,256,step,kind==='vent'?'#1e2120':'#7b7b74','#d0cec6')
      rect(0,y,256,1.6,'#494944')
    }
    frame(128,128,250,250,'#d3d4c7',6)
    streaks(0,0,256,256)
  }else if(kind==='sunshade'){
    for(let x=0;x<256;x+=32){
      rect(x,0,15,256,'#2c130f82')
      rect(x+15,0,2,256,'#a75131bd')
    }
    shadow(0,0,256,60)
    rect(0,244,256,5,'#fff9')
  }else if(kind==='stairs'){
    rect(19,0,219,256,'#c2beb1')
    for(let y=0;y<256;y+=64){
      rect(19,y,219,2.2,'#6d6961')
      rect(19,y+2,219,1.5,'#eee6dc')
    }
    rect(44,31,164,131,'#4a4a46')
    for(let i=0;i<2;i++){
      ramp(51+78*i,39,72,117,'#86959c','#4e585a')
      rect(53+78*i,41,1.75,112,'#d0d1ce')
    }
    rect(51,79,149,4,'#414446')
    shadow(38,162,173,28)
    streaks(48,162,145,86)
  }else if(kind==='collector'){
    for(let i=0;i<16;i++){
      ramp(16*i,0,16,256,'#405469','#182332',true)
      rect(16*i+5,0,2,256,'#7997a3')
    }
    frame(128,128,251,251,'#aea69e',6)
  }else if(kind==='extract'){
    oval(128,128,117,117,'#404347')
    for(let i=0;i<8;i++){
      g.save();g.translate(128,128);g.rotate(i*Math.PI/4)
      oval(61,4,48,19,'#868681');g.restore()
    }
    for(let i=12;i<120;i+=8){
      g.beginPath();g.arc(128,128,i,0,Math.PI*2)
      g.lineWidth=2;g.strokeStyle='#363a3a';g.stroke()
    }
    oval(128,128,18,18,'#bab8b1')
  }else if(kind==='parking'){
    ramp(0,23,256,168,'#1b1916','#524d49')
    for(let y=115;y<187;y+=12){
      rect(0,y,256,4,'#292723')
      rect(0,y,256,2,'#a7a399')
    }
    rect(0,0,17,256,'#f3f0e6')
    rect(16,23,4,168,'#a19e96')
    streaks(0,191,256,65)
    shadow(0,0,256,73)
  }else if(kind==='earth'){
    rect(0,0,256,256,'#ebdcc4')
    for(let j=0;j<12;j++){
      const y=j*21.33
      for(let i=0;i<12;i++){
        const u=random()*256
        oval(u,y+random()*16,random()*48,random()*4,'#68452616')
        rect(u,y+random()*10,random()*4,random()*3,'#59381652')
      }
      rect(0,y,256,1.64,'#75472d39')
      streaks(random()*217,y,39,24)
    }
  }
}

function upper(kind,variant,t){
  const {rect,ramp,frame,oval,ledge,shadow,streaks,bricks,glass,condenser,random}=t
  rect(0,0,256,256,'#efebe3')
  if(kind==='metal'){
    ramp(0,0,256,256,'#465762','#8e989d')
    glass(22,7,204,236,2,3,true)
    for(const u of [0,114,241]){
      ramp(u,0,14,256,'#c9cecf','#4b5357',true,false)
      rect(u+1,0,1,256,'#edf1ec',false)
      rect(u+13,0,3,256,'#272c33',false)
    }
    ledge(14,184,100,5,'#5c696f')
    return
  }
  if(kind==='ribbon'){
    rect(0,0,256,256,'#cfceca')
    glass(0,23,256,164,3,2,true)
    ledge(0,187,256,6,'#eee9dd')
    rect(0,201,256,13,'#707576',false)
    rect(0,0,256,5,'#746f6a',false)
    rect(0,193,2,64,'#66645b',false)
    return
  }
  if(kind==='office'){
    const w=128
    for(let i=0;i<2;i++){
      const x=i*w
      ramp(x,0,w,256,'#516576','#1f374a')
      glass(x+1,18,w-2,187,1,2,true)
      rect(x,0,3,256,'#273235',false)
      rect(x+3,0,2,256,'#b2b6b5',false)
      rect(x,205,w,2,'#828b8f',false)
      rect(x,208,w,1.8,'#181f21',false)
    }
    return
  }
  if(kind==='hotel'||kind==='campus'){
    const hotel=kind==='hotel'
    const a=hotel?22:8
    if(hotel){
      rect(0,118,256,1.3,'#524f442b')
      rect(0,0,1.5,256,'#66645844')
      rect(a-4,0,264-2*a,256,'#70736d')
    }
    glass(a,hotel?18:42,256-2*a,hotel?203:151,hotel?2:5,3,true)
    if(!hotel)ledge(a,86,256-2*a,4,'#abaeac')
    ledge(a-4,hotel?222:194,264-2*a,7,'#d8d5ce')
    shadow(0,0,256,22)
    if(!hotel&&variant===1)condenser(181,203,.95)
    return
  }
  if(kind==='warehouse'){
    for(let x=0;x<256;x+=16){
      rect(x,0,3,256,'#878c8a');rect(x+4,0,1.4,256,'#fff')
    }
    glass(1,32,254,64,5,3,true)
    ledge(0,99,256,6,'#818787')
    streaks(0,103,256,145)
    return
  }
  if(kind==='timber'||kind==='avenue'){
    const wood=kind==='timber'
    const lacquer=wood?'#62372b':'#7b453c'
    if(wood)bricks(true)
    rect(13,0,230,256,wood?'#513e32':'#835752')
    glass(22,31,212,147,4,3)
    ledge(21,66,214,5,lacquer)
    if(wood){
      for(let j=0;j<4;j++){
        const x=26+j*52.4
        frame(x+24,49,42,26,'#563827',3)
        frame(x+24,49,25,13,'#986e4f',1.68)
        rect(x+23,34,2,31,'#442a21',false)
        rect(x+4,48,41,2,'#442a21',false)
        rect(x+23,66,2,111,'#4b251e',false)
      }
    }
    ledge(15,177,226,10,'#7f4834')
    for(let i=0;i<7;i++){
      const x=20+i*31
      frame(x+15,211,27,39,'#301c17',2.7)
      frame(x+16,211,18,31,'#b28a657f',1.5)
    }
    for(const x of [5,237]){
      ramp(x,0,16,256,lacquer,'#301a17',true)
      rect(x+3,0,2,256,'#fad7ac3f')
    }
    ledge(0,230,256,8,'#452319')
    shadow(0,0,256,71)
    return
  }
  const loggia=kind==='loggia',high=kind==='apartment',enclosed=kind==='enclosed'
  if(kind==='barred')bricks(false)
  if(enclosed||loggia){
    rect(10,0,236,256,loggia?'#a5a5a1':'#d0c8bb')
    glass(13,13,230,loggia?212:185,loggia?4:5,2.8)
    ledge(12,52,232,5,'#b6b3aa')
    ledge(9,149,238,5,'#bbb6a4')
    for(let i=0;i<9;i++)rect(20+i*26,155,1.7,66,'#363d3d',false)
    if(variant===2||variant===3){
      for(let i=0;i<=3;i++){
        const x=21+random()*165
        rect(x,149,17+random()*19,21+random()*26,['#a39b8a','#747980','#735354','#47585a'][i],false)
        rect(x+3,154,1,21,'#261e1952')
      }
    }
    ledge(0,loggia?224:199,256,10,'#d2c9ba')
    shadow(0,0,256,44)
    if(enclosed&&variant%2===0)condenser(154,214,.8)
    return
  }
  if(high){
    rect(121,0,1,256,'#624c3c33')
    rect(0,96,256,1,'#634d4230')
    rect(11,0,45,256,'#6f6560')
    for(let y=8;y<251;y+=5){
      rect(15,y,37,2,'#393833')
      rect(15,y+2,37,1,'#a4a199')
    }
    glass(67,34,171,174,3,3.6)
    ledge(66,82,173,5,'#63615c')
    ledge(62,207,181,8,'#c6bfaf')
    streaks(67,214,151,42)
    return
  }
  shadow(0,0,256,19)
  const x=kind==='barred'?46:44,y=47,w=154,h=134
  glass(x,y,w,h,3,3.4)
  ledge(x-1,y+36,w+2,5,'#898982')
  ledge(x-5,y+h+1,w+10,6,'#d9d5cf')
  streaks(x-6,y+h+8,w+13,63)
  if(kind==='barred'||variant===1){
    frame(x+w/2,y+h/2,w+6,h+8,'#53534d',4)
    for(let j=0;j<13;j++){
      const u=x+4+j*12.35
      rect(u,y,1.7,h,'#292823',false)
      rect(u+1.7,y,1.3,h,'#afafa5',false)
    }
    for(let j=0;j<3;j++)rect(x,y+j*64+3,w,3.4,'#615e5b',false)
  }
  if(variant!==2){
    const u=variant===0?114:58
    rect(u+48,188,3,21,'#8e887e')
    condenser(u,196,1.12)
  }
  if(variant===3){
    rect(227,0,9,256,'#342c264a')
    ramp(224,0,7.3,256,'#f0ede1','#867f7a',true)
    for(const y of [46,189])rect(223,y,10,3,'#6b6359')
  }
}

export function atlas(compact=false){
  const size=compact?160:224,depth=varied*4+singles.length
  const pixels=new Uint8Array(size*size*4*depth)
  function context(){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=size
    const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
    ctx.scale(size/256,size/256)
    return ctx
  }
  const g=context(),mask=context(),t=tools(g,mask)
  for(let i=0;i<depth;i++){
    const kind=i<varied*4?kinds[i>>2]:singles[i-varied*4]
    mask.fillStyle='black';mask.fillRect(0,0,256,256)
    if(i>=varied*4)finish(kind,t)
    else if(BAY[kind]>=BAY.hall)paintShop(kind,i%4,t)
    else upper(kind,i%4,t)
    const rgba=g.getImageData(0,0,size,size).data
    const windows=mask.getImageData(0,0,size,size).data
    for(let j=0;j<windows.length;j+=4)rgba[j+3]=windows[j]
    pixels.set(rgba,i*rgba.length)
  }
  const map=new T.DataArrayTexture(pixels,size,size,depth)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  return map
}
