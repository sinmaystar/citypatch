// Offline horizon only, the browser already has the streamed OSM city.
// Hold the distant hills, coastline, tree cover and prominent roofs at
// actual coordinates behind the foreground of the Cycles views.
import {sg,city} from '../../../../test/sg-build-data.mjs'
import {writeFileSync} from 'node:fs'
const water=[],green=[],towers=[]
const border=6800
const C=-3256,Z=-1512
for(let z=Z-border;z<=Z+border;z+=24){
  let last=-1,start
  for(let x=C-border;x<=C+border+24;x+=24){
    const n=sg.cover(x,z)
    const flat=z>-1500&&z<310&&x>-4520&&x<-2280
    const type=x>C+border?-1:flat?0:n===0?1:(n===3||n===4||n===5)?2:0
    if(type===last)continue
    if(last===1||last===2)(last===1?water:green).push([start-12,x-12,z])
    start=x;last=type
  }
}
for(let i=0;i<city.length;i++){
  const f=city[i],d=Math.hypot(f.x-C,f.z-Z)
  if(d>border||f.flags&1||f.h<(d>3200?55:d>1920?33:12))continue
  const pts=[]
  for(let j=0;j<f.pts.length;j+=2)pts.push([f.pts[j],f.pts[j+1]])
  towers.push([i,+sg.base(f).toFixed(1),+f.bot.toFixed(1),+f.h.toFixed(1),pts])
}
writeFileSync(new URL('./finance-horizon.json',import.meta.url),JSON.stringify({water,green,towers})+'\n')
console.log({water:water.length,cover:green.length,towers:towers.length})
