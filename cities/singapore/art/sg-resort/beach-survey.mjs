// Match parent and building-part rings using the original baked city.
// Indices are checked against positions before the replacement is applied.
import {sg,city} from '../../../../test/sg-build-data.mjs'
import {writeFileSync} from 'node:fs'
const result=[]
for(let id=0;id<city.length;id++){
   const f=city[id]
   if(f.x<-4120||f.x>-1960||f.z<-3260||f.z>-1430)continue
   const pts=Array.from({length:f.pts.length/2},(_,i)=>[f.pts[i*2],f.pts[i*2+1]])
   result.push({id,name:f.name,type:f.type,flags:f.flags,top:+f.h.toFixed(3),low:+f.bot.toFixed(3),
     bed:+sg.base(f).toFixed(3),x:+f.x.toFixed(4),z:+f.z.toFixed(4),pts})
}
writeFileSync(new URL('./beach-map.json',import.meta.url),JSON.stringify(result)+'\n')
console.log(result.length,'polygons')

const roads=[]
for(const f of sg.ways){
   if(f.type>20||f.flags&2||f.left>-1960||f.right<-4120||f.top>-1430||f.bottom<-3260)continue
   const pts=[]
   for(let j=0;j<f.pts.length;j+=2){
      const x=f.pts[j],z=f.pts[j+1]
      pts.push([x,z,+(f.flags&1?sg.roadY(f,x,z):sg.land(x,z)).toFixed(3)])
   }
   roads.push([+f.h.toFixed(1),f.type,pts])
}
const grass=[]
for(let z=-3264;z<=-1432;z+=8){
 let start
 for(let x=-4120;x<=-1960;x+=8){
   const c=sg.cover(x,z)
   if((c===3||c===4)&&sg.land(x,z)>1.24&&x< -1960)start??=x
   else if(start!==undefined){grass.push([start-4,x-4,z]);start=undefined}
 }
}
writeFileSync(new URL('./beach-ground.json',import.meta.url),JSON.stringify({roads,grass})+'\n')
console.log(roads.length,'roads',grass.length,'strips')


