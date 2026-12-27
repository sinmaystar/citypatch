import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Singapore} from '../cities/singapore/map/data.js'
import {durians} from '../cities/singapore/places/bay/durians.js'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const site=new T.Group(),ground=(x,z,y=Infinity)=>sg.ground(x-2921,z-1610,y+2)-2
site.position.set(-2921,2,-1610)
const mark=performance.now()
const update=durians(site,sg)
console.log('Site loaded in',Math.round(performance.now()-mark),'ms')
function walk(label,pts,start,r=.44){
  let [x,z]=pts[0],y=ground(x,z,start+.45),min=y,max=y,jump=0,travel=0
  for(const [u,v] of pts.slice(1)){
    const span=Math.hypot(u-x,v-z),steps=Math.ceil(span/.082)
    const a=x,b=z
    for(let i=0;i<steps;i++){
      x=a+(u-a)*(i+1)/steps;z=b+(v-b)*(i+1)/steps
      const p={x:x-2921,z:z-1610}
      sg.push(p,y+2,r,1.84,.45)
      const shift=Math.hypot(x-p.x-2921,z-p.z-1610)
      const next=ground(x,z,y+.455)
      const rise=Math.abs(next-y)
      if(shift>.01||rise>.375)throw Error(label+' blocked at '+[x,y,z].map(v=>v.toFixed(3))+'; push '+shift.toFixed(3)+' to '+[p.x+2921,p.z+1610].map(v=>v.toFixed(3))+'; ground '+next.toFixed(3))
      jump=Math.max(jump,rise);travel+=span/steps
      y=next;min=Math.min(min,y);max=Math.max(max,y)
    }
  }
  console.log(label,travel.toFixed(1)+'m, range '+min.toFixed(3)+' – '+max.toFixed(3)+'m, max step '+jump.toFixed(4))
  return {min,max,y,jump}
}
test('Esplanade / central opening, flights, landings, roof and reverse',()=>{
  for(const x of [29.028,32.21]){
    const route=[[x,45.61],[x,-45.5],[39.6,-45.5],[39.6,-10.22],[50.7,-3.68],[50.7,32.99]]
    assert.ok(walk('Up '+x,route,.1).y>13)
    assert.ok(walk('Down '+x,route.reverse(),13.1).y<.16)
  }
})
test('Esplanade / pass the lawn into the centre aisle',()=>{
   const pts=[[28.56,37.37],[28.56,75],[16.51,75],[16.51,83],[28.56,83]]
   assert.ok(walk('Stage',pts,.1).y>.91)
   assert.ok(walk('Stalls',pts.reverse(),.94).y<.14)
})
test('Esplanade / upper concourse to central court',()=>{
   walk('Lobby',[[-86,-42],[-68.8,-34.37],[-49,-30],[-36.82,-22.238],[-32.55,-18.153],[-21.872,-14.32],[-11,-10],[10.33,-9.01],[20.99,-9.44],[24.27,-4.18],[28.53,-2.17],[29.64,15]],.1)
})
test('Esplanade / tiering respects proximity and both concert halls',()=>{
 const at=(x,z)=>{
   update(Math.hypot(x,z),6,new T.Vector3(x-2921,14,z-1610))
   let tri=0,draws=0
   site.traverseVisible(o=>{if(o.isMesh){tri+=o.geometry.index.count/3;draws++}})
   return {tri,draws}
 }
 const near=at(29.5,15),front=at(-76,-47),shore=at(1,241),far=at(-1990,300)
 console.log({near,front,shore,far})
 assert.ok(far.tri<near.tri*.36)
 assert.ok(site.children.filter(q=>q.name.includes('pressed sunshades')).reduce((s,q)=>s+q.geometry.index.count/6,0)>7100)
})

