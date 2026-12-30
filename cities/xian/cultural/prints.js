import * as T from 'three'
import {random} from '../../../src/engine/sampling.js'
import {paint} from '../heritage/finishes.js'
import {sculpture,score,packRubbing} from './rubbing.js'
import {pantry} from './pantry.js'
import {mounting,inscription} from './mounting.js'
import {nightPrints} from './night-prints.js'
import text from './words.json' with {type:'json'}

const {ceil,floor,sin,cos,PI,min,max}=Math
const size=256
export const layers={
  plain:0,brick:1,stone:2,walk:3,roof:4,drip:5,grain:6,mottle:7,
  beam:8,window:9,fret:10,door:11,shelf:12,books:13,bar:14,water:15,
  shelfBar:16,mesh:17,lotus:18,blind:19,ink:20,rubbing:24,verse:28
}
const gates=Object.keys(text.gates),roads=Object.keys(text.streets)
const signs=[...text.trades,...text.cafes]
export const gateBase=layers.verse+text.verses.length
const roadBase=gateBase+ceil(gates.length/2)
const boardBase=roadBase+ceil(roads.length/2)
const sideBase=boardBase+ceil(signs.length/4)
const sideTexts=[...text.vertical,...new Set(signs.map(x=>x[1]))]
layers.upper=sideBase+ceil(sideTexts.length/6)
layers.lacquer=layers.upper+1
layers.rail=layers.upper+2
layers.fan=layers.upper+3
layers.ceramics=layers.upper+4
layers.foliage=layers.upper+5
layers.market=layers.upper+6
layers.granite=layers.upper+7
layers.veranda=layers.upper+8
layers.academy=layers.veranda+1
layers.balcony=layers.academy+1
layers.parking=layers.balcony+1
layers.lesson=layers.parking+1
layers.weathered=layers.lesson+4
layers.stock=layers.weathered+1
layers.beads=layers.stock+1
layers.necklace=layers.beads+1
layers.counterCloth=layers.necklace+1
layers.sail=layers.counterCloth+1
layers.gable=layers.sail+1
layers.neon=layers.gable+1
layers.pools=layers.neon+1
layers.plaster=layers.pools+1
layers.mounting=layers.plaster+1
layers.sculpture=layers.mounting+1
layers.refreshments=layers.sculpture+1
layers.pantry=layers.refreshments+1
const total=layers.pantry+1

function inset(i,n,vertical=false){
  const a=(i%n)/n+.006,b=(i%n+1)/n-.006
  return vertical?[a,.006,b,.994]:[.006,1-b,.994,1-a]
}

export function marketText(g,i,x,y,z,w,h){
  g.wall(x-w/2,y,x+w/2,y+h,z,paint(0xffffff,.61,layers.market,.036,1),inset(i,4))
}

export function plaque(g,key,x,y,z,w,h,glow=1.5){
  const i=gates.indexOf(key)
  g.wall(x-w/2,y,x+w/2,y+h,z,paint(0xffffff,glow,gateBase+(i>>1),.25),inset(i,2))
}
export function roadName(g,key,w,h,z,y){
  const i=roads.indexOf(key)
  g.wall(-w/2,y,w/2,y+h,z,paint(0xffffff,.56,roadBase+(i>>1),.13),inset(i,2))
}
export function board(g,s,x,y,z,w,h){
  const i=(s.bar?text.trades.length:0)+s.name
  g.wall(x-w/2,y,x+w/2,y+h,z,paint(0xffffff,s.bar?2.31:1.65,boardBase+(i>>2),.14,s.bar?2:1),inset(i,4))
}
export function columnText(g,i,x,y,z,w,h,glow=1.21){
  g.wall(x-w/2,y,x+w/2,y+h,z,paint(0xffffff,glow,sideBase+floor(i/6),.1),inset(i,6,true))
}
export function trade(g,s,x,y,z,w,h){
  const name=(s.bar?text.cafes:text.trades)[s.name][1]
  columnText(g,sideTexts.indexOf(name),x,y,z,w,h)
}

const white='#eee8d6',gold='#e8bf72',pale='#fff4c1',wood='#573625',ink='#201d19',cinnabar='#a72314'
const palette=[
  ['#211e1e',gold],['#532817',pale],['#cbb28b',ink],['#181a18','#efc574'],
  ['#3a251d','#eac9a6'],['#752615','#f5be6e'],['#34352b',white],['#4a2921','#b7d1b0']
]

