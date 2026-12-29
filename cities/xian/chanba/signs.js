import * as T from 'three'
import {paint} from '../heritage/finishes.js'
import labels from './signs.json' with {type:'json'}

const keys=Object.keys(labels)
export const sign=id=>paint(0xffffff,1.41,40+keys.indexOf(id),.24)

let ink
export function lettering(){
  if(ink)return ink
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=1024
  const c=canvas.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  const font=' "Noto Sans CJK SC", "Microsoft Yahei", sans-serif'
  for(let i=0;i<keys.length;i++){
    const key=keys[i],seats=key==='seating'
    const x=(i%2)*512,y=(i>>1)*128
    c.fillStyle=seats?'#000000':'#172029'
    c.fillRect(x,y,512,128)
    c.fillStyle='#f8faf7'
    const [title,caption]=labels[key]
    c.font='bold '+(seats?125:74)+'px'+font
    c.fillText(title,x+256,y+(seats?71:51),486)
    c.font='500 24px'+font
    c.fillText(caption,x+256,y+104,488)
  }
  const map=new T.CanvasTexture(canvas)
  map.flipY=false
  map.anisotropy=4
  return ink=map
}
