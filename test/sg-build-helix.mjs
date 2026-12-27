// Check the Helix from the shoreline, both ramps, all four lookout
// platforms and the sloping Bayfront Avenue pedestrian connector.
import {strict as assert} from 'node:assert'
import * as T from 'three'
import {sg} from './sg-build-data.mjs'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
import {piers} from '../cities/singapore/art/sg-resort/helix.js'
import {readFileSync} from 'node:fs'
const {axis,bays,link}=JSON.parse(readFileSync(new URL('../cities/singapore/art/sg-resort/helix-survey.json',import.meta.url)))
buildIcons(new T.Group(),sg)
const ways=sg.ways.filter(f=>f.name==='The Helix'&&f.flags&1)
const main=ways.find(f=>f.bottom-f.top>50)
const xing=ways.find(f=>f.right>-2373&&f.bottom-f.top<3)
let tested=0,last,failures=[]
function probe(x,z,row){
 const y=sg.roadY(row,x,z)
 const height=sg.ground(x,z,y+.36)
 const pos={x,z}
 const pushed=sg.push(pos,height,.439,1.84,.45)
 tested++
 if(pushed||Math.abs(y-height)>.392||last&&Math.abs(last-height)>.435){
   failures.push({x,z,y,height,pushed,last})
 }
 last=height
}
function walk(a,b,row=main,offset=0){
 const dx=b[0]-a[0],dz=b[1]-a[1],dist=Math.hypot(dx,dz)
 const n=Math.ceil(dist/.091)
 for(let j=0;j<=n;j++){
    const x=a[0]+dx*j/n+dz/dist*offset-2391,z=a[1]+dz*j/n-dx/dist*offset-1393
    probe(x,z,row)
 }
}
for(const offset of [0,-1.64,1.64]){
 last=null
 for(let i=1;i<axis.length;i++)walk(axis[i-1],axis[i],main,offset)
}
for(const f of ways.filter(f=>f.bottom-f.top<3)){
 const pts=f.pts
 last=null
 const end=[pts[0]+2391,pts[1]+1393]
 const start=[pts[2]+2391,pts[3]+1393]
 walk(start,end)
 if(f===xing)walk(start,link,xing)
}
for(const [x,z,a,b] of piers){
 const platform=(u,v)=>[x+a*u-b*v,z+b*u+a*v]
 last=null
 walk(platform(-8.39,-4.83),platform(-8.39,4.83))
 last=null
 walk(platform(-11.38,0),platform(1.33,0))
}
console.log(tested,'physical samples',failures.length,'errors')
if(failures.length){
 for(const f of failures.filter((_,i)=>!i||Math.hypot(failures[i-1].x-failures[i].x,failures[i-1].z-failures[i].z)>.224).slice(0,12))console.log(f)
}
assert.equal(failures.length,0)
assert.equal(xing.civic,'Helix')
for(const [x,z] of [axis[0],axis[axis.length-1],...bays,link]){
 console.log('Walkpoint',x-2391,z-1393,sg.ground(x-2391,z-1393,10))
}
