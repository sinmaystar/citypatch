import {alluvium} from '../../cities/xian/geo/alluvium.js'
import {channels,riverSeason} from '../../cities/xian/terrain/sediment.js'
import {index} from '../../src/engine/survey/data.js'
import {flightSheet} from '../../cities/xian/terrain/footprints.js'
import {fields,grainPhase} from '../../cities/xian/terrain/cropland.js'
import {cityCover} from '../../cities/xian/terrain/city-cover.js'
import assert from 'node:assert/strict'
import * as T from 'three'
import {terrain} from '../../cities/xian/terrain/ground.js'
import {atlas,mountains,ridgeView} from '../../cities/xian/terrain/outlook.js'
import {outline,massing} from '../../cities/xian/terrain/massing.js'
import {basin,soilClass} from '../../cities/xian/terrain/habitat.js'

const slope=(x,z)=>.016*x-.037*z+394
const data={
  region:{
    meta:{west:0,north:0,size:64,overview:{step:32},biomes:{step:32,backdrop:64},backdrop:{size:128}},
    blocks:{overview:new Uint8Array(16),biomes:new Uint8Array([0x76,0x67,0x01,0x81])},
    biome:x=>x< -256?7:6
  },
  land:slope,grade:slope,shore:{signed:()=>31},cover:()=>1,zone:()=>5
}
const up=new T.Vector3(-.016,1,.037).normalize()
const uniforms={}
const survey=atlas(data)
assert.equal(atlas(data),survey,'Distant terrain and all ground tiles need the same sampler bindings')
for(const channel of ['xaPlan','xaBasin','xaStreets','xaDistrict','xaPlots','xaChannel'])assert.ok(survey[channel].value.isTexture)
{
  const meta={west:-256,north:-256,size:512,alluvium:{step:16,tile:16,width:36,height:20,count:2}}
  const pixels=new Uint8Array(36*20*4)
  pixels[0]=1
  pixels[4]=2
  const east=4*(16+3*36)
  // A dry strip meets a dark cell at the tile seam. The two repeated
  // samples are the neighbouring slot's border and the shared gutter.
  pixels[east+1]=255
  pixels[east+9]=255
  const floodplain=alluvium({meta,blocks:{alluvium:pixels}})
  assert.equal(floodplain.sand(-8,-248),1)
  assert.equal(floodplain.sand(0,-248),.5)
  assert.equal(floodplain.sand(8,-248),0)
  assert.equal(floodplain.sand(0,8),0)
  assert.equal(floodplain.sand(-265,-248),0)
  assert.equal(floodplain.hollow(-8,-248,0),0)
  assert(floodplain.hollow(-8,-248,31)>0)
  const texture=channels({floodplain})
  assert.equal(texture.image.data,pixels)
  assert.equal(texture.minFilter,T.LinearFilter)
  assert.throws(()=>alluvium({meta,blocks:{alluvium:pixels.subarray(1)}}),/alluvial grid/)
  assert.equal(survey.xaChannel.value.image.width,1)
  assert(riverSeason(8)>riverSeason(5)&&riverSeason(5)>riverSeason(2))
  assert(riverSeason(7)>.85&&riverSeason(9)>.85&&riverSeason(12)<.1)
}
{
  const meta={size:128,fields:{step:64,bins:32}}
  const packed=new Uint8Array([31,255,0,187,14,17,0,0])
  const field=fields({meta,blocks:{fields:packed}})
  assert.equal(field.format,T.RGFormat)
  assert.equal(field.image.width,2)
  assert.equal(field.image.data,packed,'Share the bearing grid with all ground tiles')
  assert.equal(field.magFilter,T.LinearFilter,'Interpolate confidence across parcel margins')
  assert.throws(()=>fields({meta,blocks:{fields:packed.subarray(0,5)}}),/field directions/)
  assert.deepEqual(survey.xaPlots.value.image.data,new Uint8Array(2),'No evidence in an older survey')
  const seasons=Array.from({length:12},(_,i)=>{
    const phase=new T.Vector2()
    grainPhase(phase,i+1)
    assert.ok(phase.toArray().every(x=>x>=0&&x<=1))
    return phase
  })
  const [,,,april,may,june,july,august,september,october]=seasons
  assert.ok(april.x>may.x&&may.y>june.y&&may.x>june.x,'Winter wheat greens, ripens and is cut')
  assert.ok(june.x<july.x&&august.x>july.x&&september.y>october.y,'Summer maize grows and matures')
}
{
  const meta={cityCover:{west:-24,north:0,width:2,height:2,step:10}}
  const image=cityCover({meta,blocks:{cityCover:new Uint8Array([0x78,0xfe])}})
  const {xaCityExtent,xaDistrict}=image.uniforms
  const map=xaDistrict.value
  assert.equal(map.image.width,1,'Street view allocated the flight detail map')
  image.prepare()
  assert.deepEqual(xaCityExtent.value.toArray(),[-24,0,20,20])
  assert.equal(map.colorSpace,T.SRGBColorSpace)
  assert.equal(map.image.width,2)
  const {data:ink}=map.image
  assert.ok(ink[1]>ink[0]&&ink[1]>ink[2],'Canopy is green')
  assert.ok(ink[4]>ink[0]*3&&ink[5]>ink[1]*3,'Bright roof is distinct from tree cover')
  assert.ok(ink[10]>ink[8]&&ink[11]>ink[15],'Metal roof is cooler and more urban than the bank')
  assert.ok(ink[14]>ink[12]&&ink[15]===0,'Water inside the survey must stay unlit')
  const {version}=map
  image.prepare()
  assert.equal(map.version,version,'Repeated ascent should reuse the same texture')
  assert.throws(()=>cityCover({meta,blocks:{cityCover:new Uint8Array(1)}}),/urban cover/)
  const prior=cityCover(data.region)
  prior.prepare()
  assert.equal(prior.uniforms.xaDistrict.value.image.width,1)
}
assert.equal(soilClass(data,320,0,2,0),6,'Natural land can extend into the urban survey')
assert.equal(soilClass({...data,neighbourhoods:{paved:()=>true}},320,0,2,0),0)
assert.equal(soilClass(data,-320,0,2,0),0,'Light concrete can look like dry grain')
const far=basin(data.region)
assert.equal(far[3],255)
assert.equal(far[7],0,'Unknown coverage must let the backdrop through')
assert.deepEqual(far.slice(0,4),far.slice(8,12))
assert.ok(far[0]<far[1]&&far[12]>far[13],'Tree cover and dry field are distinct')
assert.equal(soilClass(data,-291,0,1,9),7)
assert.equal(soilClass(data,-291,0,1,7),2,'Retain a known wood')
assert.equal(soilClass(data,-291,0,1,13),0,'Keep the apron clear')
for(const step of [4,8,16,32,64]){
  const root=new T.Group()
  terrain(root,data,-512,0,step,uniforms)
  const grid=root.getObjectByName('Pavements, earth and planting beds').geometry
  const {normal,position,landUse}=grid.attributes
  const n=512/step+1
  assert.equal(position.count,n*n+4*(n-1))
  assert.equal(position.count,landUse.count)
  assert.equal(landUse.itemSize,4)
  for(let k=0;k<4*(n-1);k++){
    const i=grid.index.array[6*((n-1)**2+k)]
    const a=new T.Vector3().fromBufferAttribute(normal,i)
    assert(a.distanceTo(up)<.00001,'Vertical edge affected the top border')
  }
  if(step<=8){
    const camera=new T.PerspectiveCamera(58,1.72,.094,22000)
    const eye=new T.Vector3(),seen=new Set(),frustum=new T.Frustum()
    const original=grid.index.array.slice()
    const update=()=>{
      camera.updateMatrixWorld()
      root.traverse(o=>{if(o.isLOD)o.update(camera)})
      frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      const count=grid.drawRange.count
      seen.clear()
      for(let i=0;i<count;i++)seen.add(grid.index.getX(i))
      // Keep visible vertices through a corner turn and a vertical view.
      for(let i=0;i<n*n;i++)if(frustum.containsPoint(eye.fromBufferAttribute(position,i))){
        assert.ok(seen.has(i),'Lost a visible ground vertex')
      }
      const version=grid.index.version
      root.traverse(o=>{if(o.isLOD)o.update(camera)})
      assert.equal(grid.index.version,version,'Static terrain was uploaded again')
      return count
    }
    camera.position.set(-256,slope(-256,256)+2,256)
    const full=original.length
    assert.ok(update()<full*.62,'The foot camera should omit ground behind it')
    for(const yaw of [.71,1.22,1.57,1.62,3.21,5.41]){
      camera.rotation.set(-.17,yaw,.02,'YXZ')
      assert.ok(update()>0)
    }
    camera.position.set(-256,1750,256)
    camera.lookAt(-256,370,256)
    assert.equal(update(),full)
    assert.equal(new Set(grid.index.array).size,position.count,'Missing border after ascent')
    camera.position.set(-256,slope(-256,-23)+2,-23)
    camera.rotation.set(0,0,0)
    assert.equal(update(),0)
    camera.rotation.set(0,Math.PI,0)
    assert.ok(update()>0,'Ground missing after turning around')
  }
  grid.dispose()
}
for(const compact of [true,false]){
  const grid=mountains(compact)
  const {position:p,ridgeBand:b}=grid.attributes
  let area=0,midpoints=0,diagonals=0
  const levels=new Map()
  for(let i=0;i<p.count;i++){
    const step=p.getY(i),x=p.getX(i),z=p.getZ(i)
    const dx=b.getX(i),dz=b.getY(i)
    // A parent sample lies on the next grid even on a diagonal.
    assert(dx===0||dx===step)
    assert(dz===0||dz===-step)
    for(const side of [-1,1]){
      assert((x+side*dx)%(step*2)===0)
      assert((z+side*dz)%(step*2)===0)
    }
    if(dx&&dz)diagonals++
    else if(dx||dz)midpoints++
    if(!levels.has(step))levels.set(step,{start:b.getZ(i),end:b.getW(i),radius:0})
    const level=levels.get(step)
    level.radius=Math.max(level.radius,Math.abs(x),Math.abs(z))
    assert(b.getZ(i)===level.start&&b.getW(i)===level.end)
  }
  assert(midpoints>0&&diagonals>0)
  assert(levels.has(32))
  for(const [step,{start,end,radius}] of levels){
    // When the origin snaps by 1 km, no changed strip may be in the
    // middle of a transition, even with the camera half a grid off axis.
    const inside=levels.get(step/2)?.radius??1024
    assert(start>=inside+512&&start<end&&end<=radius-512)
  }
  for(let i=0;i<grid.index.count;i+=3){
    const a=grid.index.getX(i),b=grid.index.getX(i+1),c=grid.index.getX(i+2)
    const d=(p.getX(c)-p.getX(a))*(p.getZ(b)-p.getZ(a))-(p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))
    assert(d>0)
    area+=d*.5
  }
  assert.equal(area,4*(86016**2-1024**2),'Overlapping or absent ridges')
  const original=grid.index.array.slice()
  const update=ridgeView(grid)
  const eye=new T.PerspectiveCamera(59,16/9,.094,22000)
  const v=new T.Vector3()
  for(const [yaw,pitch,roll,aspect,fov] of [
    [0,0,0,16/9,59],[.02,.018,0,16/9,59],[1.8,.36,.08,393/852,81],
    [-2.38,-.53,.49,1.42,66],[.3,-1.56,.4,1.28,66],[2.71,-.17,.21,2.35,23]
  ]){
    eye.rotation.set(pitch,yaw,roll,'YXZ')
    eye.aspect=aspect
    eye.fov=fov
    eye.updateProjectionMatrix()
    eye.updateMatrixWorld()
    update(eye)
    const count=grid.drawRange.count
    if(!yaw)assert(count<original.length*.35)
    if(pitch< -1.5)assert.equal(count,original.length)
    let kept=0
    for(let i=0;i<original.length;i+=6){
      const k=original[i]
      if(kept<count&&grid.index.getX(kept)===k){
        for(let j=0;j<6;j++)assert.equal(grid.index.getX(kept++),original[i+j])
        continue
      }
      // Both extremes of the moving origin. The projection clamps the
      // depth after displacement, so check even beyond the scene far plane.
      if(i%78!==0)continue
      for(const offset of [-512,512])for(const h of [-3450,3400]){
        v.set(p.getX(k)+offset,h,p.getZ(k)-offset).applyMatrix4(eye.matrixWorldInverse)
        if(v.z>=0)continue
        v.applyMatrix4(eye.projectionMatrix)
        assert(Math.abs(v.x)>1||Math.abs(v.y)>1,'A ridge vanished inside the viewport')
      }
    }
    assert.equal(kept,count,'Ridges changed drawing order')
  }
  grid.dispose()
}

