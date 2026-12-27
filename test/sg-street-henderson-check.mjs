import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../cities/singapore/map/data.js'
import {installHenderson,project,point,length,piers,support} from '../cities/singapore/places/parks/henderson-grid.js'
import {ridgeMesh} from '../cities/singapore/places/parks/henderson.js'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
sg.plazaY=(x,z)=>x===47&&z===59?61.56:undefined
installHenderson(sg)
const H=sg.henderson
assert.equal(sg.plazaY(47,59),61.56)
assert.equal(H.viewpoints.length,7)
assert.equal(H.bridge.civicWalk.length,278-2)
let last,maxGrade=0,samples=0,clean=0
const gaps=[]
for(let i=0;i<=length*10;i++){
  const s=.1*i
  for(const v of [-3.131,-2.091,-1.412,.021]){
    const p=point(s,v)
    const f=project(p.x,p.z)
    assert(Math.abs(f.s-s)<.003)
    assert(Math.abs(f.v-v)<.003)
    const y=sg.surface(p.x,p.z,p.y+.29)
    assert(Math.abs(y-p.y)<.002)
    if(v!==-1.412)continue
    if(last)maxGrade=Math.max(maxGrade,Math.abs(y-last)*10)
    last=y
    const underneath=sg.road(p.x,p.z,1.8)
    if(underneath?.f.name==='Henderson Road'){
      gaps.push(y-underneath.y)
      const floor=sg.surface(p.x,p.z,underneath.y+.5)
      assert(floor<y-27)
      clean++
    }
    samples++
  }
}
assert(maxGrade<.051)
assert(Math.min(...gaps)>33&&Math.max(...gaps)<39)
assert(clean>20)
for(const a of H.approach){
  if(!a.marks)continue
  for(let i=1;i<a.marks.length;i++){
    const y=a.at(a.marks[i])
    if(a.rise)assert(Math.abs(a.heights[i]-a.heights[i-1])<=a.rise+.0001)
    else assert(Math.abs(a.heights[i]-a.heights[i-1])<=.16*(a.marks[i]-a.marks[i-1])+.001)
    const p=a.point(a.marks[i],0,y)
    const actual=sg.surface(p.x,p.z,p.y+.53)
    assert(Math.abs(actual-y)<.161,JSON.stringify([a.id,p,actual]))
  }
}
for(const s of piers){
  const p=support(s,sg)
  assert(p.under<p.y-4.4)
}
const views=[false,true].map(high=>{
  const g=ridgeMesh(sg,high)
  assert(g.attributes.position.array.every(Number.isFinite))
  assert(g.attributes.normal.array.every(Number.isFinite))
  assert(g.index.array.every(t=>t<g.attributes.position.count))
  assert.equal(g.groups.length,2)
  assert(g.groups.every(group=>group.count>0&&group.count%3===0))
  return [g.attributes.position.count,g.index.count/3,g.groups[1].count/3]
})
console.log({views,maxGrade,gaps:[Math.min(...gaps),Math.max(...gaps)],samples,clean,
publicSeats:H.publicSeats.length,beds:sg.serpentineBeds.length})
