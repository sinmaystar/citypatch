// Recover the centre line, four short bay-side spurs and east link from
// the OSM way fragments. The game's clockwise XZ plane points south in +Z.
import {sg} from '../../../../test/sg-build-data.mjs'
import {writeFileSync} from 'node:fs'
const ways=sg.ways.filter(f=>f.name==='The Helix'&&f.flags&1)
const path=[],bays=[]
let link
for(const f of ways){
  const p=Array.from({length:f.pts.length/2},(_,i)=>[f.pts[2*i]+2391,f.pts[2*i+1]+1393])
  if(f.bottom-f.top>5)path.push(...p)
  else{
    p.sort((a,b)=>a[0]-b[0])
    bays.push(p[0])
    if(p.length===3)link=p[2]
  }
}
const axis=path.sort((a,b)=>a[1]-b[1]).filter((a,i,s)=>!i||a[1]>s[i-1][1]+.01)
bays.sort((a,b)=>a[1]-b[1])
if(bays.length!==4||!link||axis.length<12)throw Error('Missing Helix way fragments')
let s=0
for(const [i,[x,z]] of axis.entries()){
 if(i>0)s+=Math.hypot(x-axis[i-1][0],z-axis[i-1][1])
 console.log('Main span',x,z,s.toFixed(3))
}
console.log('Bay spurs and connector',bays,link)
writeFileSync(new URL('./helix-survey.json',import.meta.url),JSON.stringify({axis,bays,link})+'\n')
