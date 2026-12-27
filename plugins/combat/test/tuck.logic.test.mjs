import {heroGear} from '../rig/index.js'
import {makeActor} from '../../../src/models/actors/actors.js'
import assert from 'node:assert/strict'
const pilot=makeActor()
heroGear().mount(pilot.userData)
for(const weapon of [0,1,2,3]){
 let top=0,bottom=Infinity,string=[]
 for(let i=0;i<64;i++){
  pilot.userData.pose({roll:1-i/64,animation:{weapon},t:3+i/120,dt:1/120,speed:10.7})
  pilot.updateMatrixWorld(true)
  const ys=[]
  pilot.traverseVisible(m=>{
   if(!m.name||!m.geometry)return
   const a=m.geometry.attributes.position.array,b=m.matrixWorld.elements
   let low=Infinity
   for(let j=0;j<a.length;j+=3)low=Math.min(low,b[1]*a[j]+b[5]*a[j+1]+b[9]*a[j+2]+b[13])
   ys.push([m.name,low])
  })
  if(weapon!==3)assert(ys.some(([name])=>name==='tool-'+weapon))
  const [[name,y]]=ys.sort((a,b)=>a[1]-b[1])
  bottom=Math.min(bottom,y);top=Math.max(top,y)
  string.push(name.replace('pilot-','').replace('hero-','').replace('lower','arm').slice(0,2))
 }
 console.log(weapon,bottom.toFixed(3),top.toFixed(3),string.filter((s,i)=>!i||s!==string[i-1]).join('/'))
 assert(bottom>-.012&&top<.008)
}
