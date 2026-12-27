// Verify the area a pedestrian can reach from the new lift. All movement
// samples use the game's real collision queries and the 207 m deck polygon.
import * as T from 'three'
import {liftMotion} from './support/lift-motion.mjs'
import {strict as assert} from 'node:assert'
import {sg,city} from './sg-build-data.mjs'
import {buildIcons} from '../cities/singapore/places/buildings/index.js'
const root=new T.Group(),p=new T.Vector3(-2357.59,2.075,-1057.17)
const tick=buildIcons(root,sg,p)
const c=Math.cos(1.148),s=Math.sin(1.148)
const at=(u,v)=>({x:-2376+c*u+s*v,z:-954-s*u+c*v})
const doors=['Ground lift','Observation lift'].map(name=>root.getObjectByName(name+' / left sliding leaf'))
const locations=[[-2357.59,2.075,-1057.17],[-2345.98,209.045,-1054.15]]
for(const xyz of locations){
  p.fromArray(xyz)
  for(let n=0;n<72;n++)tick(p,n/60)
  assert(doors.every(mesh=>mesh.position.length()===0),'closed unpowered leaves')
}
const g={p,t:0,sg}
const service=liftMotion(g)
for(const [i,xyz] of locations.entries()){
  p.fromArray(xyz)
  assert.ok(Math.abs(p.y-sg.ground(p.x,p.z,p.y+.38))<.081)
  assert.equal(sg.push(p.clone(),p.y,.46,1.84,.33),false)
  let amount=-1,biggest=0
  for(let n=0;n<=92;n++){
    g.t=n/60+2*i
    service.beforeRender()
    tick(p,g.t)
    const dx=doors[i].position.length()
    if(amount>=0){
      assert.ok(dx>=amount-.003)
      biggest=Math.max(biggest,dx-amount)
    }
    amount=dx
  }
  assert.ok(Math.abs(amount-1.04)<.002)
  assert.ok(biggest<.066)
  assert.equal(doors[1-i].position.length(),0)
}
service.dispose()
assert(doors.every(mesh=>mesh.position.length()===0),'close leaves when the service is removed')
const retail=city.find(f=>f.name==='The Shoppes at Marina Bay Sands')
assert.equal(retail.pts.length,132)
assert.ok(retail.resortIcon)
for(const [u,v] of [[-59.22,-224.29],[-72.15,-211],[-45.18,-211],[-57,-198.57]]){
 const a=at(u,v)
 const y=sg.ground(a.x,a.z,2.38)
 assert.ok(y>=2&&y<2.36)
 assert.equal(sg.push(a,y,.38,1.84,.3),false)
}
const results=[]
const n=695,H=160,step=.5,values=new Float32Array(n*H),marks=new Uint8Array(n*H)
function coord(i){return at(i%n*step-166,Math.floor(i/n)*step-40)}
function index(u,v){return Math.round((u+166)/step)+Math.round((v+40)/step)*n}
for(let i=0;i<n*H;i++){
 const a=coord(i)
 const y=sg.ground(a.x,a.z,210.06)
 if(y<208.95||sg.push(a,y,.425,1.82,.36))continue
 values[i]=y
}
const queue=[index(103.65,-13.72)]
marks[queue[0]]=1
for(let j=0;j<queue.length;j++){
 const i=queue[j]
 for(const k of [i+1,i-1,i+n,i-n]){
   if(!values[k]||marks[k]||values[k]>values[i]+.36)continue
   queue.push(k)
   marks[k]=1
 }
}
for(const [name,u,v] of [['pool',-36,-5],['spa',-83,6],['stern',-156,-12],['apex',159,-14],['view',129,-15]]){
 const i=index(u,v),reachable=!!marks[i]
 results.push([name,reachable,values[i]])
}
console.log('SkyPark / reachable half-metre samples',queue.length,'/',values.filter(Boolean).length,results)
assert.ok(results.every(row=>row[1]))
console.log('Both lift doors, clearances, rain bowl, podium and roof access passed.')