const home={x:54,z:62,h:28,pts:[32,32,96,32,96,64,64,64,64,96,32,96]}
const wings=[]
const [x,z,ux,uz,k]=outline(home,wings)
assert.equal(x,64)
assert.equal(z,64)
assert(Math.abs((ux*ux+uz*uz)*k-3072)<1e-5,'Distant block filled in the courtyard')
const floorArea=([,,a,b,k])=>(a*a+b*b)*k
assert.deepEqual(wings.map(box=>[box[0],box[1],floorArea(box)]).sort(),[[48,80,1024],[64,48,2048]])
for(const sign of [1,-1]){
  const court=[]
  const pts=[[0,0],[80,0],[80,61],[65,61],[65,16],[15,16],[15,61],[0,61]]
    .flatMap(([x,z])=>[679+sign*(.8*x-.6*z),63+.6*x+.8*z])
  outline({pts,h:54},court)
  assert.equal(court.length,3)
  assert.deepEqual(court.map(box=>Math.round(floorArea(box))).sort(),[800,915,915])
  for(const [x,z,a,b,k] of court){
    const dx=679+sign*(.8*40-.6*42)-x,dz=63+.6*40+.8*42-z
    assert(Math.abs(dx*a+dz*b)>(a*a+b*b)*.5||Math.abs(dz*a-dx*b)>(a*a+b*b)*k*.5,
      'Rotated wings closed the courtyard')
  }
}
home.blockRoof={pts:[42,39,54,39,54,44,42,44],h:31.15}
data.blocks=new Map([[0,{id:0,x:0,z:0,buildings:[home]}]])
data.base=()=>390
const {node,cover}=massing(data,uniforms,true)
const camera=new T.PerspectiveCamera(59,16/9,.094,22000)
camera.position.set(64,437,370)
camera.lookAt(64,402,64)
camera.updateMatrixWorld()
for(const covered of [false,true,false]){
  cover(0,covered)
  node.update(camera)
  const mesh=node.children[0]
  assert.equal(mesh.visible,!covered)
  assert.equal(mesh.geometry.instanceCount,covered?0:3)
  if(!covered){
    const {base,details}=mesh.geometry.attributes
    assert.equal(base.getX(2),48)
    assert.equal(base.getZ(2),41.5)
    assert(Math.abs(base.getW(2)+details.getX(2)-home.blockRoof.h)<1e-4)
  }
}

