import {Color,InstancedMesh,LOD,Matrix4,Vector3} from 'three'
import {random} from '../../../src/engine/sampling.js'
import {warrior} from './warrior.js'
import {horse} from './horse.js'
import {clayFinish} from './clay.js'
import {bed} from './museum.js'
import {P} from './materials.js'
import {spacing,bench} from './excavation.js'

const {sin,cos,PI,floor}=Math
const models=new Map()
const colours=[
  0xccbca7,0xc3baaf,0xd3cabd,0xb3afa4,0xd2cbbf,0xb6a79e,
  0xbfbcb4,0xb9aca2,0xcebaa4,0xb2b2aa,0xd0c4ba,0xdecdc1
]
const hue=colours.map(c=>new Color(c))
const mount=3

function model(detail,style){
  const id=detail*4+style
  if(!models.has(id))models.set(id,style===mount?horse(detail):warrior(detail,style))
  return models.get(id)
}

// Keep the nearest ranks and the conservation yard independent. A single
// LOD at the centre of the hall would miss both when walking the circuit.
function cluster(root,site,items,style,material,compact){
  const c=cos(site.angle),s=sin(site.angle)
  let x=0,y=0,z=0
  for(const f of items){x+=f.x;y+=f.y;z+=f.z}
  x/=items.length;y/=items.length;z/=items.length
  const lod=new LOD()
  lod.position.set(site.x+c*x-s*z,site.y+y,site.z+s*x+c*z)
  lod.rotation.y=-site.angle
  const matrix=new Matrix4(),scale=new Vector3()
  const ranges=compact?[0,4.5,13,31]:[0,6.7,16.1,43]
  for(let i=0;i<4;i++){
    const mesh=new InstancedMesh(model(3-i,style),material,items.length)
    mesh.name=style===mount?'Qin chariot horses':'Qin clay figures'
    for(let j=0;j<items.length;j++){
      const f=items[j]
      scale.set(f.w,f.h,f.w)
      matrix.makeRotationY(f.yaw).scale(scale).setPosition(f.x-x,f.y-y,f.z-z)
      mesh.setMatrixAt(j,matrix)
      mesh.setColorAt(j,hue[f.tint])
    }
    lod.addLevel(mesh,ranges[i],.084)
  }
  root.add(lod)
}

function formation(add){
  const randomValue=random(2104)
  const noise=()=>randomValue()-.5
  function unit(x,z,y=bed,style,yaw=PI/2){
    const kind=style??(randomValue()<.39?0:1)
    add({x:x+.113*noise(),y,z:z+.072*noise(),style:kind,yaw:yaw+.148*noise(),
      w:.937+.124*noise(),h:.953+.082*noise(),tint:floor(randomValue()*hue.length)})
  }
  // Three ranks of vanguard and the two files on the flanks. Each of the
  // nine inner lanes has room for four abreast, including the chariot teams.
  for(let i=0;i<3;i++)for(let j=0;j<68;j++)unit(78.85-i*1.084,(j-33.5)*.802,bed,0)
  for(let i=-4;i<=4;i++){
    const z=i*spacing
    const team=i%2===0
    const count=29+floor(8*noise())
    const horses=5+floor((i+4)*1.32)
    for(let j=0;j<count;j++){
      const x=74.93-j*1.012
      if(team&&j>=horses&&j<horses+4){
        if(j===horses)for(let k=0;k<4;k++)unit(x-.93,z+(k-1.5)*.665,bed,mount)
        continue
      }
      for(let k=0;k<4;k++){
        if(randomValue()<(j>22?.38:j>12?.094:.018))continue
        unit(x,z+(k-1.5)*.68,bed,j===0&&k===1&&team?2:undefined)
      }
    }
  }
  for(const side of [-1,1])for(let i=0;i<33;i++){
    unit(74.9-i*1.044,side*27.92,bed,0,side>0?0:PI)
    if(i%4!==1)unit(74.91-i*1.044,side*26.53,bed,1)
  }
  for(let i=0;i<8;i++){
    for(let j=-10;j<=10;j++){
      if(j===0||j%6===0||randomValue()<.115)continue
      unit(-62.3-i*2.21,j*1.26,bench,i===0&&j%4===0?2:undefined)
    }
    for(const side of [-1,1])unit(-61.9-i*2.55,side*16.25,bench,mount)
  }
  for(const side of [-1,1])for(let i=0;i<7;i++)unit(-81.6,side*(3.1+i*2.12),bench,i%3)
}

export function drawArmy(root,batch,site,u,compact){
  const g=batch.facade(site)
  const material=clayFinish(u),groups=new Map()
  formation(f=>{
    const rx=f.style===mount?.87:.36,rz=f.style===mount?.34:.33
    g.floor(f.x-rx,f.z-rz,f.x+rx,f.z+rz,f.y+.017,P.footprint)
    const cell=floor((f.x+5)/14)+32*floor((f.z+5.5)/11)
    const id=4*cell+f.style
    if(!groups.has(id))groups.set(id,[])
    groups.get(id).push(f)
  })
  for(const group of groups.values())cluster(root,site,group,group[0].style,material,compact)
}
