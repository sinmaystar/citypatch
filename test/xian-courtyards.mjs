import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {Survey,index} from '../src/engine/survey/data.js'
import {placement,outline,installSite} from '../cities/xian/courtyards/sites.js'
import {installCourtyards} from '../cities/xian/courtyards/layout.js'
import sites from '../cities/xian/courtyards/sites.json' with {type:'json'}
import {drawBlocks} from '../cities/xian/blocks/view.js'

function survey(){
  return Object.assign(Object.create(Survey.prototype),{
    buildings:[],places:[],points:[],walls:new Map(),lines:new Map(),
    base:f=>f.baseY??410,land:()=>410,zone:()=>1
  })
}

function block(data,x,z,h,reverse=false){
  const left=x-24,right=x+24,top=z-7,bottom=z+7
  const pts=reverse?[left,top,left,bottom,right,bottom,right,top]:[left,top,right,top,right,bottom,left,bottom]
  const f={x,z,h,left,right,top,bottom,pts,type:2,bot:0,flags:4}
  data.buildings.push(f)
  index(data.walls,f,2.4)
  return f
}

function hit(root,x,y,z,dx,dy,dz){
  return new Raycaster(new Vector3(x,y,z),new Vector3(dx,dy,dz),0,120).intersectObject(root)[0]?.point
}

for(const reverse of [false,true])for(const compact of [false,true]){
  const data=survey(),uniforms={compact:{value:compact}}
  const a=block(data,4200,1107,19.3,reverse)
  const b=block(data,4200,1177,79.6,reverse)
  for(const level of [1,2]){
    const root=new Group()
    drawBlocks(root,data,data,level,uniforms)
    root.updateMatrixWorld(true)
    for(const f of [a,b]){
      const y=419
      const room=[]
      for(let u=f.left+.25;u<f.right;u+=.5){
        const p=hit(root,u,y,f.bottom+3,0,0,-1)
        assert.ok(p?.z>=f.bottom-.001,'No gap between rooms')
        room.push(p.z-f.bottom)
        assert.ok(hit(root,u,411.5,f.top-3,0,0,1).z<=f.top+.001,'Continuous ground floor')
      }
      assert.ok(room.filter(d=>d>.53).length>12,'South-facing stacks should project beyond the wall')
      assert.ok(room.filter(d=>d<.1).length>12,'Leave recessed rooms between stacks')
      const side=room.findIndex((d,i)=>i>0&&room[i-1]<.1&&d>.53)
      assert.ok(side>0)
      const edge=hit(root,f.left+side*.5-.25,y,f.bottom+.36,1,0,0)
      assert.ok(edge&&edge.x<f.left+side*.5+.3,'The balcony must have a side return')
      assert.ok(Math.abs(hit(root,f.x,520,f.z,0,-1,0).y-(410+f.h))<.002,'Keep the surveyed roof datum')
    }
  }
}
console.log('Xi’an apartment bays, recessed rooms and side returns on both survey windings')

function visible(root,x,z){
  const camera=new PerspectiveCamera()
  camera.position.set(x,411.7,z)
  camera.updateMatrixWorld()
  root.traverse(o=>{if(o.isLOD)o.update(camera)})
  let triangles=0
  root.traverseVisible(o=>{
    if(!o.isMesh)return
    const {index,attributes}=o.geometry
    triangles+=index.count/3
    assert.ok(attributes.position.array.every(Number.isFinite))
  })
  return triangles
}

for(const compact of [false,true]){
  const data=survey(),root=new Group()
  const f=block(data,4374,1417,16.3)
  drawBlocks(root,data,data,2,{compact:{value:compact}})
  root.updateMatrixWorld(true)
  const far=visible(root,f.x,f.z-410)
  const near=visible(root,f.x,f.z-12)
  assert.ok(near>far,'Missing close fittings')
  assert.equal(visible(root,f.x,f.z-410),far,'Fittings still visible after leaving the estate')
  assert.equal(visible(root,f.x,f.z-12),near,'Returning should not duplicate fittings')
  assert.equal(data.inside(f.x,f.top-.3),null)
}
console.log('Xi’an fittings enter and leave the view without a tile reload')

