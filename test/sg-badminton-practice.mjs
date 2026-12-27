// Repeat ordinary timing and direction patterns to expose stalemates,
// non-responsive tactical choices and systematic service mistakes.
import {singles} from '../plugins/badminton/match.js'
import assert from 'node:assert/strict'
const q={net:{halfWidth:3.05,top:x=>1.524+.026*(x/3.05)**2}}
export function practice(key,wait,mv,forward=0,short=false,hz=60,signal=()=>{}){
 let contact=0,net=0,out=0,tape=0
 const m=singles(q,(type,d)=>{
    if(type==='strike'){
       contact++
       if(d.flight.net?.fault)net++
       if(d.flight.net?.tape)tape++
       if(!d.flight.inside)out++
    }
    signal(type,d)
 })
 const v=m.state
 for(let i=0;i<hz*228&&v.phase!=='final';i++){
    const mark=v.home.mark,r=v.phase==='ready',k=v.phase==='rally'&&v.receiver===v.home&&mark&&!v.armed&&mark.time+v.struck<v.time+wait
    const x=k?mv===2?1:mv===3?-1:v.away.x>.04?-mv:mv:0
    m.update(1/hz,{x,forward:k?forward:0,stroke:r?(short?'drop':'clear'):k&&key!=='none'?(key==='mixed'?(v.away.z< -4?'drop':'smash'):key):null})
 }
 return {key,wait,mv,forward,short,hz,home:v.home.score,away:v.away.score,longest:v.longest,time:Math.round(v.time),
   contact,net,out,tape,final:v.phase==='final'}
}
if(import.meta.main){
 const strict=process.argv.includes('--strict')
 for(const args of [['none',0,0],['clear',.223,0],['drop',.223,0],['smash',.223,0],['smash',1,1],['smash',.912,1],['smash',.898,0],['drop',.816,1],['clear',.988,1,1],['smash',.558,1,1],['clear',.022,1,1],['smash',-.158,0],['mixed',.274,1],['mixed',.384,1],['mixed',.26,1,0,true],['mixed',.237,2],['mixed',.237,3],['mixed',.45,0],['drop',.932,1]]){
    const r=practice(...args)
    console.log(args.join(' '),'  ',r.home+'-'+r.away,r.longest,r.time+'s',r.contact,r.net,r.out,r.tape)
    if(strict)assert.ok(r.final)
 }
}
