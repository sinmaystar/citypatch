// Verify the garden entrances, each bridge between stage and public lawn,
// and the full width of the eastern stair up to the Bandstand floor.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {Singapore} from '../cities/singapore/map/data.js'
import {CityKit} from '../cities/singapore/streets/kit.js'
import {installBotanic} from '../cities/singapore/places/botanic/botanic.js'
const {abs,hypot,max,min}=Math
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
installBotanic(sg)
const {sites,trees,beds}=sg.botanic
const survey=[116853,116854,116863,116864,121118].map(i=>sg.buildings[i])
for(const f of survey)assert.ok(f.flags&1,f.name)
for(const a of trees.values())for(const [x,y,z,k,rot,s,h] of a){
 const r=k===3?.211:s*.713
 ;(sg.streetTrees??=[]).push({x,y,z,radius:r,height:4*h})
}
const routes={
 'Upper Ring Road':[[-7280,-3912.324],[-7299.375,-3912.25],[-7304.212,-3912.568],[-7306,-3912.63]],
 'Swan Lake':[[-7295.75,-3559.875],[-7293.125,-3567.5],[-7291.625,-3577.375],[-7288,-3574.375],[-7286.125,-3572.75],[-7283,-3570.25]],
 'Symphony Gate':[[-7470.75,-4283.625],[-7467.5,-4284.5],[-7464.375,-4284.875],[-7457,-4284.25],[-7452,-4283.875]],
 'Symphony Ramp':[[-7431.25,-4291.25],[-7432.25,-4301.25],[-7446.75,-4293.875],[-7450,-4294.81],[-7460,-4292.817]],
 'Palm Valley':Array.from({length:sg.ways[202333].pts.length/2},(_,i)=>Array.from(sg.ways[202333].pts.slice(i*2,i*2+2)))
}
let total=0,fail=0,worst=0
const issues=[]
for(const [name,points] of Object.entries(routes)){
 const openings=Object.create(null)
 let peak=0,minimum=Infinity,shift=0
 for(const offset of [0,-.15,.15,-.29,.29]){
   let last
   for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[c,d]=points[i]
      const l=hypot(c-a,d-b),n=Math.ceil(l/.017)
      for(let j=0;j<=n;j++){
         const x=a+(c-a)*j/n+(b-d)*offset/l,z=b+(d-b)*j/n+(c-a)*offset/l
         const y=sg.ground(x,z,last!=null?last+.37:sg.land(x,z)+1.6)
         const limit=sg.soffit(x,z,y)??1e4
         const test={x,z}
         sg.push(test,y,.373,1.831,.36)
         const moved=hypot(test.x-x,test.z-z),step=last==null?0:abs(y-last)
         const reason=moved>.071?'pinch':limit-y<1.883?'overhead':step>.193?'step':y<sg.land(x,z)-.052?'soil':null
         peak=max(peak,step);minimum=min(minimum,limit-y);shift=max(shift,moved)
         if(reason){
             fail++
             if(!openings[reason])issues.push({name,x,y,z,step,moved,limit,reason})
             openings[reason]=(openings[reason]??0)+1
         }
         last=y;total++
      }
   }
 }
 console.log(name,openings,{peak,minimum,shift})
 worst=max(worst,peak)
}
const kit=new CityKit(),cost=[]
for(const level of [0,1,2]){
   const mark=kit.ix.length
   for(const s of sites)s.model(kit,level)
   cost.push((kit.ix.length-mark)/3)
}
assert.ok(kit.p.every(Number.isFinite))
console.log({total,fail,worst,cost,trees:sg.streetTrees?.length,beds:beds.length})
if(issues.length)console.log(issues)
if(fail)process.exitCode=1

// More than one revolution at the game's fixed 60 Hz. Test the outer
// body, not just the centre, against the high resolution Swan Lake bank.
import {muteSwan} from '../cities/singapore/places/botanic/botanic-birds.js'
const saved=[]
let separation=Infinity,depth=Infinity,turn=0,distance=0,articulation=0
for(let frame=0;frame<9000;frame++){
 for(let i=0;i<2;i++){
   const w=muteSwan(frame/60,i)
   const a=saved[i]
   if(a){
     const delta=w.yaw-a.yaw
     distance=max(distance,hypot(a.x-w.x,a.z-w.z))
     turn=max(turn,abs(Math.atan2(Math.sin(delta),Math.cos(delta))))
     articulation=max(articulation,abs(a.tuck-w.tuck))
   }
   for(const u of [-.766,0,.756]){
      const x=w.x+u*Math.cos(w.yaw),z=w.z-u*Math.sin(w.yaw)
      depth=min(depth,sg.water(x,z)-sg.land(x,z))
   }
   if(i)separation=min(separation,hypot(w.x-saved[0].x,w.z-saved[0].z))
   saved[i]=w
 }
}
console.log({swanFrames:18000,separation,depth,turn,distance,articulation})
assert.ok(depth>.112&&turn<.0021&&distance<.009&&articulation<.042&&separation>1.817)
