// Verify original camera distances and the heel-to-toe contact across
// a walk, sprint, stop, turn and return. No simulated foot data.
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [tag='StrideFilm',ref='FollowHD']=process.argv.slice(2).filter(s=>!s.startsWith('--'))
const at=t=>'test/output/sg-hunt/'+t+'/'
const frames=t=>JSON.parse(readFileSync(at(t)+'actions.json')).stroll
const f=frames(tag),old=existsSync(at(ref)+'actions.json')?frames(ref):null
const dist=(x,y)=>Math.hypot(...x.map((v,i)=>v-y[i]))
const range=v=>[Math.min(...v),Math.max(...v)]
const report={
  frames:f.length,
  travel:f.slice(1).reduce((m,a,i)=>m+dist(a.p,f[i].p),0),
  axis:Math.min(...f.map(w=>w.solid)),
  crossing:f.filter(w=>w.gap<.29).length,
  entries:f.filter(w=>w.opacity<.929).length,
  distance:range(f.map(v=>v.camera)),
  speeds:[96,154,195,325,380].map(i=>f[i].speed),
  footfall:f.filter(w=>w.strike).map(w=>[w.i,w.strike]),
  turn:(f[301].yaw-f[195].yaw)*180/Math.PI,
  trajectoryDelta:old?Math.max(...f.map((w,i)=>dist(w.p,old[i].p))):null,
  cameraDelta:old?Math.max(...f.map((w,i)=>dist(w.cam,old[i].cam))):null,
  contacts:[]
}
for(let j=0;j<2;j++){
 const sole=f.map(w=>w.shoes[j])
 const support=sole.map(w=>w.gap<=.003)
 const land=[],lift=[]
 for(let i=1;i<sole.length;i++){
   if(support[i]&&!support[i-1])land.push(i)
   if(!support[i]&&support[i-1])lift.push(i)
 }
 const anchor=sole.map(s=>s.heel<.017&&s.toe<.017)
 const shift=[]
 for(let i=1;i<sole.length;i++)if(anchor[i]&&anchor[i-1]&&f[i].speed>.62&&f[i].speed<1.829){
   shift.push(1000*dist(sole[i].ankle,sole[i-1].ankle))
 }
 shift.sort((a,b)=>a-b)
 report.contacts.push({side:j?'R':'L',gap:range(sole.map(s=>s.gap)),land,lift,doublePatchFrames:shift.length,
   medianShiftMm:shift[shift.length>>1],maxShiftMm:shift.at(-1)})
}
console.log(report)
writeFileSync(at(tag)+'steps.json',JSON.stringify(report,null,2))
assert.equal(report.frames,405)
assert.ok(report.axis>.269&&report.speeds[1]>8.93&&report.speeds[2]<.02)
assert.ok(report.turn>178&&report.turn<182)
assert.ok(report.contacts.every(p=>p.land.length>=4&&p.lift.length>=4&&p.gap[0]>-.036&&p.doublePatchFrames>=30&&p.maxShiftMm<17&&p.medianShiftMm<1))
