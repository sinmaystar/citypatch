import * as T from 'three'
import labels from './labels.json' with {type:'json'}

const names=Object.keys(labels)
export function sign(name,color){
  const index=names.indexOf(name)
  if(index===-1)throw Error('Unknown inscription '+name)
  return {...color,layer:40+index}
}

const textures=new WeakMap()
export function atlas(u){
  if(textures.has(u))return textures.get(u)
  const canvas=document.createElement('canvas')
  const w=canvas.width=1024,h=canvas.height=112
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.font='bold 92px "STKaiti","KaiTi","Noto Serif CJK SC",serif'
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  ctx.fillStyle='#fff'
  const bytes=new Uint8Array(w*h*names.length)
  for(const [j,name] of names.entries()){
    ctx.clearRect(0,0,w,h)
    const text=Array.from(labels[name])
    const dx=w/text.length
    ctx.save()
    ctx.scale(dx/104,1)
    text.forEach((c,i)=>ctx.fillText(c,(i+.5)*104,h*.48))
    ctx.restore()
    const {data}=ctx.getImageData(0,0,w,h)
    for(let k=0;k<w*h;k++)bytes[w*h*j+k]=data[4*k+3]
  }
  const a=new T.DataArrayTexture(bytes,w,h,names.length)
  a.format=T.RedFormat
  a.anisotropy=4
  a.minFilter=T.LinearMipmapLinearFilter
  a.magFilter=T.LinearFilter
  a.needsUpdate=a.generateMipmaps=true
  textures.set(u,a)
  return a
}
