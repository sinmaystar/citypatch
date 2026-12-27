// Regenerate after the city's OSM extraction. The survey includes only
// exterior footprints and the alignment of the existing pedestrian mall.
import {city} from '../../../../test/sg-build-data.mjs'
import {writeFileSync} from 'node:fs'
const c=Math.cos(1.148),s=Math.sin(1.148)
const round=x=>Math.round(x*1000)/1000
const pt=(x,z)=>[round(c*(x+2376)-s*(z+954)),round(s*(x+2376)+c*(z+954))]
const table={
 lobby1:[-2404,-904], lobby2:[-2356,-1002], wing3:[-2323,-1124],
 expo:[-2623,-796], casino:[-2491,-973], theatre:[-2428,-1161],
 mall:[-2514,-1087],sky:[-2364,-998],tower1:[-2428,-848],
 tower2:[-2371,-950],tower3:[-2339,-1056],baz:[-2568,-1054],
 dal:[-2554,-1084],cafe:[-2480,-1215]
}
const map={}
for(const [label,[x,z]] of Object.entries(table)){
 const f=city.find(f=>Math.round(f.x)===x&&Math.round(f.z)===z&&!(f.flags&8&&f.name===''))
 if(!f)throw Error('Survey point missing for '+label)
 map[label]=Array.from({length:f.pts.length/2},(_,i)=>pt(f.pts[2*i],f.pts[2*i+1]))
}
writeFileSync(new URL('./survey.json',import.meta.url),JSON.stringify(map,null,0)+'\n')
