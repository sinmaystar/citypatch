import * as T from 'three'
import {random} from '../../../src/engine/sampling.js'
import {paint} from '../heritage/finishes.js'
import {westPaper,streetArt} from './west/art.js'
import {guangjiPaper,lettering} from './guangji/lettering.js'
import {columns,cardHeight} from './patterns.js'
import text from './trades.json' with {type:'json'}

const {PI,cos,sin,floor}=Math
const size=320
const plates=[...text.dishes.keys(),...text.nearby.map(entry=>entry[3])]
let boards
export async function prepareSigns(url){
  const image=new Image()
  image.src=url
  await image.decode()
  boards=image
}
const labels=[text.gate,text.wood,text.arch,text.phoenix,text.tower,text.cash,text.collect,text.seats]
const layer=plates.length+1
export function tablet(name){
  return paint(0xffffff,1.54,layer+labels.indexOf(name),.33)
}
const base=layer+labels.length
export const paper={
  window:base,carving:base+3,shutter:base+4,brick:base+5,canvas:base+6,
  eave:base+7,diamond:base+8,sill:base+9,coffer:base+10,rug:base+11,plank:base+12,brews:base+13,pastry:base+14,kitchen:base+15,steam:base+16,store:base+17,
  cutout:base+18,batik:base+19,fan:base+20,opera:base+21,seal:base+22,street:base+23
}

export const west=westPaper(paper.street+Object.keys(text.streets).length)

export const guangji=guangjiPaper(west.layers)

