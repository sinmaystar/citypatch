import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {Survey,index} from '../src/engine/survey/data.js'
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
