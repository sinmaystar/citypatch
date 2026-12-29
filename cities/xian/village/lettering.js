import {CanvasTexture} from 'three'
import {paint} from '../heritage/finishes.js'
import signs from './signs.json' with {type:'json'}

const keys=Object.keys(signs)
const columns=4,rows=Math.ceil(keys.length/columns)
const vertical=new Set(['roomsTall','hotpotTall','innTall','hotel','meals'])
export const board=key=>paint(parseInt(signs[key][1],16),.27,5,.23)
const enamel=paint(0xffffff,.5,9,.19)

function label(key){
  const i=keys.indexOf(key)
  if(i===-1)throw Error(key)
  const x=i%columns,y=rows-1-Math.floor(i/columns)
  return [(x+.019)/columns,(y+.042)/rows,(x+.981)/columns,(y+.958)/rows]
}

export function words(g,key,x,y,z,w,h){
  g.wall(x-w*.5,y,x+w*.5,y+h,z,enamel,label(key))
}

export function verticalWords(g,key,x,y,z,w,h,dir){
  const a=z+dir*w*.5,b=z-dir*w*.5
  g.quad(enamel,[x,y+h,a],[x,y,a],[x,y,b],[x,y+h,b],label(key))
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
    ctx.font=(i%4===1?'600':'700')+' 71px "Noto Sans CJK SC",Arial,sans-serif'
    if(vertical.has(key)){
      const n=text.length
      for(let j=0;j<n;j++){
        ctx.save()
        ctx.translate((j-(n-1)/2)*w*.914/n,0)
        ctx.rotate(-Math.PI/2)
        ctx.scale(1,4/n)
        ctx.fillText(text,0,-3)
        ctx.restore()
      }
    }else{
      ctx.scale((w-34)/ctx.measureText(text).width,1)
      ctx.fillText(text,0,-3)
    }
    ctx.restore()
  })
  ink=new CanvasTexture(sheet)
  ink.anisotropy=4
  return ink
}