function prints(){
  const bytes=new Uint8Array(size*size*4*guangji.layers)
  const e=document.createElement('canvas')
  e.width=e.height=size
  const g=e.getContext('2d',{willReadFrequently:true})
  const rand=random(2421)
  function rect(color,x=0,y=0,w=size,h=size){
    g.fillStyle=color
    g.fillRect(x,y,w,h)
  }
  function disc(color,x,y,w,h=w){
    g.fillStyle=color
    g.beginPath()
    g.ellipse(x,y,w,h,0,0,PI*2)
    g.fill()
  }
  function line(color,w,...p){
    g.beginPath()
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
    g.lineWidth=w
    g.strokeStyle=color
    g.stroke()
  }
  function frame(color,x,y,w,h,r=0,stroke=1){
    g.beginPath()
    g.roundRect(x,y,w,h,r)
    g.lineWidth=stroke
    g.strokeStyle=color
    g.stroke()
  }
  function mark(s,c,x,y,w,h,serif=true){
    g.save()
    g.translate(x+w/2,y+h/2)
    g.scale(w/(80*s.length),h/80)
    g.font='bold 76px '+(serif?'"Noto Serif CJK SC",serif':'"Noto Sans CJK SC",sans-serif')
    g.fillStyle=c
    g.textAlign='center'
    g.textBaseline='middle'
    g.fillText(s,0,0)
    g.restore()
  }
  function star(x,y,r,color,base){
    for(let i=0;i<8;i++){
      const a=i*PI/4
      disc(color,x+r*.72*cos(a),y+r*.72*sin(a),r*.25)
      disc(base,x+r*.8*cos(a),y+r*.8*sin(a),r*.12)
    }
    disc(color,x,y,r*.46)
    disc(base,x,y,r*.29)
    disc(color,x,y,r*.12)
  }
  function store(i,amount=12){
    const p=g.getImageData(0,0,size,size).data
    if(amount)for(let j=0;j<p.length;j+=4){
      const n=(rand()-.6)*amount
      p[j]+=n;p[j+1]+=n;p[j+2]+=n
    }
    bytes.set(p,i*size*size*4)
    g.clearRect(0,0,size,size)
  }
  rect('#fff')
  store(0,0)
  for(const [i,k] of plates.entries()){
    const [dish,side,small,kind,price]=text.dishes[k]
    const food=!['house','craft'].includes(kind)
    const left=(i%columns)*size,top=floor(i/columns)*cardHeight
    g.drawImage(boards,left,top,size,72,0,0,size,72)
    g.save()
    g.translate(0,size)
    g.rotate(-PI/2)
    g.drawImage(boards,left,top+76,248,102,0,0,248,102)
    g.restore()
    rect(i%2?'#edddb1':'#ffefde',102,72,218,84)
    mark(dish,i%3?'#8f2114':'#155032',118,86,186,50,false)
    rect('#4f2e21',102,156,218,164)
    const tint=i%3?'#fff2d5':'#eee8db'
    rect(tint,107,161,208,154)
    frame('#9b3c22',111,165,200,146,3,1.8)
    if(food){
      mark(text.menu,'#8b1d15',165,175,88,22)
      line('#9d5137',1.8,122,205,298,205)
      for(const [j,n] of [dish,side,small].entries()){
        const y=213+31*j
        mark(n,'#34281d',122,y,Math.min(n.length*27,121),24,false)
        if(!j)mark(price+text.yuan,'#9a2314',247,y,49,21)
      }
    }else if(kind==='craft'){
      const dye=k%2?'#942616':'#254439'
      frame(dye,116,171,190,134,8,1.67)
      mark(dish,dye,139,185,141,38)
      for(const x of [146,211,276])star(x,263,x===211?31:17,dye,tint)
    }else mark(dish,'#333231',127,206,165,48)
    store(i+1)
  }
  for(const [i,s] of labels.entries()){
    const ink=i===2?'#463b2b':'#f2ca63',bg=i===2?'#c1b09a':i>4?'#721f14':'#0c2d33'
    rect(bg)
    frame(ink,8,11,304,298,2,3)
    if(i<5)for(const x of [0,320])for(const y of [0,320]){
      rect(ink,x===0?4:285,y===0?19:297,31,4)
      rect(ink,x===0?14:303,y===0?8:272,3,40)
    }
    if(i<5)for(let k=0;k<7;k++)for(const y of [34,286]){
      star(42+39*k,y,13,ink,bg)
    }
    mark(s,'#170900',30,69,266,202)
    mark(s,ink,27,64,266,202)
    store(layer+i,17)
  }
  for(let i=0;i<3;i++){
    rect('#1b130d')
    for(let j=0;j<5;j++){
      const y=j*64
      rect('#643f2b',0,y,320,5)
      rect('#ae875a',0,y,320,1)
      const grad=g.createLinearGradient(0,y,0,y+64)
      grad.addColorStop(0,'#100c0b')
      grad.addColorStop(1,i===1?'#704833':'#453525')
      rect(grad,0,y+5,320,59)
      if(i===0||i===1&&j<2){
        const n=10+floor(rand()*8)
        for(let k=0;k<n;k++){
          const x=k*320/n+2,w=320/n-5,h=21+rand()*21
          const col=['#a03017','#f9d972','#dbd4ad','#236b56','#c16027','#55677a','#8d9175'][floor(rand()*7)]
          rect(col,x,y+64-h,w,h)
          rect('#fff4',x,y+64-h,2,h)
          rect('#20120d70',x+w-3,y+64-h,3,h)
          rect('#f4e7c6',x+2,y+70-h,w-5,9)
          rect('#2f1b0f',x+4,y+74-h,w-9,2)
          rect('#3a160980',x,y+61,w,3)
        }
      }else if(i===1){
        for(let k=0;k<8;k++){
          for(let n=0;n<4;n++){
            disc('#bc9770',20+k*40,y+58-n*6,15,5)
            disc('#dbd4b2',20+k*40,y+56-n*6,13,3)
          }
        }
      }else{
        rect('#141f22',0,y+4,320,59)
        if(j===0)for(let n=0;n<4;n++)rect('#ffe0a7',40+n*80,y+13,13,3)
        if(j===3)for(let n=0;n<14;n++)rect('#887769',10+n*23,y+29,13,35)
      }
    }
    store(base+i,14)
  }
  rect('#1b1b17')
  for(let i=-1;i<=10;i++)for(let j=-1;j<=10;j++){
    const x=i*32,y=j*32
    line('#815439',3,x,y+16,x+16,y,x+32,y+16,x+16,y+32,x,y+16)
    frame('#996649',x-6,y-6,12,12,0,2)
  }
  store(paper.carving,14)
  rect('#eee')
  for(let i=0;i<40;i++){
    rect('#887c6c',0,i*8,320,1.6)
    rect('#bdb9ae',0,i*8+1.6,320,2.1)
  }
  store(paper.shutter,21)
  rect('#625c54')
  for(let i=0;i<20;i++){
    for(let j=-1;j<=5;j++){
      const x=(j+i%2*.5)*64,v=floor(197+42*rand())
      rect('rgb('+v+','+v+','+(v-4)+')',x+.5,i*16+.5,63.2,15.1)
      rect('#16100d4f',x+.5,i*16+.5,63,1.4)
    }
  }
  store(paper.brick,35)
  rect('#f2e6cd')
  for(let i=0;i<16;i++){
    rect('#6a432a39',i*20,0,2,320)
    rect('#fffbdf94',i*20+2,0,1,320)
  }
  for(let i=0;i<230;i++)rect('#6a432a15',rand()*320,rand()*320,.7,rand()*80)
  store(paper.canvas,19)
  rect('#2a302d')
  for(let i=0;i<16;i++){
    const x=i*20
    const grad=g.createLinearGradient(x,0,x+20,0)
    for(const [t,l] of [[0,104],[.17,173],[.43,233],[.66,177],[.82,103],[1,74]])grad.addColorStop(t,'rgb('+l+','+l+','+l+')')
    rect(grad,x,0,20,320)
    for(let j=0;j<6;j++)rect('#20181160',x,j*320/6,20,3)
  }
  store(paper.eave,15)
  rect('#dad6c6')
  for(const x of [80,240])for(const y of [80,240]){
    for(let i=0;i<4;i++){
      const a=i*PI/2
      disc('#9b2a13',x+31*cos(a),y+31*sin(a),21,21)
      disc('#ca491b',x+31*cos(a),y+31*sin(a),17,17)
      disc('#fff2cb',x+31*cos(a),y+31*sin(a),5,5)
      disc('#396a53',x+18*cos(a+.785),y+18*sin(a+.785),6,6)
    }
    disc('#e9bf65',x,y,12,12)
  }
  store(paper.diamond,9)
  rect('#442e21')
  for(let i=0;i<9;i++){
    const x=i*36
    rect('#76553c',x,0,3,320)
    rect('#22170d',x+3,0,3,320)
    for(let j=0;j<8;j++)rect('#f0bb861a',x+4+rand()*30,rand()*320,1,160)
  }
  store(paper.sill,27)
  rect('#3f2b20')
  frame('#897254',13,13,294,294,2,13)
  frame('#aa8b56',28,28,264,264,1,4)
  rect('#2c5148',33,33,254,254)
  for(let j=0;j<8;j++){
    const a=j*PI/4
    const x=160+104*cos(a),y=160+104*sin(a)
    line('#c29e62',7,x,y,160+129*cos(a+.391),160+129*sin(a+.391),160+104*cos(a+.785),160+104*sin(a+.785))
    disc('#a07542',x,y,22)
    disc('#202e37',x,y,16)
    disc('#bc9b57',x,y,8)
  }
  disc('#792d20',160,160,82)
  star(160,160,76,'#c4a161','#433224')
  for(const x of [59,261])for(const y of [59,261])star(x,y,23,'#c4a161','#543920')
  store(paper.coffer,25)
  rect('#345a50')
  for(let i=0;i<5;i++)for(let j=0;j<6;j++){
    const x=i*64+32,y=j*53+26
    line('#416056',3,x-31,y,x,y+24,x+31,y,x,y-24,x-31,y)
    star(x,y,14,'#2b5049','#3b594d')
  }
  for(const y of [9,311]){
    rect('#937e53',0,y-4,320,8)
    rect('#6b492e',0,y-1,320,2)
  }
  store(paper.rug,36)
  rect('#473527')
  for(let i=0;i<10;i++){
    const x=i*32,v=Math.floor(rand()*36)
    const p=Math.floor(rand()*300)+10
    rect('rgb('+(135+v)+','+(93+v)+','+(61+v)+')',x+.22,0,31.12,320)
    for(let j=0;j<29;j++){
      const y=rand()*320
      rect(j%3?'#f4d7a712':'#25181222',x+rand()*31,y,rand()*1.26,rand()*186)
    }
    rect('#3025156f',x,p,32,1.46)
    rect('#efcf972e',x,p+1.46,32,.9)
    rect('#36231040',x+.64,0,.98,320)
  }
  store(paper.plank,25)
  for(const sweet of [false,true]){
    const list=sweet?text.pastry:text.brews
    const prices=sweet?[8,3,4,6,9]:[15,12,15,12,5]
    const color=sweet?'#63301c':'#214039'
    const ink='#ffdca5'
    rect(color)
    frame('#ca9c60',7,9,306,302,3,2.48)
    frame('#ca9c60',13,14,294,292,3,.74)
    mark(sweet?text.sweets:text.dishes[23][2],ink,91,26,138,39)
    line('#e1c495',1.6,28,74,292,74)
    for(let j=0;j<5;j++){
      mark(list[j],'#f3e2ca',33,88+42*j,list[j].length*34,29)
      mark(prices[j]+text.yuan,ink,226,89+42*j,56,26,false)
      if(j<4)for(let i=0;i<42;i++)rect('#ecdabe60',31+i*6.1,122+42*j,2.13,1.06)
    }
    store(sweet?paper.pastry:paper.brews,17)
  }
  for(const mode of [paper.kitchen,paper.steam,paper.store]){
    const steam=mode===paper.steam
    rect(steam?'#8f8674':'#756851')
    for(let i=0;i<11;i++)for(let j=0;j<12;j++)rect((i+j)%5?'#bab4a1':'#c2bba6',i*30,j*29,29,28)
    rect('#38302a',0,0,320,53)
    rect('#261f1b',0,51,320,7)
    for(let i=0;i<4;i++){
      const x=i*80
      rect('#544b40',x+4,9,71,35)
      for(let j=0;j<5;j++)rect('#242017',x+6,13+j*6,66,3)
    }
    rect('#fff0c9',57,48,205,8)
    rect('#2b2621',0,198,320,122)
    for(let j=0;j<5;j++){
      const y=210+j*22
      rect('#504940',0,y,320,17)
      rect('#70675c',3,y+2,314,2)
      rect('#181714',14,y+8,68,3)
    }
    const steel=g.createLinearGradient(0,0,92,0)
    for(const [k,c] of [[0,'#77766d'],[.21,'#d7d3ca'],[.36,'#a59d88'],[.78,'#625c54'],[1,'#837f78']])steel.addColorStop(k,c)
    for(let j=0;j<5;j++){
      const x=98+36*j
      const a=105+rand()*23
      line('#534836',2.6,x,68,x-2,a)
      disc(j%2?'#584f40':'#857965',x-3,a,10,12)
      disc(j%2?'#857965':'#a09a8d',x-6,a-3,6)
    }
    rect('#413d34',87,72,175,3)
    rect('#191615',0,193,320,5)
    if(steam)for(let i=0;i<7;i++){
      rect('#865529',10,186-i*13,81,12)
      rect('#bf8447',13,185-i*13,68,8)
      rect('#d9944e',20,187-i*13,13,6)
    }
    else{
      rect(steel,1,113,91,79)
      rect('#d4d1bd',0,111,96,4)
      rect('#484338',36,104,22,8)
    }
    const n=mode===paper.store?12:5
    for(let j=0;j<n;j++){
      const x=309-j*17,h=rand()*26+15
      rect(['#511e0c','#7e2414','#a47527'][j%3],x-8,192-h,15,h)
      rect('#ffdda4',x-6,194-h*.8,11,h*.48)
      rect('#703b1d',x-3,186-h,6,8)
    }
    if(mode!==paper.store)for(let j=0;j<9;j++){
      const y=190-j*4.65
      disc('#a3a08d',152,y,29,6.1)
      disc('#e3ddca',152,y-3,29,4.3)
    }
    rect('#3f2c1b83')
    for(const x of [27,194])line('#f4f9ff0f',37,x,0,x-123,320)
    store(mode,24)
  }
  const ivory='#eee1bd',vermillion='#a92b14',indigo='#1f3e56'
  rect(ivory)
  frame(vermillion,6,6,308,308,9,4)
  frame(vermillion,14,13,292,294,6,2)
  for(const x of [86,234])for(const y of [88,232]){
    disc(vermillion,x,y,65)
    disc(ivory,x,y,60)
    for(let i=0;i<12;i++){
      const a=PI*i/6
      const u=x+cos(a)*51,v=y+sin(a)*51
      line(vermillion,6,x,y,u,v)
      disc(vermillion,u,v,14)
      disc(ivory,u,v,9)
      disc(vermillion,u,v,5)
    }
    star(x,y,43,vermillion,ivory)
  }
  for(const x of [14,160,306])for(const y of [14,160,306])star(x,y,12,vermillion,ivory)
  store(paper.cutout,22)
  rect('#d8bf93')
  for(let i=0;i<280;i++)rect('#98643a1f',rand()*320,rand()*320,2,rand()*71)
  for(let i=0;i<2;i++){
    const x=160,y=i*150+85
    frame(vermillion,x-67,y-67,134,134,11,6)
    if(i)rect(vermillion,x-62,y-62,124,124)
    mark(text.seal[i],i?ivory:vermillion,x-61,y-61,122,122)
  }
  for(let i=0;i<1500;i++)rect('#e7bf957c',rand()*320,rand()*320,2,2)
  store(paper.seal,35)
  rect(indigo)
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
    const x=i*80+40,y=j*54+25
    line(ivory,2,x-40,y,x,y+27,x+40,y,x,y-27,x-40,y)
    star(x,y,20,ivory,indigo)
    for(const a of [-1,1])for(const b of [-1,1])disc(ivory,x+33*a,y+21*b,4)
  }
  for(let i=0;i<220;i++)disc('#fbfee865',rand()*320,rand()*320,1.6)
  store(paper.batik,31)
  rect('#281f16')
  for(let i=0;i<2;i++){
    const y=135+i*151
    for(let k=0;k<27;k++){
      const a=(k-13)*.088
      const point=r=>[160+sin(a)*r,y-cos(a)*r*.85]
      line('#c09052',3,...point(-11),...point(130))
      line(k%2?ivory:i?vermillion:indigo,9,...point(66),...point(124))
      line('#422d18a1',1.8,...point(72),...point(131))
      disc('#f6d780',...point(116),2.7)
    }
    disc('#d39955',160,y,6)
    line(vermillion,4,160,y,174,y+20)
  }
  store(paper.fan,16)
  const ink='#211811'
  rect(ink)
  for(const x of [82,238])for(const y of [84,235]){
    const color=x<160?y<160?vermillion:ivory:y<160?indigo:'#ae7d22'
    disc('#cdac6a',x,y,66,74)
    disc(ink,x,y,62,70)
    disc(color,x,y,55,65)
    disc(ink,x,y-38,18,23)
    star(x,y-40,13,ivory,ink)
    for(const a of [-1,1]){
      line(ink,15,x+51*a,y-26,x+13*a,y-7,x+6*a,y+12,x+19*a,y+19,x+32*a,y+43)
      disc(ink,x+25*a,y+1,19,11)
      disc(ivory,x+26*a,y+1,11,5)
      disc(ink,x+24*a,y+1,4)
      line(ivory,2,x+46*a,y+8,x+30*a,y+21,x+43*a,y+29)
      line(ivory,3,x+17*a,y-15,x+38*a,y-25,x+32*a,y-38)
    }
    disc(ink,x,y+34,22,10)
    disc(vermillion,x,y+32,16,6)
    disc(ivory,x,y+31,13,2)
  }
  store(paper.opera,19)
  for(const [i,key] of Object.keys(text.streets).entries()){
    rect(key==='beiyuan'||key==='sajin'?'#235541':'#193862')
    frame('#e7eee8',7,9,306,302,7,7)
    const name=text.streets[key]
    mark(name,'#f8f8ee',51,26,218,181,false)
    const roman=text.pinyin[key]
    mark(roman,'#eff1e9',36,208,248,63,false)
    store(paper.street+i,17)
  }
  const kit={rect,disc,line,frame,mark,g,rand,store}
  streetArt(kit,west)
  lettering(kit,guangji)
  boards=null
  const tex=new T.DataArrayTexture(bytes,size,size,guangji.layers)
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.magFilter=T.LinearFilter
  tex.minFilter=T.LinearMipmapLinearFilter
  tex.generateMipmaps=true
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  tex.needsUpdate=true
  return tex
}

