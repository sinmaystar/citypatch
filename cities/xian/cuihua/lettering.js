import {CanvasTexture,SRGBColorSpace} from 'three'
import {paint} from '../heritage/finishes.js'
import labels from './inscriptions.json' with {type:'json'}

const keys=Object.keys(labels)
const paper=['#f4f5f2','#fdc832','#112451','#92132c','#955635','#934848','#6a382b','#20483f']
export const inscription=key=>paint(0xffffff,0,40+keys.indexOf(key),.19)
export const backing=key=>paint(parseInt(paper[keys.indexOf(key)].slice(1),16),0,0,.19)

let texture
export function lettering(){
  if(texture)return texture
  const atlas=document.createElement('canvas')
  atlas.width=atlas.height=1024
  const c=atlas.getContext('2d')
  c.textAlign='center'
  c.textBaseline='middle'
  const family=' "Noto Sans CJK SC","Microsoft Yahei",sans-serif'
  function label(text,x,y,size,width=462,weight=800){
    c.font=weight+' '+size+'px'+family
    c.fillText(text,x,y,width)
  }
  for(const [i,key] of keys.entries()){
    const text=labels[key]
    c.save()
    c.translate((i%2)*512,(i>>1)*256)
    c.fillStyle=paper[i]
    c.fillRect(0,0,512,256)
    c.fillStyle=key==='ridge'?'#271609':'#fffdfa'
    if(key==='peak'){
      c.fillStyle='#145334'
      label(text[0],191,124,218,349)
      c.beginPath()
      c.moveTo(367,218)
      for(const [x,y] of [[409,33],[427,78],[446,14],[509,221],[467,158],[438,88],[428,150],[411,110]])c.lineTo(x,y)
      c.fill()
    }else if(key==='ridge'||key==='wind'){
      c.strokeStyle=c.fillStyle
      c.lineWidth=5
      c.strokeRect(17,13,478,230)
      label(text[0],256,38,41,421)
      for(let j=1;j<5;j++)label(text[j],299,38+43*j,39,355,j===1?900:700)
      for(let j=0;j<4;j++)c.fillRect(37+j*17,214-j*13,17,14+j*13)
      c.beginPath()
      c.arc(59,118,10,0,Math.PI*2)
      c.fill()
      c.lineWidth=11
      for(const [x,y] of [[45,202],[69,185],[78,148],[51,159]]){
        c.beginPath()
        c.moveTo(56,132)
        c.lineTo(x,y)
        c.stroke()
      }
    }else if(key==='geology'){
      for(let j=0;j<7;j++)label(text[j],256,[32,68,91,127,156,196,224][j],
        [29,18,18,27,25,20,20][j],456,j===0||j===3?800:500)
    }else{
      label(text[0],256,72,96,466,key==='poem'?500:800)
      label(text[1],256,182,i>=6?62:96,466,key==='poem'?500:800)
    }
    c.restore()
  }
  texture=new CanvasTexture(atlas)
  texture.colorSpace=SRGBColorSpace
  texture.flipY=false
  texture.anisotropy=4
  return texture
}
