import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {Singapore} from '../../cities/singapore/map/data.js'
import {quayPaving} from '../../cities/singapore/streets/quay-paving.js'
import {layoutSurface} from '../../cities/singapore/layout.mjs'
import {fountain} from '../../cities/singapore/places/landmarks/fountain.js'

test('the layout planner sees Merlion Park paving and the descent to the bay',()=>{
  const data=gunzipSync(readFileSync('cities/singapore/survey.bin.gz'))
  const planner=layoutSurface(data)
  const sg=new Singapore(data)
  const {top,flight}=quayPaving(sg)
  for(const [x,z] of [[-3062.2,-1290.4],[-3064,-1285]]){
    assert.equal(top(x,z),2.074)
    assert.equal(planner.ground(x,z,2.2),top(x,z))
  }
  const {x,z,L,ux,uz,lip,tread,rise,steps}=flight
  // The centre crosses the old circular override around the statue.
  assert.ok(Math.abs(tread*steps-3.136)<1e-9)
  for(const along of [.18,.5,.75]){
    let previous=2.074
    for(let i=0;i<steps;i++){
      const side=lip+tread*(i+.5)
      const X=x+L*along*ux+side*uz,Z=z+L*along*uz-side*ux
      const height=top(X,Z)
      assert.equal(height,2.074-(i+1)*rise)
      assert.equal(planner.ground(X,Z,2.2),height)
      assert.ok(previous>height&&previous-height<.16)
      previous=height
    }
    assert.ok(Math.abs(previous-.458)<1e-9)
  }
  assert.equal(planner.ground(-3060,-1303,3),2.08+.136*4)
  assert.equal(top(0,0),undefined)
})

test('the fountain apron leaves the seawall treads visible and unobstructed',()=>{
  const data=gunzipSync(readFileSync('cities/singapore/survey.bin.gz'))
  const sg=new Singapore(data)
  const {x,z,L,ux,uz,lip,tread,steps}=quayPaving(sg).flight
  const root=new Group()
  root.position.set(-3060,2.08,-1303)
  root.rotation.y=-.16
  fountain(root,sg)
  root.updateMatrixWorld(true)
  const apron=root.getObjectByName('Wave Bloom • stone plinth')
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,5)
  function scan(along,side){
    ray.ray.origin.set(x+L*along*ux+side*uz,4,z+L*along*uz-side*ux)
    return ray.intersectObject(apron)
  }
  for(const along of [.18,.5,.75]){
    for(let i=0;i<steps;i++)assert.equal(scan(along,lip+tread*(i+.5)).length,0)
  }
  for(const along of [.5,.75]){
    const hit=scan(along,lip-.1)[0]
    assert.ok(hit&&Math.abs(hit.point.y-2.08)<1e-5)
  }
})
