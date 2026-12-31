import {Group,LOD,Object3D} from 'three'
import {contains} from '../../../src/engine/survey/data.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'
import {lightKind,paint} from '../heritage/finishes.js'
import {freeOfWalls} from '../streets/verge.js'
import {cutFlowerBed} from '../streets/sprigs.js'

const {ceil,hypot,cos,sin,PI}=Math
const rim=paint(0x969386,.29,3,.037,lightKind.granite)
const edge=paint(0x807c71,.21,3,.061,lightKind.granite)
const colours=[0xbc3036,0xeaac42,0xa6354f,0xefcd85]

function edging(shell,f,top){
  const g=shell.facade({x:0,y:0,z:0,angle:0})
  const p=f.pts
  const lip=f.kind==='forest'?.061:.128
  for(let j=0;j<p.length;j+=2){
    const k=(j+2)%p.length
    const x=p[j],z=p[j+1],dx=p[k]-x,dz=p[k+1]-z
    const len=hypot(dx,dz)
    if(len<.025)continue
    const count=ceil(len/(shell.level===2?1.21:4.73))
    const vertex=(t,w,h)=>{
      const a=x+dx*t+dz*w/len,b=z+dz*t-dx*w/len
      return [a,top(a,b)+h,b]
    }
    for(let i=0;i<count;i++){
      const a=(i+.003)/count,b=(i+.997)/count
      const l=vertex(a,-.068,lip),r=vertex(b,-.068,lip)
      const q=vertex(b,.068,lip),s=vertex(a,.068,lip)
      g.quad(rim,l,r,q,s)
      g.quad(edge,l,r,vertex(b,-.068,-.077),vertex(a,-.068,-.077))
      g.quad(edge,s,q,vertex(b,.068,-.077),vertex(a,.068,-.077))
    }
  }
}

function cuttings(root,f,data,u){
  const {top}=data.cien
  const sill=top(f.left,f.top)+.19
  const {left,right,bottom,top:north}=f
  const rng=random(spotSeed(left*8,north*8))
  const flowers=cutFlowerBed(rng)
  const warm=rng()<.4?3:1,cool=rng()<.54?2:0
  const width=right-left
  for(let i=0;north+i*.371<bottom;i++){
    for(let j=0;left+j*.357<right;j++){
      const x=left+(j+.437+.25*(i%2)+.262*rng())*.357
      const z=north+(i+.348+.36*rng())*.371
      if(!contains(f,x,z)||!freeOfWalls(data,x,z,.45,sill))continue
      const wave=.5+.312*sin((x-left)*6.28/width)+.146*cos(z*1.967)
      const flower=wave+.337*rng()>.42
      const shade=flower?colours[wave>.638?warm:cool]:0x4d642a
      flowers.plant(rng()*PI,x,z,top(x,z),.174+wave*.101,.441+.197*rng(),.032,flower,shade)
    }
  }
  flowers.put(root,u,'Ci’en seasonal flowers')
}

export function planting(root,shell,f,data,u){
  if(shell.level<0)return
  const {top}=data.cien
  edging(shell,f,top)
  if(shell.level<2||f.kind!=='flowerbed')return
  const lod=new LOD(),detail=new Group()
  const x=(f.left+f.right)/2,z=(f.top+f.bottom)/2
  lod.position.set(x,top(x,z),z)
  detail.position.copy(lod.position).negate()
  lod.addLevel(detail,0)
  lod.addLevel(new Object3D(),38+.5*hypot(f.right-f.left,f.bottom-f.top),.069)
  lod.update=camera=>{
    LOD.prototype.update.call(lod,camera)
    if(detail.visible&&!detail.children.length)cuttings(detail,f,data,u)
  }
  root.add(lod)
}