// Fly both ways across the zero meridian of the local projection, then
// move far enough to reuse the same backing pixels for an empty district.
{
  const lines=new Map()
  const lane={type:17,h:9,pts:[-730,2,722,2],left:-730,right:722,top:2,bottom:2}
  index(lines,lane,6)
  const block={type:2,h:35,left:-16,right:20,top:-32,bottom:-4,
    pts:[-16,-32,20,-32,20,-20,-4,-20,-4,-4,-16,-4]}
  const area={lines,land:()=>400,tile:(x,z)=>({buildings:x===0&&z===-256?[block]:[]})}
  const sheet=flightSheet(area,true)
  const {xaStreets:{value:map},xaFrame:{value:frame}}=sheet.uniforms
  sheet.move({x:20,y:402,z:-1})
  assert.equal(map.image.width,1,'Walking should not allocate a flight atlas')
  sheet.move({x:41,y:557,z:1},true)
  const w=map.image.width
  const channel=(x,z,k)=>{
    const pixel=t=>(w+Math.floor(t/4)%w)%w
    return map.image.data[(pixel(z)*w+pixel(x))*4+k]
  }
  const centre=()=>{
    assert.equal(frame.w,1)
    for(const x of [-518,-514,-510,-2,2,506,510,514]){
      assert.equal(channel(x,2,0),255,'Avenue interrupted at '+x)
      assert.ok(channel(x,10,1)>0&&channel(x,10,0)===0,'Roadside verge at '+x)
    }
    assert.equal(channel(-10,-10,2),70,'Roof projects over the adjacent tile')
    assert.equal(channel(10,-26,2),70)
    assert.equal(channel(10,-10,2),0,'Do not fill the courtyard')
    assert.equal(channel(10,-26,3),0,'Roof painted as a street light')
    const lamps=Array.from({length:64},(_,i)=>channel(386+i*4,2,3))
    assert.ok(Math.min(...lamps)>0&&Math.max(...lamps)>2*Math.min(...lamps))
    for(let i=1;i<lamps.length;i++){
      // The civic interval is 27.5 m. Crossing x=512 must keep its phase.
      if(lamps[i]>96&&lamps[i-1]<=96&&i+7<lamps.length){
        assert.ok(Math.max(lamps[i+6],lamps[i+7])>85,'Interrupted street lights')
      }
    }
  }
  centre()
  const revision=map.version
  sheet.move({x:-199,y:553,z:71},true)
  assert.equal(map.version,revision,'No upload while moving within one page')
  for(let i=0;i<180;i++)sheet.move({x:-431,y:536,z:11})
  assert.equal(frame.x,-512)
  centre()
  sheet.move({x:w*4,y:554,z:0},true)
  assert.equal(channel(-10,-10,2),0)
  assert.equal(channel(2,2,0),0)
  sheet.move({x:0,y:520,z:0},true)
  centre()
  sheet.move({x:0,y:405,z:0})
  assert.equal(frame.w,0)
}
