import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {layoutSurface} from '../cities/xian/bundle.mjs'
import survey from '../cities/xian/survey.json' with {type:'json'}
import plan from '../cities/xian/map.json' with {type:'json'}

const scene=layoutSurface(gunzipSync(readFileSync('cities/xian/survey.bin.gz')),survey)
const space=scene.createSpace(plan)
const {data}=scene
const museums=data.museums

function walk(points,radius=.38){
  for(const route of [points,[...points].reverse()]){
    let [x,z]=route[0]
    const person={x,z,y:space.height(x,z)}
    for(const [u,v] of route.slice(1)){
      const n=Math.ceil(Math.hypot(u-x,v-z)/.19)
      for(let i=1;i<=n;i++){
        const a=x+(u-x)*i/n,b=z+(v-z)*i/n
        const blocked=space.move(person,a-person.x,b-person.z,radius,1.78,.2)
        assert.equal(blocked,false,'blocked at '+[a,b])
        const y=space.height(a,b)
        assert.ok(Math.abs(y-person.y)<.2,'step at '+[a,b])
        assert.ok(y>data.water(a,b)+.08,'submerged at '+[a,b])
        assert.ok((data.soffit(a,b,y)??Infinity)>y+2.15,'low ceiling at '+[a,b])
        person.y=y
      }
      x=u
      z=v
    }
  }
}

const centre=699.1875,east=2452.625
// Y1 stop to entrance, ceremonial hall, northern gallery and both wings.
walk([[777.375,4045.995],[712,4046],[712,4011],[centre,4008],[centre,3914],
  [674.5,3914],[674.5,3840],[723.9,3840],[723.9,3914],[750,3914]])
walk([[centre,3914],[652.5,3914],[652.5,3976]])
// Zhuque Street via the lake and the path from the pagoda.
walk([[-771,2369],[-736,2369],[-736,2399.5],[-595.5,2399.5],[-595.5,east],
  [-683.375,east],[-683.375,2430],[-693,2430],[-693,2442],[-705,2442]])
walk([[-595.5,2506],[-595.5,2399.5],[-583.25,2399.5],[-583.25,2324.625],
  [-588,2324.625],[-588,2257.25],[-542.5,2257.25]])
walk([[610,4005.75],[782,4005.75]],1.14)
for(const x of [681.375,717])walk([[x,4052],[x,4006]],1.13)
walk([[699.125,3766.5],[699.125,3806]],1.13)

const position=(x,z)=>({x,z,y:space.height(x,z)})
for(const [x,z] of [[centre,3985],[centre,3922],[-665,east],[-683,east]]){
  assert.ok(scene.enclosed(position(x,z)),'indoor gallery at '+[x,z])
}
for(const [x,z] of [[712,4036],[centre,3964],[-603,east]]){
  assert.ok(!scene.enclosed(position(x,z)),'public square at '+[x,z])
}
for(const [x,z] of [[centre,3999.8],[centre,3980.1],[centre,3940],[-647,east]]){
  assert.ok(scene.stairs(position(x,z)),'stair at '+[x,z])
}
for(const [x,z] of [[centre,3908],[centre,4033],[-685.375,2434.625],[-653.55,2436]]){
  assert.ok(data.inside(x,z),'solid object at '+[x,z])
}
assert.ok(!museums.reserve(-520.44,2240.625),'existing pagoda retained')
assert.ok(!museums.reserve(-543,2268),'existing pagoda arrival retained')
assert.ok(space.height(-665,east)>space.height(-640,east)+2.3)
assert.ok(space.height(centre,3922)>space.height(centre,3944)+.77)
for(const {from,to,height} of museums.paths){
  assert.ok(Math.hypot(to[0]-from[0],to[1]-from[1])>=6)
  for(let i=0;i<=16;i++){
    const x=from[0]+(to[0]-from[0])*i/16,z=from[1]+(to[1]-from[1])*i/16
    const y=data.surface(x,z,height(x,z)+.19)
    assert.ok(Math.abs(y-height(x,z))<.17,'visitor floor at '+[x,z])
    assert.ok(!data.push({x,z},y,.42,1.86,.17),'visitor path at '+[x,z])
  }
}
console.log('Two museum entrances, galleries and',museums.paths.length,'visitor paths')
