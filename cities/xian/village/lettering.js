import {CanvasTexture} from 'three'
import {paint} from '../heritage/finishes.js'
import notices from './notices.json' with {type:'json'}
import signs from './signs.json' with {type:'json'}

const keys=Object.keys(signs)
const columns=4,rows=Math.ceil(keys.length/columns)+3
const vertical=new Set(['roomsTall','hotpotTall','innTall','hotel','meals','luck','family','fortune'])
export const board=key=>paint(parseInt(signs[key][1],16),.27,5,.23)
const enamel=paint(0xffffff,.5,9,.19)

function label(key){
  const i=keys.indexOf(key)
  if(i===-1)throw Error(key)
  const x=i%columns,y=rows-1-Math.floor(i/columns)
  return [(x+.019)/columns,(y+.042)/rows,(x+.981)/columns,(y+.958)/rows]
}

export function words(g,key,x,y,z,w,h){
  if(vertical.has(key)){
    const l=x-w*.5,r=l+w
    g.quad(enamel,[l,y+h,z],[l,y,z],[r,y,z],[r,y+h,z],label(key))
  }else g.wall(x-w*.5,y,x+w*.5,y+h,z,enamel,label(key))
}

export function bladeWords(g,key,x,y,z,w,h,dir,vertical=true){
  const a=z+dir*w*.5,b=z-dir*w*.5
  if(vertical)g.quad(enamel,[x,y+h,a],[x,y,a],[x,y,b],[x,y+h,b],label(key))
  else g.quad(enamel,[x,y,a],[x,y,b],[x,y+h,b],[x,y+h,a],label(key))
}

export function poster(g,index,x,y,z,w){
  const n=notices.length
  const uv=[(index+.036)/n,.092/rows,(index+.964)/n,2.908/rows]
  g.wall(x-w*.5,y,x+w*.5,y+Math.min(.61,w*1.39),z,enamel,uv)
}

let ink
export function boards(){
  if(ink)return ink
  const sheet=document.createElement('canvas')
  const w=416,h=96
  sheet.width=w*columns
  sheet.height=h*rows
  const ctx=sheet.getContext('2d')
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  keys.forEach((key,i)=>{
    const [text,base,colour]=signs[key]
    ctx.save()
    ctx.translate((i%columns+.5)*w,(Math.floor(i/columns)+.5)*h)
    ctx.fillStyle='#'+base
    ctx.fillRect(-w/2,-h/2,w,h)
    ctx.fillStyle='#'+colour
    const serif=key==='gate'||i%5===3
    ctx.font=(i%4===1?'500':'700')+' 71px '+(serif?
      '"KaiTi","Noto Serif CJK SC",serif':'"Noto Sans CJK SC",Arial,sans-serif')
    ctx.shadowColor='#160e0b95'
    ctx.shadowOffsetY=key==='gate'?4:2
    if(vertical.has(key)){
      const n=text.length
      for(let j=0;j<n;j++){
        ctx.save()
        ctx.translate((j-(n-1)/2)*w*.914/n,0)
        ctx.rotate(-Math.PI/2)
        ctx.scale(1,4/n)
        ctx.fillText(text[j],0,-3)
        ctx.restore()
      }
    }else{
      ctx.scale((w-34)/ctx.measureText(text).width,1)
      ctx.fillText(text,0,-3)
    }
    ctx.restore()
  })
  const span=sheet.width/notices.length
  const top=sheet.height-h*3
  notices.forEach(([title,...lines],i)=>{
    ctx.save()
    ctx.translate((i+.5)*span,top)
    ctx.fillStyle=['#dddfd9','#eadfbf','#ebebe4','#e1d6c5'][i%4]
    ctx.fillRect(-span*.5,0,span,h*3)
    ctx.fillStyle=i%2?'#99251b':'#262f3e'
    ctx.font='bold 38px "Noto Sans CJK SC",sans-serif'
    ctx.fillText(title,0,58,span-42)
    ctx.fillRect(-span*.411,93,span*.822,3)
    ctx.fillStyle='#282620'
    ctx.font='24px "Noto Serif CJK SC",serif'
    lines.forEach((line,n)=>ctx.fillText(line,0,137+44*n,span-28))
    ctx.restore()
  })
  ink=new CanvasTexture(sheet)
  ink.anisotropy=4
  return ink
}
