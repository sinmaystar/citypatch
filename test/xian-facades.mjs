import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,Vector3} from 'three'
import {Survey,index,key} from '../src/engine/survey/data.js'
import {storefront} from '../cities/xian/blocks/fronts.js'
import {BAY} from '../cities/xian/blocks/atlas.js'
import {WINDSCREEN} from '../cities/xian/blocks/glass.js'
import {Shell} from '../cities/xian/blocks/mesh.js'
import {refineWing} from '../cities/xian/blocks/layout.js'
import {drawBlocks} from '../cities/xian/blocks/view.js'
import {massing} from '../cities/xian/terrain/massing.js'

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
  const walls=[],eye=411.6
  for(const side of [-1,1]){
    const z=side>0?bottom+4:top-4
    for(const y of [eye,420,410+h-5]){
      for(let x=left+.61;x<right;x+=1.48){
        const ray=new Raycaster(new Vector3(x,y,z),new Vector3(0,0,-side),0,5)
        const hit=ray.intersectObject(root)[0]
        assert.ok(hit,'Gap in the apartment wall')
        if(y===eye)continue // Entries need coverage but can simplify at distance.
        const {uv,object,face}=hit
        const paint=object.geometry.attributes.coat
        walls.push([uv.x,uv.y,paint.getW(face.a),paint.getX(face.a),paint.getY(face.a),paint.getZ(face.a)])
      }
    }
  }
  return walls
}

const towers=[estate(-4551,5080,71,78,true),estate(-1061,-9332,38.5,33,false),estate(-4556,5132,91,81,false)]
// Include a brick walk-up, a long slab and a short mixed-use lane.
// Even a one-bay rounding difference shifts lit rooms along the wall.
const walkups=[estate(3286,2755,30.4,18.9,false,14),estate(99,5590,66,24,false,17),estate(-5860,4572,15,11.9,true,9)]
for(const data of [...towers,...walkups])for(const compact of [true,false]){
  const near=sample(data,2,compact)
  if(towers.includes(data))assert.ok(new Set(near.map(p=>p[2])).size>=3,'Missing stair or balcony bays')
  for(const level of [1,0]){
    const distant=sample(data,level,compact)
    for(const [i,[u,v,...panels]] of near.entries()){
      const [a,b,...coat]=distant[i]
      assert.ok(Math.abs(a-u)<.002&&Math.abs(b-v)<.005,'Shifted window at level '+level)
      assert.deepEqual(coat,panels,'Changed apartment finish at level '+level)
    }
  }
}

// Both returns of a glazed projection share the same room. The shader
// uses the integer UV pair for the curtains, lit state and colour.
for(const reverse of [true,false])for(const level of [1,2]){
  const root=new Group()
  const data=estate(3530,2960,45.2,67,reverse,14)
  drawBlocks(root,data,data,level,{compact:{value:false}})
  const {left,bottom}=data.buildings[0]
  function room(x,z,dx,dz){
    const ray=new Raycaster(new Vector3(left+x,422,bottom+z),new Vector3(dx,0,dz),0,2)
    const {object,face,uv}=ray.intersectObject(root)[0]
    return [object.geometry.attributes.coat.getW(face.a),Math.floor(uv.x),Math.floor(uv.y)]
  }
  const front=room(5,2,0,-1)
  assert.deepEqual(room(3,.43,1,0),front)
  assert.deepEqual(room(7.5,.43,-1,0),front)
}

function nearFlats(data,compact){
  const root=new Group(),camera=new PerspectiveCamera()
  drawBlocks(root,data,data,2,{compact:{value:compact}})
  const {x,bottom}=data.buildings[0]
  camera.position.set(x,412,bottom+2)
  camera.updateMatrixWorld()
  root.updateMatrixWorld()
  root.traverse(o=>{if(o.isLOD)o.update(camera)})
  root.updateMatrixWorld()
  return root
}

for(const compact of [true,false]){
  const data=estate(3285,2755,30.4,18.9,false,14)
  const root=nearFlats(data,compact)
  const {left,right,top,bottom}=data.buildings[0]
  for(const side of [-1,1]){
    const x=side>0?right:left
    for(let z=top+1;z<bottom-1;z++){
      for(let y=414;y<426;y+=.5){
        const ray=new Raycaster(new Vector3(x+side*2,y,z),new Vector3(-side,0,0),0,2.05)
        const wall=ray.intersectObject(root)[0]
        assert.ok(wall&&wall.distance>1.8,'Found a gap or suspended awning on a blank end wall')
      }
    }
  }
}

