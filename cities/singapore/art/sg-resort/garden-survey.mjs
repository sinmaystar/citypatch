// Plan set for the two conservatories and public canopies. Singapore atlas
// origin and 125 mm quantisation are identical to the run-time terrain.
import {city,sg} from '../../../../test/sg-build-data.mjs'
import {closest,contains} from '../../map/data.js'
import {writeFileSync} from 'node:fs'
const path=(f,x=1900,z=1000)=>Array.from({length:f.pts.length/2},(_,i)=>[f.pts[2*i]+x,f.pts[2*i+1]+z])
const named=name=>path(city.find(f=>f.name===name&&Math.hypot(f.x+1900,f.z+1000)<230))
const table={
  flower:named('Flower Dome'),cloud:named('Cloud Forest'),trellis:named('The Canopy'),
  kiosks:city.filter(f=>f.h===7&&f.x>-1898&&f.x<-1840&&f.z>-981&&f.z<-947).map(f=>path(f)),
  bridge:path(sg.ways.find(f=>f.name==='OCBC Skyway'&&f.flags&1),2011,768)
}
if(table.flower.length!==20||table.cloud.length!==26||table.kiosks.length!==2||table.trellis.length!==51)throw Error('Re-check garden outline')
// Landscape the strip between the waterfront footpath and the glazing.
// Reject every sample inside a building, on a cycle lane or at the quay.
const shells=city.filter(f=>f.name==='Cloud Forest'||f.name==='Flower Dome')
const all=city.filter(f=>Math.abs(f.x+1900)<245&&Math.abs(f.z+1000)<210)
table.bank=[]
let seed=237
function random(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
for(let k=0;k<2500;k++){
 const x=-2024+random()*332,z=-1146+random()*236
 if(sg.land(x,z)<1.96||sg.land(x+2,z-3)<1.96||sg.land(x-2,z+3)<1.96)continue
 if(x>-1908&&x<-1820&&z>-1046)continue
 if(!shells.some(f=>closest(f,x,z,22**2,true))||all.some(f=>contains(f,x,z)||closest(f,x,z,5.4**2,true)))continue
 const path=sg.road(x,z,8,true)
 if(path&&path.d<path.f.h*.5+2.1)continue
 if(table.bank.some(([a,b])=>(a-x-1900)**2+(b-z-1000)**2<8.6**2))continue
 table.bank.push([Math.round((x+1900)*100)*.01,Math.round((z+1000)*100)*.01].map(n=>+n.toFixed(2)))
}
writeFileSync(new URL('./garden-survey.json',import.meta.url),JSON.stringify(table)+'\n')
