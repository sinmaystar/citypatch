import * as T from 'three'
import {paintHome,hardware} from './rooms.js'
import {paintShop} from './interiors.js'

// A bay is one repeat, with independent mipmaps. Window alpha encodes
// reflective / lit area, so steel bars and frames stay opaque at night.
const rooms=['lane','barred','enclosed','apartment','loggia']
export const homes=rooms.length
const kinds=[
  ...rooms,'stairs','utility','campus','timber','avenue',
  'office','metal','ribbon','hotel','warehouse','hall','entry','retail','counter','dining','curio','pastry'
]
const singles=[
  'plaster','brick','stone','roof','tiles','steel','fan','vent','shutter','sunshade',
  'parking','earth','collector','extract','estate','board','post','steelDoor','wheel','guard','bay','stand'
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
  function oval(x,y,w,h,c,glass){
    g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2)
    g.fillStyle=c;g.fill()
    if(glass!==undefined){
      mask.beginPath();mask.ellipse(x,y,w,h,0,0,Math.PI*2)
      mask.fillStyle=glass?'white':'black';mask.fill()
    }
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
  function bricks(){
    const rows=36,cols=11
    const h=256/rows,w=256/cols
    rect(0,0,256,256,'#aea99f')
    for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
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
    oval(20,20,15,15,'#282d2e')
    g.save()
    g.translate(20,20)
    for(let i=0;i<5;i++){
      g.rotate(Math.PI*2/5)
      oval(8,2,6.6,4.1,'#545853')
    }
    g.restore()
    for(let i=0;i<15;i++){
      const u=Math.sqrt(225-(i*2-14)**2)
      rect(20-u,6+i*2,u*2,.7,'#c4c7bc')
    }
    for(let j=6;j<=34;j+=7)rect(j,9,1,22,'#a0a398a8')
    oval(20,20,3.3,3.3,'#6b736f')
    oval(20,20,2.3,2.3,'#a6a8a0')
    rect(37,1,.44,38,'#777973')
    rect(38,1,.45,38,'#f0f1e8')
    for(const u of [2,56])for(const v of [3,36]){
      oval(u,v,.43,.43,'#626160')
      ramp(u-.41,v,.82,5,'#85461f77','#8d4d1e00')
    }
    for(let i=0;i<8;i++)rect(41,23+i*1.5,12,.52,'#55595288')
    rect(40,7,14,4,'#426175')
    rect(40,13,9,2,'#a34e37')
    rect(59,0,2,40,'#888d84')
    rect(-1,39,62,2,'#676b64')
    rect(6,40,5,4,'#474743');rect(46,40,5,4,'#474743')
    g.restore()
  }
  return {g,mask,rect,ramp,frame,oval,shadow,ledge,streaks,glass,bricks,condenser,random}
}

