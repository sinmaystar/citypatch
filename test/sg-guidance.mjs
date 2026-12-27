// Unsimplified restrictions are checked again against every route, with
// the actual history of driven edges, independently of the planner trie.
import assert from 'node:assert/strict'
import {sg} from './sg-data.mjs'
import {singaporeGuidance,Streets} from '../cities/singapore/transit/roadnet.js'
import {forbiddenTurn,turnPrefixes} from '../cities/singapore/streets/turns.js'
import {installUnderpass} from '../cities/singapore/streets/underpass.js'
import {airportAccess} from '../cities/singapore/places/resort/forecourt.js'
import {installLaneSurvey} from '../cities/singapore/streets/survey.js'
import {installConnections} from '../cities/singapore/streets/links.js'
import {travelTable} from '../cities/singapore/travel/guidance.js'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
const n=Number(process.argv[2]||140)
installLaneSurvey(sg);airportAccess(sg);installUnderpass(sg)
const viaT1=!(sg.ways[110914].flags&2)
const graph=new Streets(sg)
installConnections(sg,graph)
assert.ok(travelTable(graph))
const call={sg,graph,path:[],kind:'car'}
const engine=turnPrefixes(sg,graph)
const data=JSON.parse(readFileSync('cities/singapore/art/sg-street-markings/turns.json'))
const bytes=gunzipSync(Buffer.from(data.bytes,'base64'))
const rules=new Int32Array(bytes.buffer,bytes.byteOffset,bytes.length>>2)
let via=0,restrictions=0,turns=0,entries=0
for(let i=0;i<rules.length;){
 const n=rules[i]>>3,j=i+n
 const leg=(x,last)=>{
   const spans=graph.spans.get(sg.ways[Math.abs(x)-1])
   const pair=(x>0)===last?spans?.at(-1):spans?.[0]
   return x>0?pair?.forward:pair?.reverse
 }
 const path=Array.from(rules.slice(i+1,j),x=>leg(x,true))
 const target=leg(rules[j],false)
 i=j+1
 if(!target||!path.every(Boolean)||target.start!==path.at(-1).end)continue
 const state=path.reduce((p,e)=>engine.step(p,e),engine.root)
 for(const q of target.start.next){
   const current=path.at(-1)
   const forbidden=path=>forbiddenTurn({...call,path},current,q)
   assert.equal(forbidden(state.path),forbidden(path.map(e=>({e}))))
   restrictions++
 }
 if(n>2)via++
}
const sites=[
 [-3862.641,-330.512],[6703.3,-3347.3],[-11751,-8807.57],[-11967,-8759],
 [-4104,-1603],[-4184,-922],[-3074,-1295],[-3039,-2515],
 [-5777,-3428],[-5936,-3491],[-3030,-2180],[-7428,-126],[-13786,-15893],
 [-3005,-599],[-2655,-950],[-2206,-1440],[11975.957,-9386.671],[11988.537,-9074.18],
 [11734.838,-9179.047],[-21109,-8971],[-9630,-7682],[-26058,-3972],
 [-14362,-6397],[-9431,-15786],[-8663,-15411],[-2825,-15611],[-9219,-8824],
 [7504,-8505],[1055,-13256],[4803,-12954],[-5387,-9570],[7103,-5217]
].map(([x,z],id)=>({x,z,id,name:String(id)}))
function verify(r){
 call.path=[]
 assert.ok(r.length>0)
 let cur
 for(const e of r.edges){
    if(e.entry)entries++
    assert(!((e.f.flags&4)&&e.step<0))
    assert(!(e.f.flags&2)&&e.length>=0)
    if(cur){
      assert.equal(cur.end.index,e.start.index)
      assert.equal(forbiddenTurn(call,cur,e),false,'illegal turn at '+cur.f.name+' '+e.f.name)
      turns++
    }
    call.path.push({e});cur=e
 }
 assert.ok(Math.abs(r.length-r.edges.reduce((s,e)=>s+e.length,0))<.05)
}
let seed=19837
const rand=()=>Math.floor(sites.length*(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const elapsed=[],missing=[]
let total=0
for(let k=0;k<n;k++){
 const a=k<sites.length-1?0:rand()
 let b=k<sites.length-1?k+1:rand()
 if(b===a)b=(a+1)%sites.length
 const t=performance.now()
 const route=graph.route(sites[a],sites[b])
 elapsed.push(performance.now()-t)
 if(!route){missing.push([a,b]);continue}
 verify(route)
 total+=route.length
 if(b===1)assert(route.exit?.names.includes('Bedok Jetty'))
 if(b===2)assert(route.exit?.names.includes('Summit Path'))
 if(b===3)assert(route.exit?.names.includes('Jungle Fall Path')&&route.exit.kinds.at(-1)===0)
 if(viaT1&&b===16)assert(route.exit?.names.includes('星耀樟宜连廊'))
}
elapsed.sort((a,b)=>a-b)
console.log({n,viaT1,sites:sites.length,km:Math.round(total/1000),entries,turns,missing,restrictions,via,ms:[.5,.9,.99,1].map(s=>+elapsed[Math.floor((elapsed.length-1)*s)].toFixed(2))})
const guide=singaporeGuidance(sg,graph)
const input={origin:sites[4],goal:sites[5],mode:'walk',road:false,time:0,reroute:true}
const advance=patch=>guide.update(Object.assign(input,patch,{time:input.time+.33}))
advance({})
const walk=guide.plan
assert.equal(walk.mode,'walk','Nearby walking directions still work without motor providers')
assert(Object.isFrozen(walk)&&Object.isFrozen(walk.points))
for(let j=2;j<walk.points.length;j+=2)advance({origin:{x:walk.points[j],z:walk.points[j+1]}})
assert(guide.next.remaining<2)

advance({origin:sites[0],goal:sites[1]})
assert(!guide.path&&!guide.next,'Without motor providers a far waypoint gives a bearing only')
advance({road:true})
assert(guide.path?.exit,'With a motor provider the foot itinerary can preview the drive and walk')
assert(guide.plan?.mode!=='road'&&guide.next?.foot!==false)
advance({mode:'unavailable',road:false})
assert(!guide.path&&!guide.plan&&!guide.next,'Mounting without road travel removes the road preview and all turn instructions')
advance({goal:{...sites[1]}})
assert(!guide.path&&!guide.next,'A fresh passenger or pedal bike route also gives a bearing only')
advance({mode:'walk',road:true})
assert(guide.path?.exit&&guide.plan?.mode!=='road')
advance({mode:'road'})
const plan=guide.plan
assert.equal(plan.mode,'road')
assert(plan.points.length>100&&plan.next?.name&&Number.isFinite(plan.next?.turn)&&plan.next.distance>=0)
assert.equal(plan.next,guide.next,'The cabin and atlas HUD use the same instruction')
assert(Object.isFrozen(plan.next))
const {stop,exit}=guide.path
advance({origin:stop})
assert(guide.next?.stop,'Drive to the end of the motor leg before continuing on foot')
advance({mode:'walk'})
assert.equal(guide.plan.mode,'walk')
assert(guide.next?.foot&&guide.plan.points===exit.pts,'Dismounting at the stop starts the same itinerary’s final walk')
advance({goal:null})
assert(!guide.path&&!guide.plan&&!guide.next,'Clearing the pin clears every route surface')
assert.equal(missing.length,0)
console.log('PASS walking-only edition, foot preview, unsupported mounts, motor instructions, parking walk and clear')
