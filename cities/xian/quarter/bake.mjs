// Offline lettering. See README.md for the four OFL inputs. Only finished
// compositions go in the survey. Nothing here loads fonts in the game.
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {board,columns,cardHeight,outline} from './patterns.js'
import text from './trades.json' with {type:'json'}

const {createCanvas,GlobalFonts}=createRequire(import.meta.url)('@napi-rs/canvas')
const {min,max,PI,cos,sin}=Math
const digest=b=>createHash('sha256').update(b).digest('hex')
const inputs=[
  ['MaShanZheng','6d2546bb189c732a8ca29af9e22457b152387d158aa459e4ac2ce1e51788b7fb'],
  ['ZCOOLXiaoWei','a42b620140f493db42f741351dfbf343c0936d58588ee8004b8b2a218d997ff1'],
  ['LongCang','e5bf2c3f24ef2327c6f136d8f73e2f9dfdf44896fdbeb35a9515f44777bb91bc'],
  ['ZhiMangXing','644e0cae9b40f0b10ab729a01bd32032e3973bac22be3dccae01bf6ae7fde969']
]
for(const [i,[family,sha]] of inputs.entries()){
  const file=join(process.argv[2],family+'-Regular.ttf')
  if(digest(readFileSync(file))!==sha)throw Error('Unexpected typeface '+file)
  if(!GlobalFonts.registerFromPath(file,'Brush'+i))throw Error(file)
}

const plates=[...text.dishes.map(([s],i)=>[s,i]),...text.nearby.map(([,,s,i])=>[s,i])]
const rows=Math.ceil(plates.length/columns)
const e=createCanvas(320*columns,cardHeight*rows)
const sheet=e.getContext('2d')
const panel=createCanvas(640,cardHeight*2)
const g=panel.getContext('2d')
g.scale(2,2)
const faces=[
  ['#472633','#ffcf64','#f6e0b5',0],['#272c82','#f7faff','#ffc261',0],
  ['#126354','#f1d279','#fff8dc',1],['#ffe9b2','#381b13','#a21310',0],
  ['#0d4051','#fff5cd','#ff8654',2],['#b22117','#ffea9f','#edcc79',1],
  ['#047f92','#fbfff3','#f3dc8b',0],['#e58e29','#4b1910','#872e0e',1],
  ['#2f302d','#face59','#fcf3db',3],['#221d20','#fcfaf0','#edb050',0],
  ['#143f39','#fff6da','#fee7a6',0],['#663347','#ffe39b','#fff2d6',2]
]
function fill(col,x,y,w,h,r=0){
  g.fillStyle=col
  g.beginPath()
  g.roundRect(x,y,w,h,r)
  g.fill()
}
function circle(col,x,y,r){
  g.fillStyle=col
  g.beginPath()
  g.arc(x,y,r,0,2*PI)
  g.fill()
}
function stroke(col,w){
  g.strokeStyle=col
  g.lineWidth=w
  g.stroke()
}
function rule(col,w,...xy){
  g.beginPath()
  for(let j=0;j<xy.length;j+=2)g.lineTo(xy[j],xy[j+1])
  stroke(col,w)
}
const noodles=text.dishes[15][0]
const fallback=[noodles,text.nearby[4][2],...noodles.slice(-2)]
function ink(value,col,x,y,w,h,face=0,weight=0){
  g.save()
  g.font=fallback.includes(value)?'96px "Noto Serif CJK SC"':`96px "Brush${face}", "Noto Serif CJK SC"`
  const m=g.measureText(value)
  const a=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent
  g.translate(x,y)
  g.scale(w/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft),h/(a+d))
  const l=m.actualBoundingBoxLeft
  if(weight){
    g.lineJoin='round'
    g.lineWidth=weight
    g.strokeStyle=col
    g.strokeText(value,l,a)
  }
  g.fillStyle=col
  g.fillText(value,l,a)
  g.restore()
}
function enamel(col,w,h){
  fill(col,0,0,w,h)
  const sheen=g.createLinearGradient(0,0,w*.92,h*.63)
  for(const [t,c] of [[0,'#0003'],[.1,'#ffffff0b'],[.33,'#ffffff13'],[.68,'#0001'],[.95,'#fff1'],[1,'#14070030']])sheen.addColorStop(t,c)
  fill(sheen,0,0,w,h)
}
function badge(words,inkColor,bg,x,y,w,h,r=0){
  fill(bg,x,y,w,h,r)
  ink(words,inkColor,x+w*.12,y+h*.165,w*.76,h*.67,1,.73)
}
function flower(x,y,r,bg,col){
  for(let j=0;j<8;j++){
    const a=j*PI/4
    circle(col,x+r*.64*cos(a),y+r*.64*sin(a),.364*r)
  }
  circle(bg,x,y,.49*r)
  circle(col,x,y,.24*r)
}

