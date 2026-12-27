// Validate the real route catalogue, all fleet tiers, and a passenger
// requesting the next stop. No browser or remote service is required.
import assert from 'node:assert/strict'
import {surveyRoads} from './fixtures/traffic-survey.mjs'
import {busRoutes,lineStops} from '../plugins/traffic/routes.js'
import {models as commercial,roadCommercial} from '../cities/singapore/driving/street-props.js'
import {garage,readCars} from '../src/models/vehicles/fleet/cars.js'
import {assets} from '../plugins/traffic/build.mjs'
import {inflate} from '../src/engine/archive.js'
const {sg,road,ride}=surveyRoads()
const buses=commercial.filter(model=>model.kind==='bus'),goods=commercial.filter(model=>model.kind!=='bus')
const {fleet}=assets({asset:(_name,bytes)=>bytes})
const {roadCar,cabin}=readCars(await inflate(fleet))
const graph=road.topology()
const system=busRoutes(road,'Singapore')
const labels=new Set()
let calls=0,placed=0,chain=0,turns=0,missing=0,wrongWay=0,seen=new Set(),maxTris=[0,0,0]
for(const line of system.all){
 labels.add(line.ref)
 calls+=line.station.length
 const plan=lineStops(road,line)
 for(const [j,stop] of plan)for(const q of stop){
    placed++;seen.add(q.pt)
    assert.ok(q.pt.bus.refs.includes(line.ref))
    assert.equal(road.way(Math.abs(line.path[j])-1),q.f)
 }
 let end
 for(const k of line.path){
   turns++
   if(!k){missing++;end=null;continue}
   const way=road.way(Math.abs(k)-1)
   if(way.flags&4&&k<0)wrongWay++
   const p=graph.spans(way)
   if(!p?.length){end=null;continue}
   const f=k>0?p[0].forward:p.at(-1).reverse,b=k>0?p.at(-1).forward:p[0].reverse
   if(f?.start===end)chain++
   end=b?.end
 }
}
assert.ok(labels.size>=600&&system.all.length>=790)
assert.ok(placed/calls>.955&&seen.size>5000&&chain>218000)
assert.equal(wrongWay,0)
assert.ok(buses.length>=5&&goods.length>=7&&garage.filter(c=>c.taxi).length>=4)
const finite=(m,g)=>{
 for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite),'non-finite '+m.id)
 const n=g.attributes.position.count
 assert.ok(g.index.array.every(i=>i<n),'out-of-range geometry '+m.id)
 assert.equal(n,g.attributes.pivot.count)
 assert.equal(n,g.attributes.treatment.count)
}
for(const m of [...commercial,...garage]){
 for(const lod of [0,1,2]){
   const g=m.category?roadCar(m,lod):roadCommercial(m,lod)
   finite(m,g)
   maxTris[lod]=Math.max(maxTris[lod],g.index.count/3)
   assert.ok(m.track>1&&m.track<m.width)
   assert.ok(m.frontZ<0&&m.rearZ>0&&m.headZ<0&&m.tailZ>0)
   assert.ok(Math.abs(g.boundingBox.min.y)<.049,'tyre radius '+m.id)
 }
 if(m.taxi)finite(m,cabin(m))
}
console.log({directions:system.all.length,refs:labels.size,calls,placed,stops:seen.size,chain,turns,missing,
     public:buses.length,commercial:goods.length,private:garage.length,taxis:garage.filter(q=>q.taxi).length,maxTris})
// Board a naturally dispatching bus. Choose a platform with a signed
// through service and exercise its keyboard inputs and persisted record.
const target=road.stop(sg.points.findIndex(p=>p.bus?.code==='09169'))
const stand=road.platforms(target.x,target.z).find(platform=>platform.pt===target)
assert.ok(stand)
const {traffic,context,player,messages,step}=ride({
  x:stand.x+stand.ux*.459,y:stand.y+.184,z:stand.z+stand.uz*.459,yaw:Math.atan2(stand.ux,-stand.uz)
})
step()
assert.match(traffic.near()?.text,/等候|搭乘/)
traffic.near().fn()
for(let j=0;j<6120&&!context.focus.owns;j++){
  step()
  if(traffic.state.waiting?.ready)traffic.near().fn()
}
assert.ok(context.focus.owns,'boarded the signed service')
const ready=traffic.state.passenger
const expected=ready.nextStop
assert.equal(ready.kind,'bus')
assert.ok(ready.service&&expected)
if(traffic.buttons.Space){
  step('Space');assert.ok(traffic.state.passenger.upper)
  step('Space');assert.ok(!traffic.state.passenger.upper)
}
step('KeyF');assert.ok(traffic.state.passenger.ring)
step('KeyF');assert.ok(!traffic.state.passenger.ring)
step('KeyF')
for(let j=0;j<16000&&context.focus.owns;j++)step()
assert.equal(context.focus.owns,false)
assert.ok(messages.at(-1).includes(expected),messages.at(-1))
assert.equal(player.visible,true)
assert.ok(!sg.inside(player.x,player.z))
const saved=context.save.read()
assert.equal(saved.bus,1)
assert.equal(saved.taxi,0)
assert.ok(saved.metres>0)
const resumed=ride({x:player.x,y:player.y,z:player.z,saved})
assert.deepEqual(resumed.traffic.record(),saved)
assert.equal(resumed.traffic.state.passenger,null)
console.log('Ride',ready.service,expected,context.time,messages,[player.x,player.y,player.z])