const materials=new WeakMap()
let printsTexture

export function material(u){
  if(materials.has(u))return materials.get(u)
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:true})
  mat.customProgramCacheKey=()=> 'xian_quarter'
  mat.onBeforeCompile=s=>{
    printsTexture??=prints()
    const {sgNight,sgWet,sgLightDir,sgHour,sgAir}=u
    Object.assign(s.uniforms,{sgNight,sgWet,sgLightDir,sgHour,sgAir,stamp:{value:printsTexture}})
    const varyings='varying vec4 tint,coat; varying vec2 coords,trading;\n'
    s.vertexShader=varyings+'attribute vec4 pigment,inlay; attribute vec2 shift; uniform float sgHour;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      tint=vec4(pow(pigment.rgb,vec3(2.2)),pigment.a);
      coat=inlay*vec4(1.,.05,.00392157,1.);
      coords=vec2(uv.x,-uv.y);
      vec2 hours=shift.y>0.?shift*.25:vec2(${text.opening.toFixed(1)},${text.closing.toFixed(1)});
      trading=vec2(sgHour-hours.x,hours.y-sgHour);
    `)
    s.fragmentShader=varyings+`
      uniform highp sampler2DArray stamp;
      uniform float sgNight,sgWet;
      uniform vec3 sgLightDir,sgAir;
    `+s.fragmentShader.replace('#include <color_fragment>',`
      bool selling=trading.x>=0.&&trading.y>0.;
      bool shutters=coat.w>1.5&&coat.w<2.5;
      bool displayGoods=coat.w>2.5&&coat.w<3.5;
      bool enamel=coat.w>3.5;
      // Rolling doors take half a game minute to uncover the window.
      if(shutters&&(-coords.y<1.+min(trading.x,trading.y)*120.||selling))discard;
      if(displayGoods&&!selling)discard;
      vec3 ink=texture(stamp,vec3(coords,coat.x)).rgb;
      float brushed=coat.z;
      float watts=coat.y*(selling||coat.w<.5?1.:.23);
      vec3 base=ink*tint.rgb;
      float awning=step(.5,coat.w);
      vec3 warmth=mix(vec3(1.,.68,.42),vec3(1.,.922,.825),awning);
      diffuseColor.rgb=tint.a*base*(1.-sgWet*.179);
      if(enamel){
        float paper=dot(ink,vec3(.222,.687,.091));
        float lamps=smoothstep(.64,.89,paper);
        vec3 backlight=mix(vec3(1.),vec3(1.,.863,.631),lamps);
        totalEmissiveRadiance+=watts*backlight*base*tint.a*
          mix(.18+.23*lamps,.62+1.21*lamps,sgNight);
      }else totalEmissiveRadiance+=watts*warmth*base*tint.a*mix(.147,1.11,sgNight);
    `).replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition);
      vec3 light=mat3(viewMatrix)*sgLightDir;
      float spec=pow(max(0.,dot(normal,normalize(eye+light))),35.+78.*brushed);
      float rim=pow(max(0.,1.-dot(eye,normal)),3.6);
      if(brushed>.79&&coat.x<.5){
        vec3 r=transformDirectionByInverseViewMatrix(reflect(-eye,normal),viewMatrix);
        float horizon=smoothstep(-.23,.45,r.y);
        float glow=pow(max(.0,1.-abs(r.y-.37)),15.);
        float lane=.5+.5*cos(r.x*17.+r.z*4.);
        vec3 sky=sgAir*(1.-sgNight*.45)+vec3(.043,.028,.017);
        vec3 canopy=mix(vec3(.088,.069,.057),sky,horizon);
        vec3 strip=vec3(1.,.88,.74)*glow*(.61+.43*lane);
        float edge=1.-smoothstep(.0,.032,min(abs(coords.y),abs(coords.y+1.)));
        outgoingLight=outgoingLight*.523+.627*canopy+.38*strip+edge*.043;
      }
      outgoingLight+=(brushed+.18*sgWet)*(.92*spec+.18*rim)*vec3(.91,.89,.82)*(1.-.86*sgNight);
      #include <opaque_fragment>
    `)
  }
  materials.set(u,mat)
  return mat
}