function fascia(i,name,k){
  const id=board(i)
  const [base,type,trim,style]=faces[(i*7+id+2)%faces.length]
  const kind=text.dishes[k][3]
  const food=!['house','craft','fruit','juice','tea'].includes(kind)
  const mark=food&&i%3!==0
  const code=i%6
  enamel(base,320,72)
  let l=11,r=309
  if(code===0||code===4){
    for(const h of [4,67])rule(trim,1.2,5,h,315,h)
    for(const x of [6,314])rule(trim,1,x,3,x,68)
    for(const x of [14,306])for(const y of [10,61])circle(trim,x,y,2.4)
  }else if(code===2){
    fill('#0004',0,58,320,14)
    for(let j=0;j<6;j++)rule(type,1.4,24+45*j,62,53+45*j,62)
  }
  if(mark){
    if(code===1||code===5)badge(text.halal,'#fff8d1','#08513a',12,15,41,40,19)
    else{
      circle('#ebd885',34,36,23)
      circle('#166342',34,36,21.5)
      ink(text.halal,'#fff2ce',17,26,34,19,1,1)
    }
    l=60
  }else if((code===0||code===4)&&name.length<6){
    flower(35,36,17,base,trim)
    flower(285,36,17,base,trim)
    l=56
    r=264
  }
  if(name.length<6&&(code===1||code===5)&&kind!=='house'){
    r-=36
    badge(text.town,'#fce4af','#b02513',r+5,14,30,20,2)
    badge(kind==='craft'?text.craft:text.local,'#fce4af','#b02513',r+5,37,30,20,2)
  }
  const w=min((i%2?48:56)*name.length,r-l-9),h=code===2?42:code===4?41:48
  const x=(l+r-w)/2,y=code===2?9:(72-h)/2
  const face=code===3?3:style
  ink(name,'#0008',x+1.41,y+2.54,w,h,face,2.35)
  ink(name,type,x,y,w,h,face,1.65)
}

function rim(i,col,inset,w){
  const pts=outline(i)
  g.beginPath()
  for(const [y,t] of pts)g.lineTo(2+inset+t*(96-2*inset),242-inset-y*(236-2*inset))
  for(const [y,t] of pts.toReversed())g.lineTo(98-inset-t*(96-2*inset),242-inset-y*(236-2*inset))
  g.closePath()
  stroke(col,w)
}
function bulb(x,y){
  circle('#fff7b236',x,y,4.88)
  circle('#fed18d88',x,y,3.33)
  circle('#fffde3',x,y,1.93)
}
function raised(words,x,y,w,h,face,type,bg,scale=1){
  const n=words.length,step=h/n
  for(let j=0;j<n;j++){
    const word=words[j]
    const z=min(step*.91,w*1.07)*scale
    const d=min(w,z*1.23),u=x+(w-d)*.5,v=y+step*(j+.5)-z*.5
    ink(word,'#0f0708a6',u+1.3,v+1.8,d,z,face,3)
    ink(word,type,u,v,d,z,face,face===2?2.45:1.2)
    if(n===1){
      for(let k=0;k<3;k++){
        circle(type,x+w*.5+(k-1)*14,v+z+9,k===1?3:1.8)
        circle(bg,x+w*.5+(k-1)*14,v+z+9,k===1?1.38:.5)
      }
    }
  }
}

