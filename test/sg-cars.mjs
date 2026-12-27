import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {garage,carSpec,readCars} from '../src/models/vehicles/fleet/cars.js'
const study=process.argv.includes('--study')
if(study){
 const {catalogue}=await import('./output/sg-cars/study-list.js')
 assert.equal(catalogue.length,garage.length,'bake the complete study first')
 for(const car of garage)Object.assign(car,catalogue.find(x=>x.id===car.id))
}
const packed=readFileSync(study?'test/output/sg-cars/study.gz':'art/sg-cars/traffic.gz')
const start=performance.now()
const raw=gunzipSync(packed)
const {roadCar,cabin}=readCars(raw)
console.log(garage.length,'models',Math.round(packed.length/1024),'KiB package',Math.round(raw.length/1024),'KiB decoded',Math.round(performance.now()-start),'ms')
const totals=[0,0,0,0],axis=new T.Vector3()
const {abs,hypot,max}=Math
function verify(q,model,inside){
 const {position:p,normal:n,color:c,treatment:t,pivot:a,door:d}=model.attributes
 const count=p.count,high=!inside&&model.name.endsWith("Coachwork")
 for(const v of [p,n,c,t,a,d])assert.equal(v.count,count)
 const f=model.index.array
 if(inside||high){
    const pair=new Set(d.array)
    assert.ok(pair.has(-1)&&pair.has(1)&&pair.has(0),'independent front doors')
    const side=[new Set(),new Set()]
    for(let j=0;j<p.count;j++)if(d.getX(j)){
       assert.equal(d.getX(j),Math.sign(p.getX(j)),'incorrect hinge side')
       side[d.getX(j)<0?0:1].add(t.getX(j))
    }
    if(high)for(const tags of side)assert.ok(tags.has(1)&&tags.has(2),'opening paint and glazing')
 }
 const marks=new Set(),surfaces=new Set()
 let length=0,defect=0,incorrect=0
 for(let i=0;i<f.length;i+=3){
    assert.ok(f[i]<count&&f[i+1]<count&&f[i+2]<count)
    assert.equal(d.getX(f[i]),d.getX(f[i+1]),'split door')
    assert.equal(d.getX(f[i]),d.getX(f[i+2]),'split door')
    const id=t.getX(f[i])
    if(t.getX(f[i+1])!==id||t.getX(f[i+2])!==id)incorrect++
 }
 for(let i=0;i<count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const d=hypot(n.getX(i),n.getY(i),n.getZ(i))
    if(abs(d-1)>.008)defect++
    const axle=a.getW(i),w=Math.floor(axle),coat=t.getX(i)
    marks.add(w);surfaces.add(coat)
    const U=t.getY(i),V=t.getZ(i)
    if(coat===7){
      assert.equal(V>1,z>0)
      assert.equal(U>.5,(z>0)===(x>0),'reversed plate on '+q.id)
    }else if(coat>=9&&coat<=11){
      assert.ok(U>=0&&U<=1&&V>=0&&V<=1,'invalid mirror')
    }else if(coat===13){
      assert.ok(U>=0&&U<=1&&V>.14&&V<1.22,'invalid cabin trim')
    }
    assert.ok(Number.isFinite(x+y+z+c.getX(i)+c.getY(i)+c.getZ(i)+w+coat))
    if(w===1||w===2){
       assert.ok(abs(a.getY(i)-q.radius)<.0001)
       assert.ok(abs(a.getZ(i)-(w===1?q.rearZ:q.frontZ))<.0001)
       assert.ok(abs(abs(a.getX(i))-q.track*.5)<.0001)
       assert.ok(hypot(y-a.getY(i),z-a.getZ(i))<q.radius+.004)
    }else if(w===3){
       assert.ok(axis.fromBufferAttribute(a,i).distanceTo(new T.Vector3(...q.wheel))<.0001)
    }else if(w===4||w===5){
       assert.ok(axis.fromBufferAttribute(a,i).distanceTo(new T.Vector3(...q.wipers[w-4].pivot))<.0001)
    }else length=max(length,abs(z))
 }
 assert.equal(d.array.some(value=>value!==0),inside||high)
 assert.equal(defect,0)
 assert.equal(incorrect,0)
 assert.deepEqual([...marks].sort(),inside?[0,3]:high?[0,1,2,4,5]:[0,1,2])
 for(const x of inside?[8,9,13]:high?[1,2,3,4,5,7,10,11,12]:[1,2,3,4,5,7])assert.ok(surfaces.has(x),'missing channel '+x+' from '+model.name)
 if(!inside){
   assert.ok(Math.abs(model.boundingBox.min.y)<.005)
   assert.ok(abs(2*length-q.length)<.18,JSON.stringify({length,d:q.length}))
   assert.ok(abs(model.boundingBox.max.y-q.height)<.1,JSON.stringify({height:model.boundingBox.max.y,d:q.height}))
 }
 return f.length/3
}
for(const q of garage)test(q.title+' / all LOD, steering, cabin and reference dimensions',()=>{
  assert.equal(q,carSpec(q.id))
  assert.ok(abs(q.rearZ-q.frontZ-q.wheelbase)<.001)
  assert.ok(abs(q.track)<q.width)
  assert.equal(typeof q.recessed,'boolean')
  assert.ok(Math.abs(Math.hypot(...q.pullAxis)-1)<.0001)
  assert.ok(q.hinge[2]<q.pull[2]&&q.pull[2]<q.handle[2]&&q.handle[2]<q.latch)
  assert.ok(q.handle[0]>q.pull[0]&&q.pull[0]>q.driverSeat[0])
  assert.ok(q.eye[0]>0&&q.driverSeat[0]>0&&q.wheel[2]<q.driverSeat[2])
  assert.ok(abs(new T.Vector3(...q.grip).distanceTo(new T.Vector3(...q.wheel))-q.wheelRadius)<.003)
  const g=[0,1,2].map(n=>roadCar(q.id,n))
  assert.equal(roadCar(q.id),g[2])
  g.push(cabin(q.id))
  const triangles=g.map((m,i)=>verify(q,m,i===3))
  console.log(q.id,triangles)
  for(const [i,n] of triangles.entries()){
    totals[i]+=n
    assert.ok(n<[2050,9000,40000,11800][i],q.id+' LOD '+i+' has '+n+' triangles')
  }
})
test('shared vehicle package',()=>{
 assert.equal(new Set(garage.map(c=>c.id)).size,garage.length)
 assert.ok(garage.length>=35)
 assert.ok(garage.filter(c=>c.taxi).length>=5)
 console.log('Average tri counts',totals.map(n=>Math.round(n/garage.length)))
})

