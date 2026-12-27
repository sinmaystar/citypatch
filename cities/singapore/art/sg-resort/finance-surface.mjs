// Additional context for financial-district Cycles renders. Unused by
// the game; extraction works entirely with the same local OSM city.
import {sg} from '../../../../test/sg-build-data.mjs'
import {writeFileSync} from 'node:fs'
const roads=[]
for(const f of sg.ways){
   if(f.type>20||f.flags&2||f.left>-2280||f.right<-4510||f.top>330||f.bottom<-1540)continue
   const pts=[]
   for(let j=0;j<f.pts.length;j+=2){
      const x=f.pts[j],z=f.pts[j+1]
      pts.push([x,z,+(f.flags&1?sg.roadY(f,x,z):sg.land(x,z)).toFixed(3)])
   }
   roads.push([+f.h.toFixed(1),f.type,pts])
}
const grass=[]
for(let z=-1544;z<=336;z+=8){
 let start
 for(let x=-4512;x<=-2184;x+=8){
   const c=sg.cover(x,z)
   if((c===3||c===4)&&sg.land(x,z)>1.24&&x< -2184)start??=x
   else if(start!==undefined){grass.push([start-4,x-4,z]);start=undefined}
 }
}
writeFileSync(new URL('./finance-ground.json',import.meta.url),JSON.stringify({roads,grass})+'\n')
console.log(roads.length,'roads',grass.length,'strips')

