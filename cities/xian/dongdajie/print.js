import {CanvasTexture} from 'three'
import {paint} from '../heritage/finishes.js'
import words from './letters.json' with {type:'json'}

const themes={
  seal:[0x801523,0xffde8d],wood:[0x4d291e,0xffcc76],jade:[0x095447,0xfffbe4],
  paper:[0xffe9bc,0x331c16],ink:[0x241e23,0xffdf91],orange:[0xd54a09,0xfffdf3],
  slate:[0x202e38,0xf9f6ee],blue:[0x053f98,0xf2feff],snow:[0xfaf1e3,0xba1524],red:[0xb90c1c,0xfff5eb]
}
export function theme(key){
  const name=words[key][1]
  const [board,ink]=themes[name]
  return {board,ink,bright:name==='paper'||name==='snow'}
}

const cols=8,cw=320,ch=72,panels=8,ph=388
const singles=[...new Set(words.hong[0]+words.comfort[0]+words.market[0]+words.qunguang[0])]
const index=new Map([...Object.keys(words),...singles].map((k,i)=>[k,i]))
const width=cols*cw,bottom=ch*Math.ceil(index.size/cols),height=bottom+ph
const rect=(x,y,w,h)=>[(x+2)/width,1-(y+h-2)/height,(x+w-2)/width,1-(y+2)/height]

export function placard(key,ink,light){
  const slot=index.get(key)
  return {face:paint(ink,light,7,.14,1),uv:rect(slot%cols*cw,Math.floor(slot/cols)*ch,cw,ch)}
}

export function label(g,key,x,y,z,w,h,ink=0xfff4cc,light=2.4){
  const {face,uv}=placard(key,ink,light)
  const [s,,sub]=words[key]??[key]
  const a=Math.min(w,h*(sub?1.06:1.34)*s.length)*.5
  g.wall(x-a,y,x+a,y+h,z,face,uv)
}

export function characters(g,key,x,y,z,step,w,h,color,light,vertical=false){
  const chars=[...words[key][0]]
  chars.forEach((c,i)=>{
    const d=(i+.5-chars.length/2)*step
    label(g,c,vertical?x:x+d,vertical?y-d-h*.5:y,z,w,h,color,light)
  })
}

export function art(n,light=.98){
  return {face:paint(0xffffff,light,8,.19,1),uv:rect(n*width/panels,bottom,width/panels,ph)}
}

export function print(g,n,x,y,z,w,h,light=.98){
  const {face,uv}=art(n,light)
  g.wall(x-w/2,y,x+w/2,y+h,z,face,uv)
}

