import {faces} from './letters.js'
import {CanvasTexture} from 'three'
import {labels} from './mesh.js'
import signs from './signs.json' with {type:'json'}

const large=labels.indexOf('xi')
const digits=Math.ceil(large/8),text=large+6
const rows=digits+Math.ceil((labels.length-text)/2),size=rows*64+512

export function lettering(){
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=size
  const ctx=canvas.getContext('2d')
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.fillStyle='#fff'
  for(const [i,key] of labels.entries()){
    const number=i<large,title=i>=large&&i<text
    const x=title?(i-large)%4*256+128:number?i%8*128+64:(i-text)%2*512+256
    const row=number?Math.floor(i/8):digits+Math.floor((i-text)/2)
    const y=title?size-(i>=large+4?128:384):row*64+33
    ctx.setTransform(1,0,0,1,x,y)
    if(title){
      if(i>=large+4)ctx.transform(1,0,-.073,1,-101,-110)
      else ctx.translate(-110,-110)
      for(const path of faces[key])ctx.fill(new Path2D(path))
      continue
    }
    ctx.font='bold 49px "Noto Sans CJK SC","Microsoft Yahei",sans-serif'
    const width=i<9?56:number?98:488
    const value=number?key:signs[key]
    ctx.scale(width/ctx.measureText(value).width,1)
    ctx.fillText(value,0,0)
  }
  posters(ctx)
  const map=new CanvasTexture(canvas)
  map.flipY=false
  map.anisotropy=4
  return map
}

// Four original landscapes in the two unused title cells. One texture
// serves the signs and the illuminated panels between them.
function posters(ctx){
  const prints=[
    [/* on sign */ '长安夜色','XI’AN','#22173c','#ae3632','#ffdb83'],
    [/* on sign */ '秦岭云海','QINLING','#17655e','#78baa6','#fdf5d6'],
    [/* on sign */ '丝路之旅','SILK ROAD','#ab3329','#eba44b','#ffeaba'],
    [/* on sign */ '关中印象','GUANZHONG','#215580','#8db5bc','#fff4d6']
  ]
  for(const [i,[title,subtitle,sky,land,ink]] of prints.entries()){
    ctx.save()
    ctx.setTransform(1,0,0,1,512+256*(i%2),size-256+(i>>1)*128)
    const gradient=ctx.createLinearGradient(0,0,0,111)
    gradient.addColorStop(0,sky)
    gradient.addColorStop(1,land)
    ctx.fillStyle=gradient
    ctx.fillRect(0,0,256,128)
    ctx.fillStyle=ink
    ctx.beginPath()
    ctx.arc(184+i*8,49-i*4,21,0,Math.PI*2)
    ctx.fill()
    for(let row=0;row<3;row++){
      ctx.globalAlpha=.33+row*.21
      ctx.fillStyle=row===0?ink:sky
      ctx.beginPath()
      ctx.moveTo(0,116)
      for(let x=0;x<=256;x+=4){
        const r=x*.047+row+i
        ctx.lineTo(x,74+10*row+11*Math.sin(r)+5*Math.cos(r*2.1)+3*Math.cos(r*4.5))
      }
      ctx.lineTo(256,116)
      ctx.fill()
    }
    ctx.globalAlpha=1
    ctx.fillStyle=ink
    ctx.font='bold 26px "Noto Sans CJK SC","Microsoft Yahei",sans-serif'
    ctx.fillText(title,74,39)
    ctx.fillRect(25,63,98,1)
    ctx.fillRect(0,106,256,22)
    ctx.font='bold 10px sans-serif'
    ctx.fillText(subtitle,74,77)
    ctx.fillStyle=sky
    ctx.font='bold 11px "Noto Sans CJK SC","Microsoft Yahei",sans-serif'
    ctx.fillText(/* on sign */ '西安北     XIANBEI',188,116)
    ctx.restore()
  }
}

export const signUv=`
  vec2 artwork(vec2 raw,vec2 loc){
    float index=floor((loc.y+192.)/43.);
    vec2 cell=vec2(mod(index,2.),step(0.,loc.x));
    vec2 pos=vec2(516.,${size-252}.)+vec2(256.,128.)*cell;
    return (pos+vec2(raw.x,1.-raw.y)*vec2(248.,120.))/vec2(1024.,${size}.);
  }
  vec2 address(vec2 raw){
    float id=floor(raw.x*.5);
    float hor=mod(raw.x,2.)-.5;
    float k=id-${text}.;
    vec2 pos=vec2(mod(k,2.)*512.+256.+hor*510.,(floor(k*.5)+${digits}.)*64.+63.-62.*raw.y);
    if(id<${large}.){
      pos=vec2(mod(id,8.)*128.+64.+hor*(id<9.?64.:118.),floor(id*.125)*64.+63.-62.*raw.y);
    }else if(id<${text}.){
      float slot=id-${large}.;
      pos=vec2((mod(slot,4.)+.5)*256.+hor*250.,${size-258}.+256.*floor(slot/4.)-252.*raw.y);
    }
    return pos/vec2(1024.,${size}.);
  }
`
