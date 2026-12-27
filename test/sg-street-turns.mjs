import {Singapore} from '../cities/singapore/map/data.js'
import {Streets} from '../cities/singapore/transit/roadnet.js'
import {installLaneSurvey} from '../cities/singapore/streets/survey.js'
import {installConnections} from '../cities/singapore/streets/links.js'
import {forbiddenTurn} from '../cities/singapore/streets/turns.js'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const graph=new Streets(sg)
installLaneSurvey(sg)
installConnections(sg,graph)
const v={sg,graph,path:[],kind:'saloon'}
const data=JSON.parse(readFileSync('cities/singapore/art/sg-street-markings/turns.json'))
const bytes=gunzipSync(Buffer.from(data.bytes,'base64'))
const list=new Int32Array(bytes.buffer,bytes.byteOffset,bytes.length>>2)
const stats={raw:data.rules,indexed:graph.turnCount,missed:0,chains:0,direct:0,only:0,exceptions:0,rejected:0,alternatives:0,median:0}
let boonLay=false,bukit=false
function segment(id,approach){
   const spans=graph.spans.get(sg.ways[Math.abs(id)-1])
   if(!spans?.length)return
   const pair=(id>0)===approach?spans.at(-1):spans[0]
   return id>0?pair.forward:pair.reverse
}
for(let i=0;i<list.length;){
   const n=list[i]>>3,flags=list[i]&7
   const rows=list.slice(i+1,i+n+1)
   i+=n+1
   const prior=Array.from(rows.slice(0,-1),id=>segment(id,true)),to=segment(rows.at(-1),false),e=prior.at(-1)
   if(!to||!prior.every(Boolean)||e.end!==to.start){stats.missed++;continue}
   v.path=prior.map(e=>({e}))
   const forbid=forbiddenTurn(v,e,to)
   if(flags&1){
      assert(!forbid,'Exclusive route refused '+rows)
      stats.only++
      for(const q of e.end.next){
         if(q===to||q.end===e.start)continue
         if(forbiddenTurn(v,e,q))stats.alternatives++
      }
   }else{
      assert(forbid,'No-turn route permitted '+rows)
      stats.rejected++
      if(n>2){
         stats.chains++
         // Arrivals in the middle of the median do not inherit a
         // restriction from an incoming road they never drove along.
         v.path=[{e}]
         if(!forbiddenTurn(v,e,to))stats.median++
         v.path=prior.map(e=>({e}))
      }else stats.direct++
   }
   if(flags&6){
      v.kind=flags&2?'bus':'taxi'
      if(!forbiddenTurn(v,e,to))stats.exceptions++
      v.kind='saloon'
   }
   if(rows.join(',')==='126492,126506')boonLay=forbid
   if(rows.join(',')==='112229,112224,112227'){
      v.path=[{e:prior[0]}]
      bukit=forbiddenTurn(v,e,to)
   }
}
console.log(stats)
assert.equal(stats.raw-stats.missed,stats.indexed)
assert(boonLay&&bukit&&stats.exceptions>0&&stats.indexed>=14000&&stats.median>7000)

