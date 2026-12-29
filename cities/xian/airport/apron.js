import * as T from 'three'
import {CityKit} from '../../../src/models/structures/kit.js'
import {spans} from '../streets/junctions.js'
import {profile} from '../geo/ribbon.js'
import {strips} from './layout.js'
import {fabric} from './windsock.js'

const {min,abs,cos,sin}=Math
const tin=0x8a9190,yellow=0xedb735,concrete=0x999b92
const charts=new WeakMap()

export function guideLines(k,data,f,tile,level){
  if(f.h>=35||!level)return
  spans(tile,f,part=>{
    const at=profile(data,f,part)
    const {first,last,step}=part
    for(let j=first;j<last;j+=3){
      const a=step*j,b=step*min(j+3,last)
      const [x,,z]=at((a+b)/2,0)
      if(strips.some(s=>abs(s.across(x,z))<s.width/2-2&&s.along(x,z)>0&&s.along(x,z)<s.length))continue
      const band=(w,h,c)=>k.face(c,at(a,-w,h),at(a,w,h),at(b,w,h),at(b,-w,h))
      band(.226,.017,0x393830)
      band(.105,.026,0xefbb36)
    }
  })
}

function diagram(u,list){
  if(charts.has(u))return charts.get(u)
  const c=document.createElement('canvas'),rows=Math.ceil(list.length/4)
  c.width=2048
  c.height=rows*128
  const ctx=c.getContext('2d')
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.font='bold 72px sans-serif'
  list.forEach(({ref,strip},i)=>{
    ctx.setTransform(1,0,0,1,i%4*512,Math.floor(i/4)*128)
    ctx.fillStyle='#1d2021'
    ctx.fillRect(0,0,512,128)
    ctx.strokeStyle=ctx.fillStyle='#ffe354'
    ctx.lineWidth=5
    ctx.strokeRect(7,7,146,114)
    ctx.fillText(ref,80,65,131)
    ctx.fillStyle='#c91d16'
    ctx.fillRect(159,3,350,122)
    ctx.fillStyle='#fff7eb'
    ctx.fillText(strip,334,65,337)
  })
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const material=new T.MeshLambertMaterial({side:T.DoubleSide,map,
    emissive:0xffffff,emissiveMap:map})
  material.onBeforeCompile=s=>{
    s.uniforms.sgNight=u.sgNight
    s.fragmentShader='uniform float sgNight;\n'+s.fragmentShader
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=.08+sgNight*.87;')
  }
  const result={material,rows}
  charts.set(u,result)
  return result
}

function board(root,k,item,list,u){
  const {x,y,z,yaw,stop}=item
  const dx=cos(yaw),dz=sin(yaw)
  const point=(a,b)=>[x+dx*a-dz*.181,y+b,z+dz*a+dx*.181]
  k.box(concrete,x,y+.083,z,5.37,.181,.761,yaw)
  k.box(0x242424,x,y+.792,z,5.045,1.04,.335,yaw)
  for(const a of [-2.1,0,2.1]){
    const b=point(a,.218)
    k.box(tin,b[0]+dz*.18,b[1],b[2]-dx*.18,.165,.31,.19,yaw)
  }
  for(let i=0;i<4;i++){
    const t=i*.416-.616
    const position=(a,w)=>k.box(yellow,stop[0]+dx*a+dz*t,y+.105,stop[1]+dz*a-dx*t,w,.014,.205,yaw)
    if(i<2)position(0,22)
    else for(let j=-4;j<=4;j++)position(2.4*j,1.24)
  }
  const {material,rows}=diagram(u,list)
  const i=list.indexOf(item),a=i%4*.25,b=1-Math.floor(i/4)/rows
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([point(-2.5,.286),point(2.5,.286),
    point(2.5,1.299),point(-2.5,1.299)].flat(),3))
  g.setAttribute('uv',new T.Float32BufferAttribute([a,b-1/rows,a+.25,b-1/rows,a+.25,b,a,b],2))
  g.setIndex([0,1,2,2,3,0])
  g.computeVertexNormals()
  root.add(new T.Mesh(g,material))
}

function windsock(root,u,k,lamp,{x,y,z}){
  k.box(concrete,x,y+.153,z,1.47,.3,1.47)
  k.rod(tin,[x,y,z],[x,y+7.3,z],.122,.058,8)
  lamp.box(0xe83727,x,y+7.39,z,.21,.24,.21)
  fabric(root,u,x,y,z)
  for(const s of [-1,1])k.rod(tin,[x,y+7.21,z],[x-.19,y+6.48,z+.49*s],.027,.023,4)
}

export function groundEquipment(root,data,tile,level,u,k){
  if(!level)return
  const {stands,dots,signs}=data.airfield
  const items=stands.get(tile.id)
  if(items){
    const gear=new CityKit()
    for(const entry of items){
      if(entry.mast)windsock(root,u,gear,k.strip,entry)
      else board(root,gear,entry,signs,u)
    }
    gear.put(root,'Windsocks and runway holding positions',true)
  }
  for(const {x,y,z,kind} of dots.get(tile.id)??[]){
    if(kind==='stud'){
      if(level===2)k.deck.box(tin,x,y-.088,z,.282,.044,.232)
    }else if(kind==='approach'){
      k.deck.box(concrete,x,y-1.267,z,.55,.25,.55)
      k.deck.rod(yellow,[x,y-1.19,z],[x,y-.13,z],.084,.068,5)
      k.deck.box(0x423930,x,y-.094,z,.245,.194,.255)
      k.strip.box(0xf5dda0,x,y+.034,z,.212,.079,.19)
    }else if(level===2){
      k.deck.rod(yellow,[x,y-.46,z],[x,y-.075,z],.084,.061,6)
      k.strip.box(kind==='taxi'?0x236bff:0xffde96,x,y-.048,z,.126,.147,.125)
    }
  }
}