export function prints(){
  const bytes=new Uint8Array(size*size*4*total)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const g=canvas.getContext('2d',{willReadFrequently:true})
  const rand=random(79147)
  const grey=v=>'rgb('+v+' '+v+' '+v+')'
  function store(i,noise=12){
    const raw=g.getImageData(0,0,256,256).data
    if(noise)for(let j=0;j<raw.length;j+=4){
      const k=noise*(rand()-.5)
      raw[j]+=k;raw[j+1]+=k;raw[j+2]+=k
    }
    bytes.set(raw,i*256*256*4)
    g.clearRect(0,0,256,256)
  }
  function rect(c,x=0,y=0,w=256,h=256){
    g.fillStyle=c;g.fillRect(x,y,w,h)
  }
  function frame(c,t,x,y,w,h){
    g.strokeStyle=c;g.lineWidth=t;g.strokeRect(x,y,w,h)
  }
  function line(c,t,...p){
    g.beginPath()
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
    g.lineWidth=t;g.strokeStyle=c;g.stroke()
  }
  function oval(c,x,y,w,h=w,a=0){
    g.beginPath()
    g.ellipse(x,y,w,h,a,0,PI*2)
    g.fillStyle=c
    g.fill()
  }
  function letters(str,color,x,y,w,h,roman=false,weight='bold'){
    g.save()
    g.font=weight+' 64px '+(roman?'"Noto Sans CJK SC",sans-serif':'STKaiti,KaiTi,"Noto Serif CJK SC",serif')
    g.textBaseline='middle';g.textAlign='center'
    const metrics=g.measureText(str)
    g.translate(x+w*.5,y+h*.5)
    g.scale(w/metrics.width,h/64)
    g.fillStyle=color;g.fillText(str,0,-2)
    g.restore()
  }
  function vertical(str,c,x,y,w,h,weight){
    const step=h/str.length
    for(let i=0;i<str.length;i++)letters(str[i],c,x,y+step*i,w,step,false,weight)
  }
  function blossom(x,y,r,a,b){
    for(let i=0;i<8;i++){
      const t=PI*i/4
      oval(a,x+r*.58*cos(t),y+r*.58*sin(t),r*.43,r*.18,t)
    }
    oval(b,x,y,r*.28)
    oval(a,x,y,r*.16)
  }

  rect('#fff')
  store(0,0)
  for(const [k,n,m] of [[1,6,21],[2,8,12],[3,4,7]]){
    rect(k===1?'#645d53':'#7c746d')
    const w=256/n,h=256/m
    for(let i=0;i<m;i++)for(let j=0;j<=n;j++){
      const x=(j-.5*(i%2))*w,y=i*h
      const tone=186+floor(rand()*55)
      const c=k===1?grey(tone):'rgb('+tone+' '+(tone-3)+' '+(tone-8)+')'
      rect(c,x+.46,y+.49,w-.92,h-.98)
      line('#fff8',.86,x+1,y+h-1.38,x+1,y+1.05,x+w-1,y+1.05)
      line('#2f291f55',.94,x+w-1,y+1,x+w-1,y+h-1,x+2,y+h-1)
      for(let t=0;t<5;t++){
        const p=x+w*rand(),q=y+h*rand()
        oval('#34281524',p,q,.36+rand()*1.5,.37+rand()*.49)
      }
      if(rand()<.085)line('#37332f4d',.69,x+w*.57,y,x+w*.49,y+h*.31,x+w*.58,y+h*.43,x+w*.22,y+h)
    }
    store(k,k===1?37:29)
  }
  for(let i=0;i<8;i++){
    const x=i*32,ramp=g.createLinearGradient(x,0,x+32,0)
    for(const [v,c] of [[0,138],[.22,205],[.42,149],[.51,75],[.61,174],[.72,246],[.87,159],[.94,85],[1,138]])ramp.addColorStop(v,grey(c))
    rect(ramp,x,0,32,256)
    for(let j=0;j<8;j++){
      const y=j*32
      rect('#2a241c70',x,y,32,2.15)
      rect('#fff9',x,y+2.08,32,.92)
      rect('#352a1ebb',x+17,y+12,13,1.37)
      rect('#fff8',x+18,y+11,11,1.17)
      if(rand()<.26)rect('#b69b6329',x,y,32,32)
    }
  }
  store(layers.roof,27)
  rect('#2d2825')
  for(let i=0;i<4;i++){
    const x=i*64+32
    for(const [c,r] of [['#c2bdb3',31],['#4f4e4d',28],['#a39e95',24],['#706961',21]])oval(c,x,60,r,r*1.96)
    g.save();g.translate(x,60);g.scale(1,1.87)
    blossom(0,0,21,'#d6c9a6','#504c47')
    g.restore()
    line('#aca69d',6,x-30,109,x,153,x+30,109)
    rect('#866f59',x-15,159,30,97)
    rect('#c6ae91',x-13,166,26,85)
  }
  store(layers.drip,31)
  rect('#e0ccad')
  for(let i=0;i<675;i++){
    const y=rand()*256,x=rand()*290-63
    g.beginPath();g.moveTo(x,y)
    g.bezierCurveTo(x+73,y+rand()*6,x+32,y-4,x+170,y)
    g.lineWidth=rand()*1.65+.18
    g.strokeStyle=i%3?'#4c372b2b':'#fff5dd42'
    g.stroke()
  }
  for(let i=0;i<64;i++)oval('#3b281e39',256*rand(),256*rand(),rand()*11,rand()*1.9+.3)
  store(layers.grain,31)
  rect('#dbd9d5')
  for(let r=32;r>=1;r*=.5)for(let i=0;i<12800/r;i++){
    const x=rand()*256,y=rand()*256,v=rand()<.49?'#fefefe2a':'#53422f1d'
    const w=r*(.31+rand()*.71),h=r*(.25+rand()*.76)
    for(const u of x<w?[x,x+256]:x>256-w?[x,x-256]:[x]){
      for(const z of y<h?[y,y+256]:y>256-h?[y,y-256]:[y])oval(v,u,z,w,h)
    }
  }
  store(layers.mottle,23)
  rect('#244644')
  rect('#12374b',0,40,256,176)
  for(const y of [3,29,42,210,226,248])rect(gold,0,y,256,4)
  for(const sign of [-1,1]){
    g.save();g.translate(128,128);g.scale(sign,1.81)
    line(gold,2.6,0,-34,32,-34,44,-18,73,-18,85,-32,128,-32)
    for(let i=0;i<4;i++){
      g.beginPath();g.moveTo(24,4+i*4)
      g.bezierCurveTo(51,-32+i*4,61,53-i*3,83,20-i*5)
      g.bezierCurveTo(91,-6-i*4,107,-26,116,7)
      g.strokeStyle=i%2?pale:'#558476';g.lineWidth=2.13;g.stroke()
    }
    blossom(112,14,13,pale,'#385c51')
    blossom(52,-7,11,gold,'#9f2a21')
    g.restore()
  }
  g.save();g.translate(128,128);g.scale(1,2)
  blossom(0,0,32,gold,'#691f19')
  g.restore()
  store(layers.beam,22)
  for(const k of [layers.window,layers.fret,layers.door]){
    if(k!==layers.fret){
      const shade=g.createLinearGradient(0,0,70,256)
      shade.addColorStop(0,'#191d21');shade.addColorStop(.37,'#4e5554');shade.addColorStop(1,'#24201d')
      rect(shade)
      for(let j=0;j<18;j++)rect('#adb7b114',j*15,0,rand()*8+2,256)
    }
    const lines=k===layers.fret?2:1
    for(let i=0;i<lines;i++){
      g.save();g.translate(i*128,0);g.scale(1/lines,1)
      for(const [c,w] of [['#251915',20],['#76503c',13],['#e5bf84',2.2]]){
        const y=k===layers.fret?49:35
        frame(c,w,10,8,236,240)
        frame(c,w*.81,49,y,158,256-2*y)
        for(const a of [1,-1]){
          g.save();g.translate(128,128);g.scale(a,1)
          line(c,w*.65,-79,-48,-14,-48,-14,-8,-79,-8)
          line(c,w*.65,-79,48,-14,48,-14,8,-79,8)
          if(k===layers.door)line(c,w*.67,-44,-93,-44,93)
          g.restore()
        }
      }
      blossom(128,127,26,gold,wood)
      g.restore()
    }
    if(k===layers.door){
      rect('#4f2d20',0,166,256,90)
      frame('#865236',6,13,174,230,74)
      frame('#291916',4,24,180,208,62)
      oval('#c2955a',225,158,8,5)
    }
    store(k,22)
  }
  for(const k of [layers.shelf,layers.books,layers.shelfBar]){
    rect('#231913')
    for(let i=0;i<6;i++){
      const y=42*i+4
      for(let x=4;x<243;){
        const h=13+rand()*18
        const w=4+rand()*8.4
        const color=['#996b44','#c69962','#3b6562','#77523f','#8e3631','#d9ca98','#e0caaa','#47556d'][floor(rand()*8)]
        if(k===layers.shelfBar){
          rect(color,x,y+37-h*.6,w,h*.6)
          oval(color,x+w*.5,y+37-h*.6,w*.5,3)
          rect(color,x+w*.31,y+37-h,w*.4,h*.42)
          rect('#f7e6c2',x+1,y+30-h*.29,w-2,7)
          rect('#e9eddb80',x+1,y+37-h*.52,1,h*.44)
        }else{
          rect(k===layers.books?color:'#e3d5ad',x,y+37-h,w,h)
          rect('#160d0a88',x+w-1.42,y+37-h,1.47,h)
          rect(k===layers.books?'#fff2c9':color,x+.66,y+41-h,w-1.4,6)
          rect('#261e193d',x+.4,y+35,w-.8,1.43)
          if(k===layers.shelf)oval('#ba9a6c',x+w/2,y+37-h,w*.5,1.86)
        }
        x+=w+rand()*1.48
      }
      rect('#7b5034',0,y+37,256,4)
      rect('#be9064',0,y+37,256,1)
    }
    store(k,19)
  }
  rect('#231913')
  for(let j=0;j<8;j++){
    rect('#633d28',32*j,0,20,256)
    rect('#b98960',32*j+2,0,2,256)
  }
  store(layers.bar,27)
  rect('#688880')
  for(let j=0;j<1264;j++)oval(j%3?'#27424b37':'#d6f0dc68',256*rand(),256*rand(),1+20*rand(),rand()+.2)
  store(layers.water)
  rect('#2d2926')
  for(let i=0;i<24;i++)for(let j=0;j<4;j++){
    rect('#988b76',10.667*i,j*64,8.6,64)
    rect('#322d29',10.667*i+2,j*64+6.7,5.8,48)
  }
  store(layers.mesh,23)
  rect('#a39b86')
  for(const [r,c] of [[119,'#655849'],[111,'#c6bba9'],[104,'#968774'],[75,'#6c6258']])oval(c,128,128,r)
  blossom(128,128,108,'#d6cbb7','#786853')
  blossom(128,128,43,'#e7d6c5','#907456')
  store(layers.lotus,24)
  rect('#977554')
  for(let i=0;i<48;i++){
    rect('#dbc39d',0,i*256/48,256,1.36)
    rect('#302117',0,i*256/48+1.4,256,1.15)
  }
  for(let i=0;i<5;i++)rect('#38271e',25+i*51,0,2,256)
  store(layers.blind,18)

  function chop(x,y,r){
    rect(cinnabar,x,y,r,r)
    frame('#f2c99b',1,x+1.7,y+1.7,r-3.4,r-3.4)
    vertical(text.seal,'#f4d2a5',x+2,y+2,r-4,r-4)
  }
  for(let k=0;k<4;k++){
    rect('#e6d9b9')
    if(k===1){
      oval('#f9ebc1',79,57,22)
      for(let i=0;i<64;i++){
        const y=141+rand()*94
        const x=rand()*256
        line('#84756345',.93,x,y,x+3+rand()*49,y)
      }
      for(const a of [-1,1]){
        g.save()
        g.translate(a<0?257:0,0)
        g.scale(a,1)
        for(let j=0;j<3;j++){
          let y=68+rand()*37
          g.beginPath();g.moveTo(-9,142+j*14)
          const len=177-j*58
          for(let x=-6;x<len;x+=3){
            y+=(127-y)*.034+rand()*8-4
            g.lineTo(x,y+sin(x/14+j*8.62)*8)
          }
          g.lineTo(len+21,142+j*14)
          g.fillStyle=['#6e776c68','#404d438b','#1b2b26c9'][j]
          g.fill()
        }
        g.restore()
      }
      line(ink,5,111,184,126,189,171,189,184,182)
      line(ink,2,145,186,145,118,113,178,166,178,145,118)
      for(let j=0;j<5;j++)line(ink,2,37+j*16,61-j*8,44+j*16,64-j*8,52+j*16,58-j*8)
    }else if(k===0){
      oval('#bc4838',177,59,22,14)
      for(let j=0;j<6;j++){
        let y=65+j*31
        g.beginPath();g.moveTo(0,270)
        for(let x=-3;x<263;x+=2){
          y+=rand()*7-3.5
          g.lineTo(x,y+sin(x/52+j*6.84)*21+sin(x/12+j)*4)
        }
        g.lineTo(256,265)
        g.fillStyle=['#7869564a','#584b4159','#65553b6a','#56574695','#2a3029c8','#10161abc'][j]
        g.fill()
      }
      for(let j=0;j<14;j++){
        const x=rand()*190,y=rand()*79+117
        line('#302921',1.8,x,y,x+3,y+48)
        for(let i=0;i<8;i++)oval('#1c231fc9',x+cos(i*PI)*i,y+i*4,1+1.31*i,3,cos(i*PI)*-.17)
      }
    }else{
      const flower=k===3
      for(let i=0;i<6;i++){
        let x=34+rand()*106,y=269
        const a=rand()*1.4-.63
        for(let j=0;j<8;j++){
          const b=x+a*38+(flower?rand()*35-18:0)
          line('#26281bad',8-j,x,y,b,y-29)
          x=b;y-=31
          const u=x+rand()*112-58,v=y-13-rand()*14
          line('#2026229d',2.23,x,y,u,v)
          for(let t=0;t<6;t++){
            const m=u+rand()*22-11,n=v+rand()*22-11
            if(flower)blossom(m,n,rand()*5+2,'#a62821c0','#863f26')
            else oval('#13251bb3',m,n,rand()*14+6,2.47,(rand()-.39)*1.88)
          }
        }
      }
    }
    vertical(text.vertical[10+k],ink,220,12,23,89)
    chop(218,106,22)
    store(layers.ink+k,18)
  }
  function carving(name,str,chalk){
    rect(chalk?'#141414':'#615e5c')
    if(!chalk)frame('#958c7d',2,4,4,248,248)
    vertical(name,chalk?white:'#d5cdba',222,17,23,min(189,name.length*20))
    const count=ceil(str.length/13)
    if(!chalk)score(count,{line,oval},random(str.charCodeAt(0)+str.length*321))
    for(let i=0;i<count;i++){
      const col=str.slice(13*i,(i+1)*13)
      const x=210-198*(i+1)/count
      const h=17.34*col.length,w=min(38,(chalk?193:174)/count)
      if(chalk){
        vertical(col,'#191816',x+1.09,16,w,h)
        vertical(col,white,x,15.31,w,h)
      }else{
        // A recessed stroke catches light at its lower lip.
        const u=x+12/count
        vertical(col,'#1c1b1a',u-.339,14.68,w,h,'normal')
        vertical(col,'#c7bfb7',u,15.32,w,h,'normal')
      }
    }
    if(chalk)chop(223,218,18)
    for(let j=0;j<780;j++)oval('#1a161132',256*rand(),256*rand(),rand()*2,rand()*.88+.26)
  }
  for(let j=0;j<4;j++){
    carving(...text.verses[6+j],true)
    store(layers.rubbing+j,29)
  }
  canvas.width=canvas.height=496
  g.scale(496/256,496/256)
  for(const [i,verse] of text.verses.entries()){
    carving(...verse,false)
    packRubbing(g.getImageData(0,0,496,496).data,bytes,layers.verse+i)
  }
  canvas.width=canvas.height=size
  for(const [i,key] of gates.entries()){
    const v=i%2*128
    const modern=['museumGate','north','tower','horse','bell','standing','sitting'].includes(key)
    const goldLeaf=key==='museumGate'?gold:modern?white:key==='screen'?'#2b2721':gold
    const name=modern?text.gates[key]:[...text.gates[key]].reverse().join('')
    const bg=key==='wenmiao'?'#716b5c':key==='screen'?'#d7c6a8':i===0?'#174aa0':key==='filial'?'#10306d':modern?'#38302c':'#202221'
    rect(bg,0,v,256,128)
    frame(goldLeaf,3,5,v+6,246,116)
    frame(goldLeaf,1.1,11,v+11,234,106)
    for(const x of [17,239])for(const y of [17,111])blossom(x,y+v,6,goldLeaf,bg)
    const span=key==='wenmiao'?121:216
    letters(name,'#170d08',130.3-span/2,v+24.9,span,89)
    letters(name,goldLeaf,128-span/2,v+21,span,89)
    if(i%2===1||i===gates.length-1)store(gateBase+(i>>1),16)
  }
  for(const [i,key] of roads.entries()){
    const [name,english]=text.streets[key]
    const vertical=key==='defu'||key==='anju'
    const v=i%2*128
    rect('#0f294c',0,v,256,128)
    frame('#d19859',2,6,v+6,244,116)
    letters(name,white,35,v+19,186,59,true)
    letters(english,white,24,v+83,208,23,true)
    for(const sign of [-1,1]){
      const x=128+108*sign
      letters(text.directions[(vertical?2:0)+(sign===1?0:1)],white,x-6,v+21,12,25,true)
      line(white,2,x-4*sign,v+53,x+3*sign,v+62,x-4*sign,v+71)
    }
    if(i%2===1||i===roads.length-1)store(roadBase+(i>>1))
  }
  for(const [i,[label,,stock]] of signs.entries()){
    const studio=stock==='studio'
    const [bg,fg]=studio?['#202425','#be8e40']:palette[(i*7+floor(i/9))%palette.length]
    const v=i%4*64
    const wide=min(197,label.length*53)
    rect(bg,0,v,256,64)
    if(studio){
      for(const y of [v+4,v+60]){
        rect('#906132',1,y-4,254,8)
        for(let x=4;x<255;x+=9)blossom(x,y,4,'#caa35a','#684325')
      }
      for(const x of [6,250]){
        rect('#906132',x-6,v+7,12,50)
        for(let y=v+10;y<v+58;y+=7)blossom(x,y,3.8,'#caa35a','#684325')
      }
      frame('#e3bb6d',1.1,13,v+8,230,48)
    }else frame(fg,1.31,5,v+4,246,56)
    if(i%3&&!studio)frame(fg,.8,8,v+6,240,52)
    const name=i>=text.trades.length||i%5===3?label:[...label].reverse().join('')
    if(studio){
      inscription(g,name,v)
      chop(23,v+35,9)
    }else{
      letters(name,'#170d08',129-wide/2,v+10.7,wide,46)
      letters(name,fg,128-wide/2,v+9,wide,46)
      if(i%3)chop(12,v+35,15)
    }
    if(i%4===3||i===signs.length-1)store(boardBase+(i>>2),24)
  }
  for(const [i,label] of sideTexts.entries()){
    const x=(i%6)*256/6,h=min(213,label.length*46)
    const [bg,fg]=label===text.trades[7][1]?[white,ink]:i<8?['#102e4c',gold]:i%3?[white,ink]:['#922a18',pale]
    rect(bg,x,0,42.78,256)
    frame(fg,1,x+2.9,7,36.9,242)
    vertical(label,fg,x+4.33,128-h/2,34,h)
    if(i%6===5||i===sideTexts.length-1)store(sideBase+floor(i/6),18)
  }
  const sky=g.createLinearGradient(0,0,32,256)
  sky.addColorStop(0,'#607274')
  sky.addColorStop(.403,'#17292f')
  sky.addColorStop(1,'#0c171c')
  rect(sky)
  for(let i=0;i<16;i++){
    rect('#cec3ad20',i*16,0,rand()*6+2,256)
    const h=rand()*47+13
    rect('#c9e1df0e',i*16,256-h,16,h)
  }
  for(const a of [-1,1]){
    g.save();g.translate(128,0);g.scale(a,1)
    for(const [c,w] of [['#191412',13],['#593526',8],['#987256',1.3]]){
      frame(c,w,2,2,124,252)
      line(c,w,63,256,63,87,31,69,3,85)
      line(c,w,62,87,92,69,123,85)
      line(c,w,2,61,125,61)
      line(c,w,5,173,124,173)
      line(c,w,2,193,125,193)
      line(c,w,9,4,9,41,31,41,31,19,95,19,95,41,117,41,117,4)
    }
    g.restore()
  }
  store(layers.upper,24)
  // Blistered paint follows the board grain. Clusters of bare wood collect
  // at the edges where the finish has split and flaked away.
  rect('#d2bfb8')
  for(let i=0;i<530;i++){
    const x=256*rand(),y=256*rand()
    line(i%3?'#51373625':'#fff6dc28',.36+rand()*1.18,x,y,x+12,y+rand(),x+68,y+rand()*3)
  }
  for(let i=0;i<46;i++){
    const x=256*rand(),y=i%3?256*rand():i%2?7:249
    const r=rand()*10+1
    for(let j=0;j<18;j++){
      const a=x+(rand()-.5)*r*3,b=y+(rand()-.5)*r
      const w=rand()*r*.71,h=.52+rand()*r*.22
      oval('#492d28a0',a,b,w,h)
      oval(j%3?'#807369c9':'#fff6d6cc',a+.8,b+.6,w*.84,h*.88)
    }
  }
  store(layers.lacquer,29)
  for(const [color,width] of [['#241a17',13],['#986750',8],['#deb49b',1.3]]){
    frame(color,width,4,4,248,248)
    line(color,width,128,247,128,127)
    for(const a of [-1,1]){
      g.save()
      g.translate(128,0)
      g.scale(a,1)
      line(color,width,0,165,67,127,67,52,32,52,32,85,104,85,104,21,0,21)
      line(color,width,0,100,0,70,57,21)
      line(color,width,0,111,37,85,0,52)
      line(color,width,0,221,65,178,104,178,104,217,72,217,72,178)
      line(color,width,104,85,104,154,67,127)
      g.restore()
    }
  }
  blossom(128,108,26,'#b9865d','#6c3826')
  store(layers.rail,19)
  rect('#ddd4be')
  oval('#414347',128,128,119)
  for(let i=0;i<5;i++){
    const a=i*PI*.4
    oval('#737473',128+51*cos(a),128+51*sin(a),63,32,a+.386)
  }
  for(let i=1;i<=13;i++){
    g.beginPath()
    g.arc(128,128,i*8.9,0,PI*2)
    g.lineWidth=2.4;g.strokeStyle='#bdbeb8';g.stroke()
  }
  for(let i=0;i<12;i++)line('#aeafa9',2.6,128,128,128+117*cos(i*PI/6),128+117*sin(i*PI/6))
  oval('#c2bdb4',128,128,24)
  store(layers.fan,23)
  rect('#473528')
  for(let j=0;j<4;j++){
    const v=j*64+61
    for(let i=0;i<6;i++){
      const u=i*41+24,h=23+rand()*26,w=8+rand()*5
      const tint=['#a29369','#648578','#ccbea1','#66848c','#d7a870'][(j*3+i)%5]
      rect(tint,u-w*.73,v-h*.46,w*1.46,h*.46)
      oval(tint,u,v-h*.36,w,h*.32)
      rect(tint,u-w*.36,v-h,w*.72,.54*h)
      oval(tint,u,v-h,w*.61,2)
      oval('#302723',u,v-h,w*.41,1)
      oval('#fff5d36c',u-w*.49,v-h*.436,w*.223,h*.114)
      line('#7d5338',1.6,u-w*.961,v-h*.35,u,v-h*.33,u+w*.961,v-h*.35)
      rect('#e9dbb3',u+4,v-4,11,5)
    }
    rect('#211613',0,v,256,3)
    rect('#ac7551',0,v-1,256,2)
  }
  store(layers.ceramics,21)
  // Broken sky between the opposite eaves and tree crowns.
  rect('#668194')
  for(let i=0;i<19;i++){
    const h=rand()*54+53
    rect(i%2?'#16222b':'#152329',i*14,256-h,14,h)
    rect('#637581',i*14,256-h,14,2)
    if(i%3)rect('#b6bfb8',i*14+4,273-h,8,15)
  }
  for(let i=0;i<92;i++){
    const u=rand()*256,v=rand()*163
    for(let j=0;j<47;j++)oval(j%4?'#172b2bcc':'#283b328d',
      u+(rand()-.5)*61,v+(rand()-.5)*47,rand()*9+2,rand()*7+1,rand()*PI)
  }
  for(let j=0;j<132;j++)oval('#d6e2d7aa',rand()*256,rand()*164,.6+rand()*3,.7+rand()*2)
  store(layers.foliage,17)
  for(const [j,name] of text.market.entries()){
    const y=j*64
    if(j===1){
      rect('#b52a22',0,y,256,64)
      frame('#da9b29',1.6,6,y+5,244,55)
      letters(name,'#f8d552',31,y+11,194,42)
    }else letters(name,'#fff3d8',6,y+8,244,49)
  }
  store(layers.market,17)
  rect('#e5e3df')
  for(let i=0;i<97;i++){
    const x=256*rand(),y=256*rand(),w=rand()*11+3
    for(let j=0;j<27;j++){
      const dx=x+(rand()-.5)*w*2,dy=y+(rand()-.5)*w
      oval(j%3?'#8a847637':'#50494338',dx,dy,rand()*5,rand()*3,rand()*PI)
    }
  }
  for(let i=0;i<680;i++)oval(i%4?'#59534577':'#fff9e8cf',256*rand(),256*rand(),rand()*2+.23,.71,rand()*PI)
  store(layers.granite,47)
  rect('#789588')
  for(let i=0;i<136;i++)oval(i%2?'#d8e2ba32':'#1d524343',rand()*256,rand()*256,rand()*39,rand()*27)
  for(const x of [0,128,256])rect('#2c3128',x-4,0,9,256)
  for(const y of [0,79,177,256])rect('#2c3128',0,y-3,256,7)
  for(const x of [14,111,142,239])frame('#354733',3,x-6,11,15,41)
  store(layers.veranda,16)
  rect('#68736b')
  for(let i=0;i<281;i++)oval(i%4?'#19302934':'#b2cdb247',rand()*256,rand()*256,rand()*29,rand()*14,rand()*PI)
  const lintel='#302b24'
  for(let i=0;i<2;i++){
    const x=128*i
    frame(lintel,9,x+4,4,120,248)
    for(let j=0;j<2;j++){
      const y=12+j*187
      frame(lintel,4,x+9,y,109,43)
      for(let k=0;k<3;k++)frame(lintel,4,x+16+k*35,y+8,24,27)
    }
    for(let j=0;j<3;j++)frame(lintel,5,x+11+j*36,59,33,136)
    rect('#dce7cb76',x+127,4,1,248)
    rect('#ffefc45d',x+3,55,117,2)
  }
  store(layers.academy,17)
  for(let i=0;i<4;i++){
    const x=64*i+32
    rect('#463c2e',x-9,26,18,208)
    line('#705e43',8,x-3,30,x-3,219)
    for(const j of [-1,1]){
      rect('#615744',x-17,125+j*67,34,16)
      oval('#4e4739',x,136+j*45,21,23)
      oval('#8a7150',x,132+j*45,14,18)
      oval('#483e30',x,133+j*45,7)
    }
  }
  for(const y of [0,212]){
    rect('#483e30',0,y,256,44)
    rect('#705f49',0,y+12,256,12)
    rect('#998469',0,y+9,256,3)
  }
  store(layers.balcony,29)
  rect('#eabc1c')
  oval('#d4341d',128,115,81)
  oval('#f7e9ba',128,115,67)
  letters('P','#181512',95,64,66,94,true)
  line('#d4341d',14,73,58,181,171)
  store(layers.parking,12)
  for(const [j,index] of [0,1,8,11].entries()){
    const [title,str]=text.verses[index]
    rect('#f7eac7')
    for(const x of [0,128]){
      frame('#997e5c',1.3,x+7,11,114,226)
      for(let i=0;i<4;i++)line('#997e5c77',.83,x+29.8+i*22.8,12,x+29.8+i*22.8,236)
    }
    vertical(title,ink,228,17,18,title.length*21)
    for(let i=1;i<10;i++){
      const x=(i<5?228:100)-(i%5)*22.8
      const col=str.slice((i-1)*10,i*10)
      if(col.length)vertical(col,ink,x,19,18.4,col.length*21)
    }
    chop(11,213,22)
    store(layers.lesson+j,13)
  }
  rect('#805047')
  for(let i=0;i<730;i++){
    const x=rand()*256,y=rand()*256
    line(i%5?'#361f1d26':'#efcea459',rand()*2+.34,x,y,x+19,y+rand(),x+83*rand(),y+rand()*3)
  }
  for(let i=0;i<94;i++){
    const x=rand()*256,y=i%3?2+rand()*29:rand()*256
    const d=rand()*9+1
    for(let j=0;j<25;j++){
      const u=x+(rand()-.5)*d*2.39,v=y+(rand()-.5)*d*5
      const w=rand()*d*.244+.6,h=rand()*d*.477+.4
      oval('#422f29c9',u,v,w+.4,h+1)
      oval(i%5?j%2?'#8c8271ec':'#bea485e9':'#a2b2ad',u+.3,v+1,w,h)
    }
  }
  for(let j=0;j<13;j++)rect('#130d0b23',0,j*1.9,256,1.94)
  rect('#24191665',0,198,256,4)
  rect('#cdad8173',0,202,256,2)
  store(layers.weathered,41)
  for(const [j,label] of [text.trades[7][1],text.trades[13][0]].entries()){
    const y=j*128
    rect(j?'#ac8859':'#786652',0,y,256,128)
    frame('#4a3022',4,6,y+9,244,106)
    letters(label,ink,28,y+22,196,84)
  }
  store(layers.stock,26)
  const beadColors=['#425f4c','#b1221d','#4f2317','#d8ddd1','#878667','#bf8636','#26576b','#2f201e','#7e435b']
  function bead(x,y,r,c){
    oval('#15100e88',x+.84,y+.96,r*1.12,r*1.06)
    oval(c,x,y,r)
    oval('#faf6cda9',x-r*.28,y-r*.37,r*.391)
  }
  rect('#623331')
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const x=i*64+31,y=j*64+31
    frame('#b77953',1.3,x-31,y-31,63,63)
    for(let k=0;k<14;k++){
      const a=k*PI/7
      bead(x+21*sin(a),y+21*cos(a),5.42,beadColors[(i*2+j*5+(k===7?1:0))%9])
    }
  }
  store(layers.beads,23)
  for(let j=0;j<6;j++){
    const x=256*(j+.5)/6
    line('#4a372a',1.48,x-12,0,x-9,88,x-6,169,x,204,x+6,169,x+9,88,x+12,0)
    for(const a of [-1,1])for(let k=0;k<29;k++){
      const u=k/28,r=k%3===2?3.47:2.69
      bead(x+a*12*(1-u*u*.96),u*202,r,beadColors[(j*3+k%2)%9])
    }
    bead(x,208,6.41,beadColors[(j+4)%9])
    for(let i=-3;i<=3;i++)line(j%3?'#942b1e':'#dbb540',1.38,x,211,x+i*3.04,244+5*rand())
  }
  store(layers.necklace,12)
  rect('#e9dfd0')
  frame('#aa3a2b',2.4,4,4,248,248)
  letters(text.jewellery[0],cinnabar,16,14,224,27)
  for(let i=0;i<4;i++){
    const x=10+i*60
    letters(text.jewellery[i+1],i%2?'#71422a':'#263842',x,61,53,21)
    for(let k=0;k<25;k++){
      const a=k*2*PI/25
      bead(x+27+19*sin(a),126+34*cos(a),3.69,beadColors[(i*2+k%2)%9])
    }
    for(let j=0;j<6;j++)for(let k=0;k<8;k++){
      rect(beadColors[(j+i+k)%9],x+6.26*k+rand(),174+j*11,4+rand(),8)
    }
  }
  store(layers.counterCloth,17)
  nightPrints(g,layers,{rect,frame,line,letters,vertical,store})
  rect('#e0d3b9')
  for(let i=0;i<1491;i++){
    const x=256*rand(),y=256*rand()
    oval(i%4?'#66524311':'#eee4c919',x,y,rand()*10,rand()*15,PI*rand())
  }
  for(let i=0;i<57;i++){
    const x=rand()*256,y=rand()<.5?rand()*43:225+rand()*31
    rect('#47362317',x,0,rand()*12,y*.341)
    for(let j=0;j<43;j++)oval(j%3?'#5e4e4575':'#f5ecdfa9',x+(rand()-.5)*17,y+(rand()-.5)*9,rand()*2,rand()*2)
  }
  for(let j=0;j<4;j++){
    let x=rand()*256,y=rand()*232
    for(let i=0;i<16;i++){
      const u=x+(rand()-.47)*5,v=y+rand()*4
      line('#3f373165',.57,x,y,u,v)
      x=u;y=v
    }
  }
  store(layers.plaster,26)
  mounting(g,{rect,line,oval})
  store(layers.mounting,27)
  sculpture(g,{rect,line,oval})
  store(layers.sculpture,34)
  for(const [i,row] of text.refreshments.entries()){
    const y=i*64,c=i<2?white:ink
    rect(['#342925','#203732','#d6bf96','#e6d9c4'][i],0,y,256,64)
    frame(c,.91,4,y+4,248,56)
    for(const [j,t] of row.entries()){
      if(!j)letters(t,i<2?gold:cinnabar,13,y+12,63,41)
      else{
        line(c,.84,25+j*56,y+19,25+j*56,y+46)
        letters(t,c,33+j*56,y+22,43,23)
      }
    }
  }
  store(layers.refreshments,18)
  pantry(g,{rect,line,oval})
  store(layers.pantry,8)
  const map=new T.DataArrayTexture(bytes,size,size,total)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.colorSpace=T.SRGBColorSpace
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.anisotropy=4
  map.needsUpdate=true
  return map
}
