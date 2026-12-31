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
  const map=new CanvasTexture(canvas)
  map.flipY=false
  map.anisotropy=4
  return map
}

export const signUv=`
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
