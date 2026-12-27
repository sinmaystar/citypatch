// Three plan loops for the stepped terminal at Raffles Avenue.
import {city} from '../../../../test/sg-build-data.mjs'
import {FLYER} from '../../places/resort/orbit.js'
import {writeFileSync} from 'node:fs'
const c=Math.cos(FLYER.angle),s=Math.sin(FLYER.angle),round=t=>Math.round(1000*t)/1000
const rows=city.filter(f=>f.flags&1&&f.type===3&&f.flags&2&&f.pts.length>=60&&Math.hypot(f.x-FLYER.x,f.z-FLYER.z)<30).sort((a,b)=>a.bot-b.bot)
if(rows.length!==3)throw Error('Flyer terrace outlines unavailable')
const rings=rows.map(f=>Array.from({length:f.pts.length/2},(_,i)=>{
 const x=f.pts[2*i]-FLYER.x,z=f.pts[2*i+1]-FLYER.z
 return [round(c*x-s*z),round(s*x+c*z)]
}))
writeFileSync(new URL('./flyer-survey.json',import.meta.url),JSON.stringify({settings:FLYER,rings})+'\n')
