import {CanvasTexture} from 'three'
import {labels} from './mesh.js'
import signs from './signs.json' with {type:'json'}

const large=labels.indexOf('xi')
const digits=Math.ceil(large/8),text=large+6
const rows=digits+Math.ceil((labels.length-text)/2),size=rows*64+512

// Original brush outlines for the two older roof letters, in the same
// physical sign atlas as the typeset directions and platform numbers.
const xi=[
  'M14 33 Q44 35 93 29 L169 18 Q186 16 201 29 Q205 35 193 35 Q87 40 35 53 Q21 53 14 33',
  'M22 81 Q46 83 49 92 L46 171 Q51 191 41 205 Q28 202 28 180 Q28 108 22 81',
  'M32 87 Q74 76 141 69 Q170 64 185 57 Q209 68 206 78 Q200 85 197 99 L185 173 Q182 196 165 202 L157 182 Q173 141 177 82 Q116 84 46 103',
  'M76 42 Q103 48 103 57 L93 94 Q85 133 54 151 L48 148 Q79 107 76 42',
  'M119 33 Q141 37 143 46 L133 103 Q130 119 141 117 L156 107 L159 103 L165 121 Q164 134 138 134 Q109 133 112 109 Q122 61 119 33',
  'M33 171 Q60 173 141 160 Q160 155 175 174 L169 178 Q86 181 43 191 L33 187'
]
const an=[
  'M96 7 Q133 16 136 30 Q135 49 120 48 Q113 45 96 7',
  'M44 45 Q50 57 47 74 Q42 99 24 98 Q11 87 25 72 Q37 61 44 45',
  'M40 61 Q123 48 177 39 Q197 28 214 60 L181 74 L160 88 Q166 74 175 57 Q114 61 49 79',
  'M91 71 Q116 72 119 83 L82 143 Q147 151 172 177 Q193 197 184 210 Q177 215 168 205 Q129 165 61 155 L56 142 Q89 97 91 71',
  'M143 95 Q166 106 160 116 Q134 199 16 209 L11 205 Q115 176 143 95',
  'M9 118 Q64 115 145 103 L187 95 Q206 90 217 109 Q219 114 207 114 L151 116 Q72 124 28 137 Q13 133 9 118'
]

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
    if(title&&i>=large+4){
      ctx.transform(1,0,-.073,1,-101,-110)
      for(const path of key==='xiBrush'?xi:an)ctx.fill(new Path2D(path))
      continue
    }
    ctx.font=title?'bold 206px "Noto Serif CJK SC",KaiTi,serif':
      'bold 49px "Noto Sans CJK SC","Microsoft Yahei",sans-serif'
    const width=title?211:i<9?56:number?98:488
    const value=number?key:signs[key]
    ctx.scale(width/ctx.measureText(value).width,1)
    ctx.fillText(value,0,0)
    if(title){
      ctx.strokeStyle='#fff'
      ctx.lineWidth=3
      ctx.strokeText(value,0,0)
    }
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
