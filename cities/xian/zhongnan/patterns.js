import * as T from 'three'
import {paintedBays} from '../heritage/painting.js'
import {random} from '../../../src/engine/sampling.js'
import {landscape} from './cobalt.js'
import labels from './inscriptions.json' with {type:'json'}

const size=256
const names=Object.keys(labels)
export const page=id=>17+names.indexOf(id)

function lattice(c){
  c.fillStyle='#51403b'
  c.fillRect(0,0,size,size)
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){
    const x=51.2*i,y=51.2*j
    c.fillStyle=(i+3*j)%4?'#ddcca4':'#d6bd92'
    c.fillRect(x+3,y+3,45.2,45.2)
    c.lineWidth=5
    c.strokeStyle='#6e2114'
    c.strokeRect(x+1,y+1,50,50)
    c.strokeRect(x+12,y+12,27,27)
    for(const k of [1,-1]){
      c.beginPath()
      c.moveTo(x+25.6+25*k,y+25.6-25)
      c.lineTo(x+25.6+13*k,y+25.6-13)
      c.moveTo(x+25.6+25*k,y+25.6+25)
      c.lineTo(x+25.6+13*k,y+25.6+13)
      c.stroke()
    }
  }
}

function relief(c){
  c.fillStyle='#dedcd6'
  c.fillRect(0,0,size,size)
  for(const [color,offset] of [['#aaa498',0],['#fffdfa',3]]){
    c.save()
    c.translate(0,offset)
    c.lineWidth=3
    c.strokeStyle=color
    c.strokeRect(7,13,242,230)
    for(const k of [-1,1]){
      c.save()
      c.translate(128,123)
      c.scale(k,1)
      c.stroke(new Path2D('M0 65 C24 65 31 -49 78 -49 C126 -49 115 83 78 70 C51 60 51 0 76 0 Q97 4 82 38'))
      c.stroke(new Path2D('M38 -23 Q28 -97 96 -76 Q58 -65 38 -23 M28 28 Q53 35 56 70 Q33 65 28 28'))
      for(let i=0;i<4;i++){
        c.rotate(Math.PI*.25)
        c.beginPath()
        c.ellipse(0,-23,7,27,0,0,Math.PI*2)
        c.stroke()
      }
      c.restore()
    }
    c.restore()
  }
}

function inscription(c,id){
  const vertical=id==='zizhulin'
  c.fillStyle=vertical?'#e3d7b6':'#231d19'
  c.fillRect(0,0,size,size)
  const letters=Array.from(labels[id]),n=letters.length
  c.save()
  if(vertical)c.translate(0,14)
  c.scale(vertical?.596:1/n,vertical?.934/n:1)
  c.textAlign='center'
  c.textBaseline='middle'
  c.font='bold 209px "STKaiti","KaiTi","Noto Serif CJK SC",serif'
  c.fillStyle=vertical?'#ec232f':'#e0bd71'
  c.shadowColor=vertical?'#4b352e':'#100905'
  c.shadowBlur=4
  c.shadowOffsetY=vertical?-1:2
  for(const [j,ch] of letters.entries()){
    c.fillText(ch,vertical?128/.596:128+j*size,119+(vertical?j*size:0))
  }
  c.restore()
}

export function marks(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const pages=7+names.length
  const bytes=new Uint8Array(size*size*4*pages)
  function store(i){
    bytes.set(ctx.getImageData(0,0,size,size).data,i*size*size*4)
  }
  paintedBays(ctx,store,0,random(306725))
  lattice(ctx)
  store(4)
  relief(ctx)
  store(5)
  landscape(ctx,random(41216))
  store(6)
  for(const [i,name] of names.entries()){
    inscription(ctx,name)
    store(7+i)
  }
  const atlas=new T.DataArrayTexture(bytes,size,size,pages)
  atlas.colorSpace=T.SRGBColorSpace
  atlas.wrapS=atlas.wrapT=T.RepeatWrapping
  atlas.magFilter=T.LinearFilter
  atlas.minFilter=T.LinearMipmapLinearFilter
  atlas.generateMipmaps=atlas.needsUpdate=true
  return atlas
}