for(const compact of [false,true]){
  const data=survey()
  const f=block(data,3326,6176,79)
  const e={x:f.left,z:f.bottom,c:1,s:0}
  data.districts={trees:[]}
  const items=['garden','rack','car','booth'].map((kind,i)=>placement(data,e,396+i*1190,kind))
  const courts=installCourtyards(data)
  assert.equal(courts.size,0,'A fixture with unrelated source walls should stay empty')
  for(const item of items){
    const {x,z,h,kind}=item
    installSite(data,item,outline(item))
    assert.ok(data.inside(x,z))
    assert.equal(data.ground(x,z),410+h)
    assert.ok(data.push({x,z},410,.32,1.75,.26))
    assert.equal(data.inside(x,f.bottom+1.03),null)
    assert.equal(data.inside(x,z+2.08),null)
    if(kind==='rack')assert.equal(data.soffit(x,z,410),412.29)
  }
  assert.equal(data.districts.trees.length,1)
  courts.set(f,items)
  assert.equal(installCourtyards(data),courts)
  const root=new Group()
  drawBlocks(root,data,data,2,{compact:{value:compact}})
  root.updateMatrixWorld(true)
  visible(root,f.x,f.bottom+7)
  for(const item of items){
    const {x,z,h,kind}=item
    const roof=hit(root,x,420,z,0,-1,0)
    assert.ok(roof&&Math.abs(roof.y-(410+h))<.14,kind+' surface should meet the installed height')
    assert.ok(hit(root,x,410+h*.5,z+2.4,0,0,-1)?.z>=z-1.1,kind+' visible from the court')
  }
}
console.log('Xi’an garden, charging shelter, car and guard booth occupy their marked spaces')

const source=sites.find(row=>row[3]===-1&&row[4]<4800&&row[5]==='car')
const [building,x8,z8,,cm,,lift]=source
for(const state of ['retained','replaced','unrelated']){
  const data=survey()
  const x=x8/8+(state==='unrelated'?.125:0),z=z8/8
  const f={x:x+26,z:z-6,pts:[x,z,x,z-12,x+52,z-12,x+52,z]}
  data.buildings[building]=f
  data.tile=()=>({buildings:state==='replaced'?[]:[f]})
  data.districts={trees:[]}
  const courts=installCourtyards(data)
  if(state==='retained'){
    const place=courts.get(f).find(p=>p.kind==='car'&&Math.abs(p.x-x-cm*.01)<.001)
    assert.ok(place&&data.inside(place.x,z+3.86))
    assert.ok(lift>=2&&Math.abs(place.y-410-lift*.01)<.001)
  }else{
    assert.equal(courts.size,0)
    assert.equal(data.walls.size,0)
  }
}
console.log('Xi’an court anchors track the actual surveyed edge and skip replacement buildings')

for(const height of [16,76]){
  const data=survey(),root=new Group()
  const f=block(data,996,2147,height)
  f.flags=0
  drawBlocks(root,data,data,2,{compact:{value:false}})
  root.updateMatrixWorld(true)
  visible(root,f.x,f.z)
  const deck=410+height
  const roof=(dx,dz)=>hit(root,f.x+dx,deck+10,f.z+dz,0,-1,0)?.y
  assert.ok(Math.abs(roof(-18,2)-deck)<.003)
  if(height<17){
    assert.ok(roof(5.4,-.49)>deck+.38,'Collector missing from the usable part of the deck')
    assert.ok(Math.abs(roof(0,-.49)-deck)<.003,'Leave a passage between the collectors')
  }else{
    assert.ok(roof(0,1)>deck+3,'Missing mechanical penthouse')
    assert.ok(roof(-18,6.91)>deck+.18,'Missing coping on the flat section')
  }
  assert.equal(roof(0,8.5),undefined,'Roof should stop at the facade')
}
console.log('Xi’an deck setbacks and clearances around the roof plant and collectors')
