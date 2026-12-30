import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {Survey,index} from '../src/engine/survey/data.js'
import {drawBlocks} from '../cities/xian/blocks/view.js'

function estate(x,z,w,h,reverse){
  const left=x-w/2,right=x+w/2,top=z-8,bottom=z+8
  const pts=reverse?[left,top,left,bottom,right,bottom,right,top]:[left,top,right,top,right,bottom,left,bottom]
  const f={x,z,h,left,right,top,bottom,pts,type:2,flags:4,bot:0}
  const data=Object.assign(Object.create(Survey.prototype),{
    buildings:[f],places:[],walls:new Map(),lines:new Map(),land:()=>410,base:()=>410,zone:()=>1
  })
  index(data.walls,f,2.4)
  return data
}

// Look straight at a row of apartments. The balcony returns can disappear
// with distance, but a lit window should stay in its original bay and floor.
function sample(data,level,compact){
  const root=new Group()
  drawBlocks(root,data,data,level,{compact:{value:compact}})
  const {left,right,top,bottom,h}=data.buildings[0]
  const walls=[]
  for(const side of [-1,1]){
    const z=side>0?bottom+4:top-4
    for(const y of [420,410+h-5]){
      for(let x=left+.61;x<right;x+=1.48){
        const ray=new Raycaster(new Vector3(x,y,z),new Vector3(0,0,-side),0,5)
        const hit=ray.intersectObject(root)[0]
        assert.ok(hit,'Gap in the apartment wall')
        const {uv,object,face}=hit
        const paint=object.geometry.attributes.coat
        walls.push([uv.x,uv.y,paint.getW(face.a),paint.getX(face.a),paint.getY(face.a),paint.getZ(face.a)])
      }
    }
  }
  return walls
}

const towers=[estate(-4551,5080,71,78,true),estate(-1061,-9332,38.5,33,false),estate(-4556,5132,91,81,false)]
for(const data of towers)for(const compact of [true,false]){
  const near=sample(data,2,compact)
  assert.ok(new Set(near.map(p=>p[2])).size>=3,'Missing stair or balcony bays')
  for(const level of [1,0]){
    const distant=sample(data,level,compact)
    for(const [i,[u,v,...panels]] of near.entries()){
      const [a,b,...coat]=distant[i]
      assert.ok(Math.abs(a-u)<.002&&Math.abs(b-v)<.005,'Shifted window at level '+level)
      assert.deepEqual(coat,panels,'Changed apartment finish at level '+level)
    }
  }
}

function deck(measured){
  const data=estate(-4550.65625,5079.75,71,78,true)
  const f=data.buildings[0]
  f.flags=measured?4:0
  const root=new Group()
  drawBlocks(root,data,data,2,{compact:{value:true}})
  const y=410+f.h
  let count=0
  for(let x=f.left+1;x<f.right-1;x+=.75){
    for(let z=f.top+1;z<f.bottom-1;z+=.75){
      const ray=new Raycaster(new Vector3(x,y+4,z),new Vector3(0,-1,0),0,6)
      const hit=ray.intersectObject(root)[0]
      assert.ok(hit,'Gap in apartment roof')
      const rise=hit.point.y-y
      assert.ok(rise>=-.001&&rise<=.221,'Deck should remain walkable')
      if(rise>.05)count++
    }
  }
  return count
}

assert.equal(deck(true),0,'Keep the surveyed roof free of inferred equipment')
assert.ok(deck(false)>0,'Expected low vent covers on a long flat roof')
console.log('Xi’an apartments retain their window grids, surveyed roof heights and walkable decks')
