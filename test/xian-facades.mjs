import assert from 'node:assert/strict'
import {Group,Raycaster,Vector3} from 'three'
import {Survey,index} from '../src/engine/survey/data.js'
import {storefront} from '../cities/xian/blocks/fronts.js'
import {Shell} from '../cities/xian/blocks/mesh.js'
import {drawBlocks} from '../cities/xian/blocks/view.js'

function estate(x,z,w,h,reverse,depth=16){
  const left=x-w/2,right=x+w/2,top=z-depth/2,bottom=z+depth/2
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

// Cast through a named shop window. Each bay uses one of four atlas
// panels for its contents, independently of the door lighting.
function windowPanels(name,detail={close:false}){
  const result=new Set()
  for(let x=0;x<24;x++){
    const root=new Group(),shell=new Shell(),f={bot:0}
    const edge={x,z:0,w:5.66,c:1,s:0,end:2}
    const letters={byBuilding:new Map([[f,[{name,i:2,t:.5}]]]),slots:new Map([[name,0]])}
    assert.ok(storefront(shell,{inside:()=>false},edge,f,{},0,3.4,detail,letters))
    shell.put(root,undefined,1)
    const ray=new Raycaster(new Vector3(x+1,1.5,2),new Vector3(0,0,-1))
    const {uv,object,face}=ray.intersectObject(root)[0]
    const kind=object.geometry.attributes.coat.getW(face.a)
    result.add(kind*4+Math.floor(uv.x)%4)
  }
  return result
}

const produce=windowPanels('蔬菜水果')
for(const label of ['生鲜超市','社区菜店'])assert.deepEqual(windowPanels(label),produce)
assert.deepEqual(windowPanels('辣子疙瘩'),windowPanels('油泼面'))
assert.deepEqual(windowPanels('鲜榨石榴汁'),windowPanels('咖啡'))
for(const [shop,other] of [['蔬菜水果','家常菜'],['修鞋配钥匙','便利店'],['咖啡','水饺馆']]){
  const panels=windowPanels(shop)
  for(const compact of [true,false])assert.deepEqual(windowPanels(shop,{close:true,compact}),panels)
  for(const id of windowPanels(other))assert.ok(!panels.has(id),shop+' and '+other+' share the same shop window')
}

function schoolRoof(x,z,level){
  const data=estate(x,z,58.3,18.5,false,11.1)
  data.osmUses=['school']
  data.zone=()=>4
  const root=new Group()
  drawBlocks(root,data,data,level,{compact:{value:true}})
  const ray=new Raycaster(new Vector3(x,433,z),new Vector3(0,-1,0))
  const {point,object,face}=ray.intersectObject(root)[0]
  assert.equal(point.y,428.5)
  const paint=object.geometry.attributes.coat
  return [paint.getX(face.a),paint.getY(face.a),paint.getZ(face.a)]
}

for(const level of [2,1,0]){
  const west=schoolRoof(5720,-6966,level)
  assert.ok(west[1]>west[2]+25,'Expected the muted green Chanba classroom roof')
  assert.deepEqual(schoolRoof(5837,-7112,level),west)
  assert.notDeepEqual(schoolRoof(5793,-6966,level),west,'Keep adjoining campus buildings separate')
  assert.notDeepEqual(schoolRoof(5720,-6984,level),west,'Keep the gaps between classroom rows')
  assert.notDeepEqual(schoolRoof(5837,-7039,level),west,'The southeast classroom roof is grey')
}
console.log('Xi’an apartment sightlines, flat roofs, shop displays and Chanba classroom roofs')
