import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Scene,Group,Vector3,MeshLambertMaterial} from 'three'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import description from '../cities/xian/survey.json' with {type:'json'}
import map from '../cities/xian/map.json' with {type:'json'}
import {boarding} from './support/xian-boarding.mjs'
import {approaches} from './support/xian-shuttle.mjs'
import {running} from './support/xian-running.mjs'
import {trackSurface} from './support/xian-track-surface.mjs'
import {service} from '../cities/xian/trains/path.js'
import {coach,pose} from '../cities/xian/trains/model.js'
import {railTraffic} from '../cities/xian/trains/view.js'

const {hypot,min,max,abs}=Math
const layout=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),description)
const space=layout.createSpace(map)
const {data}=layout,remote={x:0,y:410,z:0}
const count=()=>Array.from(data.walls.values()).reduce((n,cell)=>n+cell.length,0)
const cells=count()

function traverse(track){
  const run=service(data,track)
  const {site,coaches,half}=run
  const express=site.id==='north'
  assert.equal(coaches.length,express?8:9)
  assert.ok(abs(half*2-(express?208.95:234.5))<.001)
  const step=.05
  let speed=0,west=0,east=0,dwell=0,station=0
  let older=run.motion(0)
  for(let t=step;t<380;t+=step){
    const state=run.motion(t)
    const acceleration=(state.speed-older.speed)/step
    assert.ok(abs(acceleration)<=.741,'traction '+acceleration)
    assert.ok(abs(state.at-older.at-step*(state.speed+older.speed)*.5)<.000018,'position jump at '+t)
    if(state.speed===0&&abs(state.at)<.001)station+=step
    else station=0
    dwell=max(dwell,station)
    west=min(west,state.at-half)
    east=max(east,state.at+half)
    speed=max(speed,abs(state.speed))
    older=state
  }
  assert.ok(dwell>(express?18.9:25.9)&&speed>8)
  const mid=run.sample(0)
  assert.ok(abs(site.across(mid.x,mid.z))<.02)
  assert.ok(abs(site.along(mid.x,mid.z)-(express?84.4:54))<1)
  let clearance=100
  for(let d=west;d<=east;d+=.86){
    const {x,z,y}=run.sample(d)
    for(const side of [-1.84,-.96,0,.96,1.84]){
      const a=x-site.s*side,b=z+site.c*side
      clearance=min(clearance,(data.soffit(a,b,y)??Infinity)-y)
      assert.ok(!data.push({x:a,z:b},y,.113,5.08,.14),'fouled '+[site.id,d,side])
    }
  }
  assert.ok(clearance>5.1)
  trackSurface(data,run,west,east)
  const root=new Group(),paint=new MeshLambertMaterial()
  const meshes=coaches.map(car=>coach(root,paint,car))
  let triangles=0
  for(const mesh of meshes){
    mesh.geometry.computeBoundingBox()
    const {min,max}=mesh.geometry.boundingBox
    assert.ok(min.y>=-.035&&max.y<clearance-.14)
    triangles+=mesh.geometry.index.count/3
  }
  assert.ok(triangles<31500)
  for(const hz of [20,60]){
    const trip=service(data,track)
    const dt=1/hz
    let velocity=0
    for(let i=0;i<294*hz;i++){
      trip.advance(dt,remote)
      const frame=trip.motion((i+1)*dt)
      assert.ok(abs(trip.at-frame.at)<.00001)
      assert.ok(abs(trip.speed-frame.speed)<.00001)
      velocity=max(abs(trip.speed),velocity)
      if(i%hz)continue
      for(const [index,car] of trip.coaches.entries()){
        assert.ok(data.push({x:car.x,z:car.z},car.y,.32,1.8,.31),'missing train')
        const player={x:car.x-car.s*3,z:car.z+car.c*3,y:car.y+2.21}
        const t=data.trace(player,{x:car.s,y:0,z:-car.c},3)
        assert.ok(t>1.25&&t<1.49,'unclear side '+[t,car.x,car.z])
        const mesh=meshes[index]
        pose(mesh,car)
        for(const s of [-1,1]){
          const point=mesh.localToWorld(new Vector3(s*car.separation*.5,0,0))
          const trackPoint=trip.sample(trip.at+car.center+s*(car.end===-1?-1:1)*car.separation*.5)
          assert.ok(hypot(point.x-trackPoint.x,point.y-trackPoint.y,point.z-trackPoint.z)<.018,'wheel alignment')
        }
      }
    }
    assert.ok(abs(velocity-speed)<.00025)
    trip.clear()
    assert.equal(count(),cells)
  }
  const initial=run.motion(0),front=initial.at+half
  const person=run.sample(front+37)
  for(let i=0;i<730;i++)run.advance(step,person)
  assert.ok(abs(run.speed)<.006,'brake')
  assert.ok(front+37-(run.at+half)>=3.19,'stand-off')
  assert.ok(run.at>initial.at+18,'unnecessary early stop')
  let last=run.speed
  for(let i=0;i<200;i++){
    run.advance(step,remote)
    assert.ok(abs(run.speed-last)<step*1.63,'sudden departure')
    last=run.speed
  }
  assert.ok(run.at+half>front+37,'restart')
  run.clear()
  assert.equal(count(),cells)
  console.log(site.id,'metres',Math.round(east-west),'lowest clearance',clearance.toFixed(2),
    'max m/s',speed.toFixed(2),'triangles',triangles)
}
for(const track of data.stations.tracks)traverse(track)
let tested=0
for(const [id,batch] of data.stations.tiles){
  if(!batch.parts.some(p=>p.type==='catenary'))continue
  for(const tree of data.plants.stand(data.blocks.get(id)??data.tile(batch.site.x,batch.site.z))){
    for(const yard of data.stations.yards)assert.ok(!yard.covers(tree.x,tree.z),'tree in rail yard '+[tree.x,tree.z])
  }
  tested++
}
assert.ok(tested>=8)
const scene=new Scene(),u={}
const prepare=railTraffic(scene,data,u)
prepare(0,remote)
assert.equal(scene.children.length,0)
for(const track of data.stations.tracks){
  const run=service(data,track),p=run.sample(0)
  prepare(5,p)
  const visible=scene.children.filter(group=>group.visible)
  assert.equal(visible.length,1)
  assert.equal(visible[0].children.length,run.coaches.length)
  assert.ok(count()>cells)
  prepare(7,remote)
  assert.equal(count(),cells)
  assert.ok(scene.children.every(group=>!group.visible))
}
approaches(data,space)
running(data,count)
boarding(data,count)
console.log('Both yards stay intact through 20 / 60 Hz traffic, obstruction, departure and unloading')
