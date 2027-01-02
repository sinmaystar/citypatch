import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {structureFloors,structureLayout,structureWalls} from '../../src/engine/destruction/structure-layout.js'
import {structureRuin} from '../../src/engine/destruction/structure-ruin.js'
import {destructionSolids,riseAt} from '../../src/engine/destruction/solids.js'
import {fallingSections,leanLimit,moveSection,startSection,structurePose,tiltStructure} from '../../src/engine/destruction/structure-collapse.js'

const direction={x:.6,z:.8}
const site={land:()=>12,base:()=>12}
const plot={left:0,top:0,bottom:16,right:22,x:11,z:8,pts:[0,0,22,0,22,16,0,16],bot:0,h:15}
const style={material:'stone',floors:5,bayWidth:3}

function area(pts){
  let a=0
  for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2)a+=pts[i]*pts[j+1]-pts[j]*pts[i+1]
  return Math.abs(a)*.5
}

test('an uneven breach does not detach horizontal strips from the same storey before it falls',()=>{
  const plan=structureLayout(site,plot,style),edge=plan.edges[1]
  const walls=structureWalls(plan,[{kind:'breach',edge,u:7,level:14.8,energy:274}])
  const sections=fallingSections(plan,walls,[],direction)
  const at=(u,y)=>sections.find(s=>s.pieces.some(p=>
    p.edge===edge&&u>p.left&&u<p.right&&y>p.y&&y<p.top))
  for(const u of [1.1,4.15,10.3,14.6,21.2]){
    assert(at(u,12.09))
    assert.equal(at(u,12.09),at(u,14.92))
    assert.equal(at(u,15.11),at(u,17.85))
    assert.notEqual(at(u,12.09),at(u,15.11))
  }
  assert(!at(7,14.31))
})

test('a face falling straight towards the street splits along the facade, with independent yaw',()=>{
  const plan=structureLayout(site,plot,style),edge=plan.edges[1]
  const downhill={x:edge.nx,z:edge.nz},lean=structurePose(plot.x,plan.floor0,plot.z,downhill,.094)
  const sections=fallingSections(plan,structureWalls(plan,[]),[],downhill)
  const facing=sections.filter(s=>s.pieces.some(p=>p.edge===edge&&p.top>plan.roof-.1))
  assert(facing.length>=3,'wide street-facing storeys should break into several bays')
  const angles=facing.map(s=>{
    startSection(s,lean,site.land)
    moveSection(s,lean,s.delay+.54)
    assert(!s.landed)
    return new Vector3(edge.nx,0,edge.nz).transformDirection(s.pose)
  })
  const drift=angles.map(a=>a.x*edge.dx+a.z*edge.dz)
  assert(Math.max(...drift)-Math.min(...drift)>.05)
})

test('a failing roof follows the upper storey down before a floor-sized gap can open',()=>{
  const plan=structureLayout(site,plot,style)
  const sections=fallingSections(plan,structureWalls(plan,[]),structureFloors(plan,[]),direction)
  const roof=sections.filter(s=>s.pieces.some(p=>p.roof))
  const top=sections.filter(s=>!s.slab&&s.pieces.some(p=>p.top===plan.top))
  const lean=structurePose(plot.x,plan.floor0,plot.z,direction,.08)
  const elapsed=Math.max(...top.map(s=>s.delay))+1.12
  function fall(group){
    let drop=0
    for(const s of group){
      startSection(s,lean,site.land)
      moveSection(s,lean,elapsed)
      assert(!s.landed)
      drop+=s.start.y-s.center.y
    }
    return drop/group.length
  }
  const wallDrop=fall(top),deckDrop=fall(roof)
  assert(wallDrop>plan.floorHeight)
  assert(wallDrop>=deckDrop&&wallDrop-deckDrop<plan.floorHeight)
})

test('a pitched roof carries its slope with the wall lean and each independently spinning plate',()=>{
  const ridge={ax:11,az:0,bx:11,bz:16,rise:1.9,run:11,ends:[2,6]}
  const plan=structureLayout(site,plot,{...style,ridge})
  const lean=structurePose(plot.x,plan.floor0,plot.z,direction,.085)
  const roof=structureFloors(plan,[]).filter(p=>p.roof)
  const sections=fallingSections(plan,[],roof,direction)
  assert(sections.length>2)
  const solids=destructionSolids(site)
  for(const section of sections){
    startSection(section,lean,site.land)
    moveSection(section,lean,section.delay+.41)
    for(const p of section.pieces){
      solids.set(plot,[],[{pose:section.pose,pieces:[p]}])
      for(let i=0;i<p.pts.length;i+=2){
        const x=p.pts[i]*.975+p.x*.025,z=p.pts[i+1]*.975+p.z*.025
        const y=plan.roof-ridge.rise*Math.abs(x-ridge.ax)/ridge.run
        const q=new Vector3(x,y,z).applyMatrix4(section.pose)
        assert(Math.abs(solids.ground(q.x,q.z,Infinity,0)-q.y)<1e-6)
        assert.equal(solids.contact(q).solid,p)
      }
    }
  }
})

