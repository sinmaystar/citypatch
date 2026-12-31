import {Group,LOD,Object3D} from 'three'
import {random,spotSeed} from '../../../src/engine/sampling.js'
import {cutFlowerBed} from '../streets/sprigs.js'
import {frame} from '../zhonglou/architecture.js'
import {M} from '../mall/material.js'
import {paint} from '../heritage/finishes.js'
import {trim,basalt,mortar} from './surfaces.js'
import {terrace} from './decks.js'

const {PI,cos,sin,ceil,min,hypot}=Math
const leaf=paint(0x485235,.043,2)
const ipe=paint(0x905f42,.08,8)
const red=paint(0x784237,.09,8)
const colours=[0xe88638,0xe8c045,0xbd5043,0xce7d9d,0xd9c5c2,0x969bcf]

function stems(group,s,uniforms){
  const rng=random(spotSeed(s.x*64,s.z*64))
  const sprays=cutFlowerBed(rng)
  const a=s.a?s.a-.54:s.w/2-.091,b=s.b?s.b-.54:s.d/2-.091
  const steps=ceil(a*6.3),rows=ceil(b*6.3),tone=2*Math.floor(rng()*3)
  for(let i=0;i<steps;i++)for(let j=0;j<rows;j++){
    const u=(i+.32+.36*rng())/steps*2-1,v=(j+.32+.36*rng())/rows*2-1
    if(s.a&&u*u+v*v>.998)continue
    const x=s.x+u*a,z=s.z+v*b
    const g=.122*sin(1.174*x+z)+.071*cos(.768*z)
    const flower=rng()<.63+.72*g
    const tint=flower?colours[tone+(g>0?1:0)]:rng()<.5?0x718331:0x455d2d
    sprays.plant(rng()*PI,x,z,s.y+s.h-.079,.243+g*.52,.484+rng()*.195,.11,flower,tint)
  }
  sprays.put(group,uniforms,'Qujiang Joy City / seasonal pots')
}

function planter(root,s,uniforms){
  const group=new Group(),lod=new LOD()
  lod.position.set(s.x,s.y,s.z)
  group.position.copy(lod.position).negate()
  lod.addLevel(group,0)
  lod.addLevel(new Object3D(),46+hypot(s.w??s.a,s.d??s.b),.098)
  lod.update=camera=>{
    LOD.prototype.update.call(lod,camera)
    if(group.visible&&!group.children.length)stems(group,s,uniforms)
  }
  root.add(lod)
}

export function terraceGarden(root,batch,site,uniforms){
  const level=batch.level
  if(level<0)return
  const m=frame(batch,0,0,0)
  for(const {x,z,treads,h} of site.stages){
    const start=treads[0]
    if(level===0){
      m.box(x,terrace,z,start.w,h,start.d,mortar)
      continue
    }
    for(const [i,{y,w,d}] of treads.entries()){
      const s=i===treads.length-1
      m.box(x,y-.009,z,w,.168,d,s?M.street:mortar)
      const a=min(.098,d*.125)
      m.floor(x-w/2,z-d/2,x+w/2,z-d/2+a,y+.162,basalt)
      m.floor(x-w/2,z+d/2-a,x+w/2,z+d/2,y+.162,basalt)
      if(i%2)continue
      for(const k of [-1,1])m.wall(x-w/2+.24,y+.049,x+w/2-.24,y+.074,z+k*(d/2+.015),M.cove)
    }
  }
  for(const box of site.boxes){
    const {x,z,y,w,h,d}=box
    const long=w>d
    m.box(x,y,z,w,h,d,long?mortar:basalt)
    if(level<1)continue
    m.box(x,y+h-.09,z,w+.036,.09,d+.031,long?M.alloy:mortar)
    m.floor(x-w/2+.05,z-d/2+.05,x+w/2-.05,z+d/2-.05,y+h+.008,leaf)
    if(!long)m.wall(x-w/2+.06,y+.073,x+w/2-.06,y+.109,z+d/2+.008,M.cove)
  }
  for(const {x,y,z,w,s} of site.benches){
    for(const u of [-.39,.39])m.box(x+w*u,y,z,.096,.421,.53,trim)
    for(let i=0;i<5;i++){
      m.box(x,y+.418,z-.232+i*.116,w,.069,.098,i%2?red:ipe)
    }
    m.box(x,y+.498,z-s*.312,w,.443,.066,ipe)
    if(level===2)for(let j=0;j<3;j++){
      m.box(x,y+.592+j*.117,z-s*.268,w,.068,.027,red)
    }
  }
  if(level===2)for(const plot of [...site.areas,...site.boxes])planter(root,plot,uniforms)
}
