import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Group,Raycaster,Vector3} from 'three'
import {Survey} from '../src/engine/survey/data.js'
import {plain} from '../cities/xian/geo/grade.js'
import {claimsTrade,tradeCentre} from '../cities/xian/xiaozhai/trade-plan.js'
import {drawXiaozhai} from '../cities/xian/xiaozhai/view.js'

const read=file=>readFileSync(new URL('../cities/xian/'+file,import.meta.url))
const bytes=gunzipSync(read('survey.bin.gz'))
const data=new Survey(bytes,JSON.parse(read('survey.json')))
data.readVectors(bytes)
data.land=data.grade=plain(data)
const plots=data.buildings.filter(claimsTrade)
assert.equal(plots.length,6)
for(const [id,list] of data.walls){
  if(list.some(claimsTrade))data.walls.set(id,list.filter(f=>!claimsTrade(f)))
}
const trade=tradeCentre(data),tile=data.tile(-16,4112)
data.xiaozhai={tiles:new Map([[tile.id,trade]]),trade}
const {arc,y}=trade
const front=new Raycaster(new Vector3(),new Vector3())
const down=new Raycaster(new Vector3(),new Vector3(0,-1,0))
for(const level of [-1,0,1,2]){
  const root=new Group()
  drawXiaozhai(root,data,tile,level,{})
  root.updateMatrixWorld(true)
  const [store,advert]=root.children
  assert.ok(store&&advert)
  for(const {geometry:g} of root.children){
    const p=g.attributes.position
    for(let i=0;i<p.count;i++)assert.ok(p.getY(i)>y-1&&p.getY(i)<y+78)
    assert.ok(p.array.every(Number.isFinite),'Nonfinite trade centre mesh at '+level)
    assert.ok(g.index.array.every(i=>i<p.count))
  }

  // Stay just outside the curved shopfront. The cashier wall must
  // be solid, and each of the five projecting canopies clear of heads.
  for(let s=3.27;s<arc.length-3;s+=1.31){
    const [x,,z]=arc.at(s,0,.91),[u,,v]=arc.at(s,0,-.42)
    const ground=data.ground(x,z,y+.262)
    assert.ok(!data.push({x,z},ground,.34,1.77,.18),'Blocked approach at '+s)
    assert.ok(data.inside(u,v),'Gap in the curved wall at '+s)
    front.ray.origin.set(x,y+2.52,z)
    front.ray.direction.set(u-x,0,v-z).normalize()
    const hit=front.intersectObject(store)[0]
    assert.ok(hit&&hit.distance>.59&&hit.distance<.96,'Lost a window bay at '+s)
  }
  // The projected screen stays above the podium. Check against the
  // observed first and last bays, independently of the display UVs.
  for(const s of [27.76,35,49.01,63.2,74.12]){
    const [x,,z]=arc.at(s,0,4),[u,,v]=arc.at(s,0,-.33)
    front.ray.origin.set(x,y+30,z)
    front.ray.direction.set(u-x,0,v-z).normalize()
    const hit=front.intersectObject(advert)[0]
    assert.ok(hit&&hit.distance>3.72&&hit.distance<4)
    assert.ok(data.ground(u,v)>y+36)
  }

  for(const [x,z] of [[-6.38,4127],[9.62,4103],[-26.67,4137.77],
    [-35.19,4123.2],[-13.1,4106.56],[-34.28,4152]]){
    down.ray.origin.set(x,y+100,z)
    const hit=down.intersectObject(store)[0]
    assert.ok(hit&&hit.face.normal.y>.99,'Open roof at '+[level,x,z])
    assert.ok(Math.abs(hit.point.y-data.ground(x,z))<.044,'Wrong roof height at '+[level,x,z])
  }
  if(level>=1)for(const x of [-27,-11,3]){
    const z=4151
    down.ray.origin.set(x,y+47,z)
    const hit=down.intersectObject(store)[0]
    assert.ok(hit&&Math.abs(hit.point.y-data.ground(x,z))<.015,'Misplaced roof equipment at '+[x,z,y,hit?.point.y])
  }
}
