// Regenerate metric control plans from the offline OSM database.
// Keep street and plan measurements separate from inferred vertical dimensions.
import {sg} from '../../../../test/sg-data.mjs'
import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {contains} from '../../map/data.js'
const indices=[145690,145691,145678,145638,145645,145646,145649,145650,145651,145655,145662,145680,145681,145683,145698,145700,145702,139956,137849,137850,137851,137852,137867,137868,137869,137890,145379,140963,140957,140956,140958,139959,139960,139958,139982,139042,140964,141773,
 144095,142722,142476,142723,142870,142871,141744,141701,141775,141777,141694,
 141678,141682,141687,141688,141689,141690,141711,141712,141747,141748,143067,
 143024,143034,146489,144507,145751,145750,144516,143080,22464,21731,21732]
export function plan(i){
 const f=sg.buildings[i],{name,x,z,bot,h,flags}=f
 return {index:i,name,x,z,ground:sg.base(f),bot,h,flags,pts:Array.from({length:f.pts.length/2},(_,n)=>[f.pts[2*n],f.pts[2*n+1]])}
}
const args=process.argv.slice(2)
if(!args.length){
 const collection=indices.map(i=>{
  const p=plan(i)
  const children=[]
  for(const [k,f] of sg.buildings.entries())if(k!==i&&(f.flags&2)&&contains(sg.buildings[i],f.x,f.z))children.push(plan(k))
  return {...p,children}
 })
 writeFileSync(fileURLToPath(new URL('./district.json',import.meta.url)),JSON.stringify(collection,null,0)+'\n')
}else{
 const data=plan(+args[0])
 const {name,x,z,pts}=data,c=Math.cos(+args[1]||0),s=Math.sin(+args[1]||0)
 console.log(name,Math.round(x),Math.round(z),c,s)
 console.log(pts.map(([i,j],a)=>{i-=Math.round(x);j-=Math.round(z);return a+' '+(i*c-j*s).toFixed(2)+' '+(i*s+j*c).toFixed(2)}).join(' | '))
}