// Look into the narrow space behind a condenser on the north wall.
// Both the fan side and the back of the casing must be closed.
for(const compact of [true,false]){
  const data=estate(3286,2755,30.4,18.9,false,14)
  const root=nearFlats(data,compact)
  const {top}=data.buildings[0]
  function housing(offset,direction){
    const ray=new Raycaster(new Vector3(3276.55,417,top-offset),new Vector3(0,0,direction),0,.8)
    return ray.intersectObject(root)[0]
  }
  const face=housing(1,1)
  assert.equal(face.object.geometry.attributes.coat.getW(face.face.a),BAY.fan)
  const rear=housing(.015,-1)
  assert.ok(rear&&rear.distance<.1,'Missing back of the air conditioner')
  for(const side of [-1,1]){
    // The sloping supports should meet the casing on both sides.
    const below=new Vector3(3276.55,416.58,top-.13)
    const ray=new Raycaster(below,new Vector3(side,0,0),0,.46)
    const support=ray.intersectObject(root)[0]
    assert.ok(support&&support.distance>.12,'Missing condenser bracket')
  }
}

// A shallow landing meets a walk-up door and follows the grade.
// A footpath clipping one corner must still keep the whole slab out.
for(const reverse of [true,false])for(const compact of [true,false]){
  const data=estate(3286,2755,30.4,18.9,reverse,14)
  const {right,top}=data.buildings[0]
  const x=right-2.5*30.4/9
  data.land=(a,b)=>410+(a-x)*.02+(b-top)*.012
  const ray=(root,a,d)=>{
    const pos=new Vector3(a,411,top-d)
    return new Raycaster(pos,new Vector3(0,-1,0),0,1.4).intersectObject(root)[0]?.point.y
  }
  const open=nearFlats(data,compact)
  const from=new Vector3(x,411.52,top-2.15)
  const door=new Raycaster(from,new Vector3(0,0,1),0,2.16).intersectObject(open)[0]
  assert.equal(door.object.geometry.attributes.coat.getW(door.face.a),BAY.entry)
  assert.equal(ray(open,x+1.42,.8),undefined,'Landing should fit the threshold width')
  for(const a of [x-1.24,x,x+1.24]){
    for(const d of [.34,.93,1.5]){
      const h=ray(open,a,d)-data.ground(a,top-d,410.35)
      assert.ok(h>.02&&h<.05,'Landing must sit on the terrain')
    }
    assert.ok(ray(open,a,.306)>ray(open,a,.34),'Retain the threshold')
    assert.equal(ray(open,a,1.58),undefined,'Landing should stop outside the door')
  }
  const left=x+1.22,z=top-2
  const lane={left,right:left+6,top:z,bottom:z,pts:[left,z,left+6,z],type:20,h:1,flags:0}
  index(data.lines,lane,.9)
  const blocked=nearFlats(data,compact)
  assert.equal(ray(blocked,x,.8),undefined,'Do not project onto a footpath')
  assert.ok(ray(blocked,x,.25)>410,'Keep the doorstep at a constrained entrance')
  data.lines.clear()
  data.obstacle([left,z,left+.8,z,left+.8,z+.65,left,z+.65],410,.65)
  assert.equal(ray(nearFlats(data,compact),x,.8),undefined,'Avoid the adjacent wall')
}

// Sight through an ajar casement on each long wall. Both the outside
// and the side facing the recess should reflect light.
for(const reverse of [false,true])for(const compact of [false,true]){
  const data=estate(3286,2755,30.4,18.9,reverse,14)
  const root=nearFlats(data,compact)
  const {top,bottom}=data.buildings[0]
  const windows=[[3286.5,415.15,top,-1],[3285.53,415.15,bottom,1]]
  if(!compact)windows.push([3295.75,424.65,top,-1])
  for(const [x,y,z,side] of windows){
    for(const [offset,direction] of [[.78,-side],[.03,side]]){
      const pos=new Vector3(x,y,z+side*offset)
      const hit=new Raycaster(pos,new Vector3(0,0,direction),0,.67).intersectObject(root)[0]
      assert.ok(hit&&hit.distance>.07,'Missing angled timber casement')
      assert.equal(hit.object.geometry.attributes.coat.getW(hit.face.a),WINDSCREEN)
    }
  }
}

