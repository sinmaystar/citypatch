import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../cities/singapore/map/data.js'
import {P,site,bridgeLevel,centre,offset} from '../cities/singapore/places/barrage/barrage-plan.js'
import {installBarrage} from '../cities/singapore/places/barrage/barrage.js'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
installBarrage(sg)
const {abs,hypot,min,max,ceil}=Math
const pass=[]
let hits=0
const {rows,indices}=sg.barrage.turf
const walking=(name,path,lanes=[-.581,0,.581])=>{
 let rise=0,stopped=0,seen=0,drift=0,head=Infinity,gap=Infinity,worst,bad,peak
 for(const d of lanes){
    let y=path[0][1]
    for(let i=1;i<path.length;i++){
       const p=path[i-1],b=path[i]
       const dx=b[0]-p[0],dz=b[2]-p[2],l=hypot(dx,dz),n=ceil(l/.072)
       for(let k=1;k<=n;k++){
          const t=k/n,x=p[0]+dx*t-dz*d/l,z=p[2]+dz*t+dx*d/l
          const Y=sg.ground(x,z,y+.408)
          const xy={x,z},u=P.at(x,z),delta=abs(y-Y),distance=abs(p[1]*(1-t)+t*b[1]-Y)
          if(delta>rise)worst={u,delta,y,Y,d,i}
          if(distance>drift)peak={u,d,i,expected:p[1]*(1-t)+t*b[1],Y}
          const room=(sg.soffit(x,z,Y)??Infinity)-Y
          if(room<1.786||sg.push(xy,Y,.349,1.774,.273)||Y<1.92){
            bad??={u,y,Y,d,i,room,xy:P.at(xy.x,xy.z)}
            stopped++
          }
          head=min(head,room)
          y=Y;drift=max(drift,distance);rise=max(rise,delta);seen++
       }
    }
 }
 hits+=stopped
 pass.push([name,seen,stopped,+rise.toFixed(4),+drift.toFixed(4),+head.toFixed(3)])
 if(bad||rise>.148||drift>.174)console.log(name,{bad,worst,peak})
}
const walk=rows.map(p=>site(p,offset(p,1.903)))
walking('climb',[P(-78.7,2.091,24),...walk,P(11.5,2.091,34.4)])
walking('return',[...walk].reverse())
walking('ribbon',rows.map(p=>site(p,.476)))
const cycleway=[P(39,2.091,centre),...sg.barrage.lane.map(u=>P(u,bridgeLevel(u),centre)),P(413,2.064,centre)]
walking('cycle',cycleway,[-3.4,-2,0,2,3.32])
walking('cycle back',[...cycleway].reverse(),[-3.36,-2,0,2,3.402])
walking('lower',[P(8.714,2.091,34.29),P(29.711,2.091,33.7),P(29.785,2.091,53.286),P(44,2.091,centre)])
walking('entrance',[P(-126.226,2.091,13.586),P(-90.203,2.091,18),P(-54.79,2.091,17.834),P(-47.918,2.091,20),P(-43.53,2.091,20.53),P(-26,2.091,28.13),P(-16,2.091,29.1),P(-7,2.091,37.92),P(8.21,2.091,38.821)])
console.table(pass)
assert.equal(hits,0)
for(const [,n,st,rise,drift] of pass)assert.ok(rise<.159&&drift<.168)

// Verify a regular craft approaching the actual wall from either side
// cannot pull through the closed span. The free deck remains unaffected.
let stops=0
for(const side of [-1,1]){
 for(let u=92;u<=378;u+=1.125){
   let blocked=false
   for(let v=15;v>-.35;v-=.378){
      const [x,,z]=P(u,0,centre-2.61+side*v)
      if(sg.push({x,z},0,1.28,1.68,.02)){blocked=true;break}
   }
   assert.ok(blocked)
   stops++
 }
}
console.log({stops})