function poster(ctx,n){
  const bg=['#ad1521','#c69576','#3d6566','#d2b388','#42312d','#152739','#cc3f21','#bd936c'][n]
  const fg=['#fff1d7','#742126','#f2d393','#571e0d','#efb566','#fab0b5','#fffccc','#16343f'][n]
  const fill=(color,path)=>{
    ctx.fillStyle=color
    ctx.fill(new Path2D(path))
  }
  function ellipse(x,y,w,h,color){
    ctx.fillStyle=color
    ctx.beginPath()
    ctx.ellipse(x,y,w,h,0,0,Math.PI*2)
    ctx.fill()
  }
  const paper=ctx.createLinearGradient(80,0,260,388)
  paper.addColorStop(0,bg)
  paper.addColorStop(.78,fg)
  paper.addColorStop(1,bg)
  ctx.fillStyle=paper
  ctx.fillRect(0,0,320,388)
  ctx.strokeStyle=fg
  ctx.lineWidth=3
  ctx.strokeRect(15,15,290,358)
  if(n===0||n===2){
    // Symmetric eyebrows and the white blaze of a painted Qinqiang face.
    ellipse(160,159,106,132,'#181724')
    ellipse(160,167,92,123,n===0?'#cc3423':'#086883')
    ellipse(160,78,23,31,'#ffe497')
    for(const sign of [-1,1]){
      ctx.save()
      ctx.translate(160,0)
      ctx.scale(sign,1)
      fill('#fff3d5','M0 153 Q27 112 99 92 L83 165 Q58 151 46 190 Q30 210 16 187 L0 217Z')
      fill('#1a141b','M4 160 Q26 117 69 117 L98 99 Q78 142 38 143 L26 162Z')
      fill('#2c141c','M16 165 L75 144 Q43 193 16 165')
      ellipse(40,161,12,6,'#ffefc8')
      ellipse(39,159,5,7,'#080c10')
      fill('#1a1322','M0 243 Q18 206 61 212 L32 228 L74 220 Q68 267 0 283Z')
      fill('#af1f22','M0 249 Q12 233 34 237 Q26 255 0 259Z')
      ctx.restore()
    }
  }else if(n===1||n===7){
    ellipse(217,134,68,68,'#ffdf9b')
    for(let i=0;i<5;i++){
      ctx.fillStyle=bg
      ctx.fillRect(23+i*52,251-i*8,49,46+i*8)
    }
    for(let i=0;i<3;i++){
      ctx.save()
      ctx.translate(160,222-i*48)
      ctx.scale(1-i*.113,1)
      fill(fg,'M-137 -8 Q-43 -11 0 -73 Q43 -11 137 -8 L122 2 L71 5 L79 63 L-79 63 L-71 5 L-122 2Z')
      for(let j=-2;j<=2;j++){
        ctx.fillStyle=bg
        ctx.fillRect(j*28-8,8,16,33)
      }
      ctx.restore()
    }
  }else if(n===3){
    ellipse(148,276,97,18,'#6d341b')
    ellipse(224,174,51,48,'#fee391')
    ellipse(224,174,31,31,'#73361b')
    fill('#f1dec2','M56 115 L225 115 L206 254 Q136 285 74 254 Z')
    ellipse(141,115,84,21,'#fff3d6')
    ellipse(141,119,73,14,'#442010')
    ellipse(139,196,33,37,'#204937')
    ellipse(138,196,18,23,'#f6ccb7')
  }else if(n===4){
    ellipse(160,175,113,113,'#ffd99a')
    ellipse(160,175,93,93,'#2f1e21')
    ellipse(160,175,71,71,'#f8e4b8')
    ellipse(160,175,60,60,'#677963')
    fill('#fffadc','M160 26 L171 87 L206 106 L168 114 L160 171 L151 114 L110 105 L149 96 Z')
  }else if(n===5){
    fill('#1c1e2f','M110 58 L137 51 L151 93 L176 95 L187 54 L216 68 Q160 160 260 283 Q162 315 51 265 Q132 173 110 58')
    fill('#ca938c','M105 159 L210 151 L209 173 L110 169Z')
  }else{
    fill('#87391b','M49 271 L49 83 Q173 82 202 124 L114 249 L239 265 L168 293Z')
    fill('#ef2f20','M46 255 L78 177 L133 197 L256 230 L286 259 L271 282 L62 282Z')
    fill('#f8eaca','M54 257 L137 261 L281 239 L276 270 L198 286 L60 281Z')
  }
  ctx.fillStyle=bg
  ctx.fillRect(0,303,320,85)
  ctx.fillStyle=fg
  ctx.font='bold 49px "Noto Serif CJK SC",SimSun,serif'
  const key=['operaMask','sky','visit','fresh','jewellery','sale','sale','books'][n]
  ctx.fillText(words[key][0],160,344,274)
}

export function lettering(){
  const page=document.createElement('canvas')
  page.width=width
  page.height=height
  const ctx=page.getContext('2d')
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle='#fff'
  function line(s,y,h){
    ctx.save()
    ctx.translate(0,y)
    ctx.scale((cw-29)/ctx.measureText(s).width,h)
    ctx.fillText(s,0,0)
    ctx.restore()
  }
  for(const [key,slot] of index){
    const [s,style,sub]=words[key]??[key]
    const serif=['wood','seal','paper'].includes(style)
    ctx.save()
    ctx.translate((slot%cols+.5)*cw,(Math.floor(slot/cols)+.5)*ch)
    ctx.font=serif?'bold 54px "Noto Serif CJK SC",SimSun,serif':'bold 54px "Noto Sans CJK SC",sans-serif'
    line(s,sub?-13:-3,sub?.754:1)
    if(sub){
      ctx.font='bold 16px "Noto Sans CJK SC",sans-serif'
      ctx.fillText(sub,0,20,cw-24)
    }
    ctx.restore()
  }
  for(let i=0;i<panels;i++){
    ctx.save()
    ctx.translate(i*width/panels,bottom)
    poster(ctx,i)
    ctx.restore()
  }
  const tex=new CanvasTexture(page)
  tex.anisotropy=4
  return tex
}