// Check the cornice from the side and from directly below. The first
// balcony and its sill meet at an edge without sharing a bottom face.
for(const reverse of [true,false])for(const compact of [true,false]){
  const data=estate(3530,2960,45.2,67,reverse,14)
  const {left,bottom}=data.buildings[0],root=nearFlats(data,compact)
  const origin=new Vector3(left+5,422,bottom+2)
  const glass=new Raycaster(origin,new Vector3(0,0,-1),0,2).intersectObject(root)[0]
  assert.equal(glass.object.geometry.attributes.coat.getW(glass.face.a),BAY.loggia)
  const z=glass.point.z
  for(const [x,dx] of [[3,1],[7.5,-1]]){
    const eye=new Vector3(left+x,422.55,z+.1)
    const hit=new Raycaster(eye,new Vector3(dx,0,0),0,1).intersectObject(root)[0]
    assert.ok(hit&&Math.abs(hit.distance-.5)<.05,'Missing end of the balcony sill')
  }
  const eye=new Vector3(left+5,416,z-.014)
  const hits=new Raycaster(eye,new Vector3(0,1,0),0,.64).intersectObject(root)
  assert.equal(hits.length,1,'The soffit should appear only once')

  // The ground-floor sill has a shallower, sloping section.
  const base=new Vector3(left+5,410.1,bottom+.127)
  const slab=new Raycaster(base,new Vector3(0,1,0),0,1.8).intersectObject(root)[0]
  assert.ok(slab,'Missing underside of stone sill')
  for(const [x,dx] of [[3.7,1],[6.8,-1]]){
    const pos=new Vector3(left+x,slab.point.y+.018,base.z)
    const end=new Raycaster(pos,new Vector3(dx,0,0),0,1.3).intersectObject(root)[0]
    assert.ok(end&&end.distance>.45,'Missing end of stone sill')
  }
}

function skylineGeometry(data,compact=true){
  const {x,z}=data.buildings[0]
  const tile=key(Math.floor(x/256),Math.floor(z/256))
  data.blocks=new Map([[tile,data]])
  data.grade=data.land
  const camera=new PerspectiveCamera(18,1,.1,4000)
  camera.position.set(x,442,z+1045)
  camera.updateMatrixWorld()
  const {node}=massing(data,{},compact)
  node.update(camera)
  return node.children[0].geometry
}

function skyline(data){
  const geometry=skylineGeometry(data)
  assert.equal(geometry.instanceCount,1)
  const rgb=name=>Array.from(geometry.attributes[name].array.slice(0,3))
  return {wall:rgb('facade'),roof:rgb('roof')}
}

// Across the last change of model, the full wall grid gives way to
// shader windows on a box. Preserve each estate's base coat and roof.
for(const [x,z,h,wallTone] of [
  [-6619.4,10083.8,89.9],[-6619.4,10083.8,89.9,0xbd7c66],
  [-6619.4,10083.8,19.1],[-6582,10187.7,21.1]
]){
  const data=estate(x,z,45.4,h,true,17)
  data.osmUses=['residential']
  const f=data.buildings[0]
  f.wallTone=wallTone
  f.profile=1<<16
  const {wall,roof}=skyline(data)
  if(wallTone!==undefined)assert.equal((wall[0]<<16)|(wall[1]<<8)|wall[2],wallTone)
  const near=sample(data,0,true)
  const painted=near.some(p=>p.slice(3).every((c,i)=>c===wall[i]))
  assert.ok(painted,'Lost the apartment finish at the skyline transition')
  assert.deepEqual(roofPaint(data,0),roof)
}