function finish(kind,t){
  const {g,rect,ramp,oval,frame,shadow,streaks,bricks,condenser,random}=t
  rect(0,0,256,256,'#f0eee8')
  if(kind==='plaster'){
    for(let j=0;j<9;j++){
      const y=random()*256
      oval(random()*256,y,random()*63,random()*23,'#583d2208')
      streaks(random()*256,y,50,25)
    }
  }else if(kind==='brick')bricks()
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
  }else if(kind==='collector'){
    for(let i=0;i<16;i++){
      ramp(16*i,0,16,256,'#405469','#182332',true)
      rect(16*i+5,0,2,256,'#7997a3')
    }
    frame(128,128,251,251,'#aea69e',6)
  }else if(kind==='extract'){
    rect(0,0,256,256,'#a9a69d')
    rect(6,5,244,246,'#efede3')
    frame(128,128,223,223,'#888881',4)
    for(const x of [19,237])for(const y of [19,237])oval(x,y,4,4,'#565559')
    oval(128,128,114,114,'#b0ada4')
    oval(128,128,105,105,'#35373b')
    for(let i=0;i<8;i++){
      g.save();g.translate(128,128);g.rotate(i*Math.PI/4)
      oval(55,4,44,17,'#777772');g.restore()
    }
    for(let i=12;i<108;i+=8){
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
  }else if(kind==='bay'||kind==='stand'){
    const car=kind==='bay'
    rect(0,0,256,256,car?'#aba9a0':'#9c9a91')
    for(let j=0;j<4;j++){
      const h=j*64
      for(let i=0;i<9;i++){
        const x=i*32+(j%2)*16-32
        rect(x,h,31,63,'#eff1ef12')
        rect(x,h,1,64,'#27222133')
      }
      rect(0,h,256,2,'#27222133')
    }
    if(car){
      frame(128,128,243,236,'#e5e5d8',4)
      for(let i=0;i<22;i++)oval(128,128,127-i*2.1,104-i*1.1,'#15141614')
      for(const x of [57,198])for(const y of [44,212])oval(x,y,23,18,'#151416a9')
    }else{
      for(let i=0;i<5;i++)rect(6+i*60,14,3,215,'#e4ca8a')
      for(let j=0;j<4;j++)for(let i=0;i<14;i++)oval(38+60*j,128,36-i*1.46,119-i*3,'#11131714')
    }
    for(let i=0;i<120;i++)rect(random()*256,random()*256,random()*1.7,random()*3,'#312f2c29')
  }else if(kind==='guard'){
    ramp(0,0,256,256,'#1a2228','#6b665a',false,true)
    ramp(22,35,143,95,'#6a6860','#353d40',false,true)
    for(let i=0;i<3;i++)rect(29+i*41,43,36,78,'#b4aa8d',true)
    for(let j=0;j<6;j++){
      const h=45+j*12
      rect(169,h,84,9,'#b8beb9',true)
      shadow(169,h+9,84,8,0)
    }
    ramp(0,166,256,90,'#706253','#3b3733',false,true)
    rect(37,107,64,72,'#212931',false)
    frame(69,143,61,69,'#454c50',2)
    rect(62,177,13,16,'#181c1e',false)
    rect(43,193,52,5,'#15181c',false)
    for(let i=0;i<7;i++)rect(145,188+i*4,44+random()*8,4,i%2?'#b0ac9d':'#dfd9cb',true)
    ramp(197,131,21,76,'#a7b6b2','#425451',true,true)
    rect(198,127,19,9,'#242928',false)
    rect(0,222,256,34,'#30292591',false)
    shadow(0,0,256,35)
  }else if(kind==='wheel'){
    rect(0,0,256,256,'#17191c')
    oval(128,128,113,113,'#25282b')
    oval(128,128,85,85,'#abaeb1')
    oval(128,128,78,78,'#363b3e')
    for(let i=0;i<10;i++){
      g.save();g.translate(128,128);g.rotate(i*Math.PI*.2)
      ramp(11,-6,71,12,'#e7e6e2','#898989')
      oval(20,-8,4,4,'#151612')
      g.restore()
    }
    oval(128,128,22,22,'#b3babd')
    oval(128,128,11,11,'#46494d')
  }else hardware(kind,t)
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
    const a=hotel?22:26
    if(hotel){
      rect(0,118,256,1.3,'#524f442b')
      rect(0,0,1.5,256,'#66645844')
      rect(a-4,0,264-2*a,256,'#70736d')
    }else{
      rect(14,0,228,256,'#968a80')
      rect(21,0,214,256,'#766b61')
      ramp(0,0,15,256,'#f0ece3','#dedacb',true)
      rect(241,0,15,256,'#f5f6f2')
      rect(13,0,3,256,'#888783')
      rect(238,0,4,256,'#fffdf3')
      rect(15,214,227,6,'#d6c4b4')
    }
    glass(a,hotel?18:35,256-2*a,hotel?203:158,hotel?2:4,3,true)
    if(!hotel)ledge(a,79,256-2*a,4,'#abaeac')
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
    if(wood)bricks()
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
  paintHome(kind,variant,t)
}

export function atlas(compact=false){
  const size=compact?160:224,depth=(varied+homes)*4+singles.length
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
    const j=i-homes*4
    const kind=i<homes*8?rooms[i>>3]:j<varied*4?kinds[j>>2]:singles[j-varied*4]
    mask.fillStyle='black';mask.fillRect(0,0,256,256)
    if(i<homes*8)paintHome(kind,i%8,t)
    else if(j>=varied*4)finish(kind,t)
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
