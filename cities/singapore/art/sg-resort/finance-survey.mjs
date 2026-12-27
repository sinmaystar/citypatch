// Match parent and building-part rings using the original baked city.
// Indices are checked against positions before the replacement is applied.
import {sg,city} from '../../../../test/sg-build-data.mjs'
import {writeFileSync} from 'node:fs'
const result=[]
for(let id=0;id<city.length;id++){
   const f=city[id]
   if(f.x<-4480||f.x>-2210||f.z<-1345||f.z>368)continue
   const pts=Array.from({length:f.pts.length/2},(_,i)=>[f.pts[i*2],f.pts[i*2+1]])
   result.push({id,name:f.name,type:f.type,flags:f.flags,top:+f.h.toFixed(3),low:+f.bot.toFixed(3),
     bed:+sg.base(f).toFixed(3),x:+f.x.toFixed(4),z:+f.z.toFixed(4),pts})
}
writeFileSync(new URL('./finance-map.json',import.meta.url),JSON.stringify(result)+'\n')
console.log(result.length,'polygons')