// Check the room at the centre of the roof, away from fan housings.
// A split building can have both bay offsets and a real lift room.
function checkPlant(data,parts){
  const f=data.buildings[0]
  f.flags=0
  refineWing(data,f)
  const x=f.x,z=f.z+1.25
  const top=data.ground(x,z)
  assert.ok(f.blockRoof&&top>data.base(f)+f.h)
  for(const compact of [true,false]){
    for(const level of [2,1,0]){
      const root=new Group()
      drawBlocks(root,data,data,level,{compact:{value:compact}})
      const ray=new Raycaster(new Vector3(x,top+3,z),new Vector3(0,-1,0))
      const hit=ray.intersectObject(root)[0]
      assert.ok(Math.abs(hit.point.y-top)<.001,'Lost the plant room at level '+level)
    }
    const model=skylineGeometry(data,compact)
    const {base,axis,details}=model.attributes
    let rooms=0,shifted=0
    for(let i=0;i<model.instanceCount;i++){
      const rise=details.getX(i),role=details.getY(i)
      assert.ok(rise>=-4&&role>=0&&role<3)
      if(rise<=0){
        if(rise<0){
          assert.ok(role>=2,'Only flats can have a shifted bay grid')
          shifted++
        }
        continue
      }
      rooms++
      assert.equal(role,0)
      assert.ok(Math.hypot(base.getX(i)-f.x,base.getZ(i)-f.z)<.001)
      const p=f.blockRoof.pts
      assert.ok(Math.hypot(axis.getX(i)-p[2]+p[0],axis.getY(i)-p[3]+p[1])<.001)
      assert.ok(Math.abs(base.getY(i)+base.getW(i)+rise-top)<.001,'Wrong skyline plant height')
    }
    assert.equal(rooms,1)
    assert.equal(shifted>0,parts>1)
    assert.equal(model.instanceCount,parts+rooms)
  }
}
for(const [use,h] of [['apartments',25],['apartments',33],['apartments',89.9],['office',75],['school',28]]){
  const data=estate(-6619.4,10083.8,45.4,h,true,17)
  data.osmUses=[use]
  checkPlant(data,1)
}
checkPlant(estate(-6582,10187.7,42,24,false),1)

// Project the same five points onto the main box of a bent slab.
// Winding may change the box order and the sign of its axis.
function splitWall(reverse){
  const x=-4536,z=5024,h=96
  const data=estate(x,z,104,h,true,20)
  const plan=[[-52,-4],[-49,7],[-26,4],[24,5],[49,11],[52,0],[27,-6],[-27,-8]]
  if(reverse)plan.reverse()
  data.buildings[0].pts=plan.flatMap(([a,b])=>[x+a,z+b])
  const model=skylineGeometry(data)
  const {base,axis,details}=model.attributes
  assert.ok(model.instanceCount>1,'Expected a stepped skyline')
  let widest=-1,span=0
  for(let i=0;i<model.instanceCount;i++){
    const width=Math.hypot(axis.getX(i),axis.getY(i))
    if(width>span){widest=i;span=width}
  }
  checkPlant(data,model.instanceCount)
  const root=new Group()
  drawBlocks(root,data,data,0,{compact:{value:true}})
  const a=axis.getX(widest),b=axis.getY(widest)
  for(const u of [-14,-7,-1,7,14]){
    const ray=new Raycaster(new Vector3(x+u,486,z+25),new Vector3(0,0,-1))
    const {point,uv}=ray.intersectObject(root)[0]
    const dx=point.x-base.getX(widest),dz=point.z-base.getZ(widest)
    const offset=(dx*a+dz*b)*Math.sign(a)/(span*span)
    const raw=(offset+.5)*Math.round(span/3.53)
    const delta=raw-details.getX(widest)-uv.x
    assert.ok(Math.abs(delta-Math.round(delta))<.1,'Shifted more than a tenth of a window bay')
  }
}
splitWall(false)
splitWall(true)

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

function roofPaint(data,level){
  const {x,z,h}=data.buildings[0]
  const root=new Group()
  drawBlocks(root,data,data,level,{compact:{value:true}})
  const ray=new Raycaster(new Vector3(x,410+h+5,z),new Vector3(0,-1,0))
  const {point,object,face}=ray.intersectObject(root)[0]
  assert.ok(Math.abs(point.y-410-h)<.001)
  const paint=object.geometry.attributes.coat
  return [paint.getX(face.a),paint.getY(face.a),paint.getZ(face.a)]
}

function schoolRoof(x,z,level){
  const data=estate(x,z,58.3,18.5,false,11.1)
  data.osmUses=['school']
  data.zone=()=>4
  return roofPaint(data,level)
}

for(const level of [2,1,0]){
  const west=schoolRoof(5720,-6966,level)
  assert.ok(west[1]>west[2]+25,'Expected the muted green Chanba classroom roof')
  assert.deepEqual(schoolRoof(5837,-7112,level),west)
  assert.notDeepEqual(schoolRoof(5793,-6966,level),west,'Keep adjoining campus buildings separate')
  assert.notDeepEqual(schoolRoof(5720,-6984,level),west,'Keep the gaps between classroom rows')
  assert.notDeepEqual(schoolRoof(5837,-7039,level),west,'The southeast classroom roof is grey')
}
console.log('Xi’an apartment sightlines and skyline, flat roofs, shop displays and Chanba classroom roofs')