function projecting(i,k){
  const id=board(i)
  const [field,type,border,face]=faces[id]
  const [dish,side,small,kind]=text.dishes[k]
  const food=!['craft','house'].includes(kind)
  const region=kind==='craft'?text.craft:kind==='house'?text.town:
    ['juice','fruit','tea'].includes(kind)?text.neighbourhood:text.halal
  enamel(field,102,248)
  if(id!==3)rim(i,border,4,id===0?2.12:1.39)
  if([0,2,4,8,9,10].includes(id))rim(i,border,7.37,.87)
  if([0,6,8,10].includes(id)){
    for(const x of [6,94])for(let j=0;j<17;j++)bulb(x,18+j*13.1)
    for(const y of [10,234])for(let j=0;j<6;j++)bulb(20+12*j,y)
  }
  if(id===0||id===8){
    badge(region,field,type,29,19,42,14,7)
    const main=dish.at(-1)
    const single=id===0&&dish.length>2
    if(single){
      g.beginPath()
      g.ellipse(50,99,34.5,46.7,0,0,PI*2)
      stroke(border,1.33)
      raised(main,16,52,68,86,face,type,field,.91)
      badge(dish,field,type,17,155,66,21,10)
      const aux=side.length<5?side:small
      for(let j=0;j<aux.length;j++){
        const x=50+(j-(aux.length-1)*.5)*17
        circle(type,x,196,8.16)
        ink(aux[j],field,x-6,190,12,12,1,1.5)
      }
    }else{
      raised(dish,14,39,72,146,face,type,field)
      ink(small,border,22,190,56,20,1,.8)
    }
    if(id===0)flower(50,220,6,field,border)
  }else if(id===1||id===11){
    ink(region,border,25,20,51,16,1,1.68)
    raised(dish,13,42,75,149,face,type,field)
    ink(dish.length>3?small:side,border,18,192,65,19,0,2)
    if(id===11)badge(text.seal,'#ffede2','#c52d20',42,218,18,14)
  }else if(id===2||id===3){
    if(id===2)flower(50,32,15,field,border)
    else{
      const top=food?text.neighbourhood:text.seal
      for(const x of [20,80])rule(border,1.46,x,58,x,214)
      ink(top,border,27,30,46,19,0)
    }
    const main=dish.length>4?dish.slice(-3):dish
    if(dish.length>4)ink(dish.slice(0,-3),type,31,55,39,20,1)
    const t=dish.length>4?79:54
    raised(main,23,t,54,196-t,face,type,field)
    ink(small,border,26,204,48,14,1)
    badge(text.town,field,border,33,222,34,14)
  }else if(id===4||id===9||id===5){
    flower(50,27,9,field,border)
    raised(dish,15,44,71,147,face,type,field)
    rule(border,1.2,28,197,72,197)
    badge(food?text.local:small,field,type,25,203,50,18,2)
  }else{
    const chip=id===7?'#84260e':'#b52b1b'
    badge(region,'#fff0cc',chip,27,17,47,21,4)
    if(id===6){
      for(let j=0;j<dish.length;j++){
        const y=44+(j+.5)*141/dish.length
        circle('#f6edd5',50,y,min(27.3,67/dish.length))
        const d=min(42,104/dish.length)
        ink(dish[j],field,50-d/2,y-d/2,d,d,face,3.2)
      }
    }else raised(dish,14,40,72,148,face,type,field)
    ink(side,type,20,192,60,18,1)
    if(id===10)rule(type,.84,26,216,74,216)
    else if(kind==='house')ink(small,type,30,213,40,17,1)
    else badge(food?text.kitchen:text.town,'#fff5c1',chip,29,214,42,16)
  }
}

for(const [i,[name,k]] of plates.entries()){
  g.clearRect(0,0,320,cardHeight)
  g.save()
  fascia(i,name,k)
  g.translate(248,76)
  g.rotate(PI/2)
  projecting(i,k)
  g.restore()
  sheet.drawImage(panel,i%columns*320,Math.floor(i/columns)*cardHeight,320,cardHeight)
}
const file='signs.webp'
const bytes=await e.encode('webp',96)
const out=new URL('./',import.meta.url)
writeFileSync(new URL(file,out),bytes)
writeFileSync(new URL('MEDIA.json',out),JSON.stringify([{
  file,sha256:digest(bytes),source:'cities/xian/quarter/bake.mjs',
  credit:'CityPatch contributors. Lettering with Ma Shan Zheng, ZCOOL XiaoWei, Long Cang, Zhi Mang Xing and Noto Serif CJK SC.',
  rights:'Original illustrated boards. Typefaces used under SIL Open Font License 1.1. No typeface files included.',
  changes:'Illustrated fascias, enamel street signs and brush lettering laid out for 56 shop names and dishes.'
}],null,2)+'\n')
