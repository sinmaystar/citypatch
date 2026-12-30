import {CanvasTexture} from 'three'
import sites from './sites.json' with {type:'json'}
import annex from './platforms.json' with {type:'json'}
import signs from './signs.json' with {type:'json'}
import {TYPE} from './finish.js'

const list=[...new Set([...sites.map(t=>t[4]),...annex.map(t=>t[2]),...Object.values(signs),'A','A1','A2','B','B1','B2','3','10'])].filter(Boolean)
const height=64*Math.ceil(list.length/3),width=3*384
let atlas

export function words(){
  if(atlas)return atlas
  const node=document.createElement('canvas')
  node.width=width;node.height=height
  const g=node.getContext('2d')
  g.textBaseline='middle'
  g.textAlign='center'
  g.fillStyle='#fff'
  for(let i=0;i<list.length;i++){
    g.font='bold 49px "Noto Sans CJK SC","Microsoft YaHei",sans-serif'
    const word=list[i],w=g.measureText(word).width||1
    g.save()
    g.translate(i%3*384+192,Math.floor(i/3)*64+31)
    g.scale(348/w,1)
    g.fillText(word,0,0)
    g.restore()
  }
  atlas=new CanvasTexture(node)
  atlas.flipY=false
  atlas.anisotropy=4
  return atlas
}

export const signUV=`
  float id=floor(uv.x*.5);
  vec2 start=vec2(mod(id,3.)*384.,floor(id/3.)*64.);
  xaInk=(start+vec2(6.+mod(uv.x,2.)*372.,62.-uv.y*60.))/vec2(${width}.,${height}.);
`

export function legend(m,word,x,z,y,h,side,color=0xe8ebdf,w){
  const text=signs[word]??word
  const slot=list.indexOf(text)
  if(slot<0)throw Error('Unknown station legend '+word)
  const c=Math.abs(side)===1?side:0,s=c?0:-side/2
  const r=.5*(w??(text.length+.18)*h*.824)
  m.sign({x,z,c,s},-r,r,y-h/2,y+h/2,0,TYPE,color,slot)
}