test('a courtyard stays open to pedestrians and vehicles as the floors tilt',()=>{
  const f={...plot,pts:[0,0,22,0,22,16,16,16,16,4,6,4,6,16,0,16]}
  const plan=structureLayout(site,f,style)
  const pose=structurePose(f.x,plan.floor0,f.z,{x:1,z:0},.12)
  const pieces=tiltStructure(structureFloors(plan,[]))
  const solids=destructionSolids(site)
  solids.set(f,[],[{pose,pieces}])
  for(const u of [3,11,19]){
    const blocked=u!==11
    const pos=new Vector3(u,plan.first,10).applyMatrix4(pose)
    pos.y-=1
    assert.equal(solids.push(pos.clone(),pos.y,.3,2,.2),blocked)
    assert.equal(solids.blocksHull(pos,1,2,1,0,1,2,.2,2),blocked)
    assert.equal(solids.ground(pos.x,pos.z,Infinity,12)>12,blocked)
  }
})

test('a wide roof breaks across its whole span and heavy plates do not cartwheel through the floor above',()=>{
  const plan=structureLayout(site,plot,style)
  const lean=structurePose(plot.x,plan.floor0,plot.z,direction,0)
  const floors=structureFloors(plan,[]).filter(p=>p.roof)
  const sections=fallingSections(plan,[],floors,direction)
  const pieces=sections.flatMap(s=>s.pieces)
  assert(Math.abs(pieces.reduce((a,p)=>a+area(p.pts),0)-plan.area)<.001)
  assert(Math.max(...pieces.map(p=>area(p.pts)))<plan.area*.125)
  for(const section of sections){
    startSection(section,lean,site.land)
    moveSection(section,lean,section.delay+1.25)
    assert(!section.landed)
    for(const {pts} of section.pieces)for(let i=0;i<pts.length;i+=2){
      const corner=new Vector3(pts[i],section.y,pts[i+1]).applyMatrix4(section.pose)
      assert(Math.abs(corner.y-section.center.y)<plan.floorHeight,
        'one plate should not sweep several storeys as it turns')
    }
  }
})

function hall(){
  const f={...plot,right:690,bottom:465,x:345,z:232.5,h:9.2,pts:[0,0,690,0,690,465,0,465]}
  return structureLayout(site,f,{...style,floors:3})
}

test('a low hall cannot swing a long wall section many storeys above the original roof',()=>{
  const plan=hall()
  const sections=fallingSections(plan,structureWalls(plan,[]),[],direction)
  const lean=structurePose(plan.f.x,plan.floor0,plan.f.z,direction,leanLimit(plan,direction))
  for(const {x,z} of plan.edges){
    const foot=new Vector3(x,plan.floor0,z).applyMatrix4(lean)
    assert(Math.abs(foot.y-plan.floor0)<2)
  }
  const p=new Vector3()
  for(const s of sections){
    startSection(s,lean,site.land)
    for(let t=.1;t<4;t+=.1){
      moveSection(s,lean,t)
      if(s.landed)break
      for(const {x,z,w,yaw,top} of s.pieces)for(const end of [-.5,.5]){
        p.set(x+end*w*Math.cos(yaw),top,z+end*w*Math.sin(yaw)).applyMatrix4(s.pose)
        assert(p.y<plan.roof+plan.floorHeight,'the far edge of a long wing jumped to '+p.y)
      }
    }
  }
})

test('a large concourse leaves local heaps and walkable gaps, without terminal-sized concrete shards',()=>{
  const plan=hall()
  const ruin=structureRuin(site.land,plan,null,direction)
  const plates=ruin.filter(p=>p.plate)
  assert(plates.length>20)
  for(const p of plates){
    assert(p.w<13,'single piece spans '+p.w+' metres')
    for(let i=0;i<p.pts.length;i+=2){
      assert(p.top+riseAt(p,p.pts[i],p.pts[i+1])<plan.roof)
    }
  }
  assert(ruin.length<900)
})

test('roof and storeys break into independent plates without filling a bomb hole or losing surface area',()=>{
  const plan=structureLayout(site,plot,style)
  const floors=structureFloors(plan,[{level:plan.first,x:7,z:4,energy:155}])
  const sections=fallingSections(plan,[],floors,direction)
  const lean=structurePose(plot.x,plan.floor0,plot.z,direction,.094)
  const plates=sections.flatMap(s=>s.pieces)
  const sum=entries=>entries.reduce((a,p)=>a+area(p.pts),0)
  assert(Math.abs(sum(plates)-sum(floors))<.001)
  const roof=sections.filter(s=>s.pieces.some(p=>p.roof))
  assert(roof.length>=4,'a wide roof falls in more than two parts')
  const normals=[]
  for(const s of roof){
    startSection(s,lean,site.land)
    moveSection(s,lean,0)
    assert(s.pose.equals(lean))
    moveSection(s,lean,s.delay+.68)
    normals.push(new Vector3(0,1,0).transformDirection(s.pose))
    assert(s.center.distanceTo(new Vector3(s.x,s.y,s.z).applyMatrix4(s.pose))<.001)
    moveSection(s,lean,5)
    assert(s.landed)
    assert(Math.abs(s.center.y-12)<.2)
  }
  assert(normals.some(v=>Math.abs(v.x*direction.z-v.z*direction.x)>.09),
    'broken slabs spin away from the common initial lean')
})
