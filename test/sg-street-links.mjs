import {Singapore,closest} from '../cities/singapore/map/data.js'
import {Streets} from '../cities/singapore/transit/roadnet.js'
import {installLaneSurvey} from '../cities/singapore/streets/survey.js'
import {installConnections,connectedOutgoing} from '../cities/singapore/streets/links.js'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const sg=new Singapore(gunzipSync(readFileSync('cities/singapore/survey.bin.gz')))
const network=new Streets(sg)
installLaneSurvey(sg)
installConnections(sg,network)
const data=JSON.parse(readFileSync('cities/singapore/art/sg-street-markings/joins.json'))
const bytes=gunzipSync(Buffer.from(data.bytes,'base64'))
const rows=new Int32Array(bytes.buffer,bytes.byteOffset,bytes.length/4)
const v={sg,graph:network}
const visited=new Map(),targets=new Set(),roadTypes={}
let openings=0,entries=0,duplicate=0,nearest=1e3,worst=0,minSegment=1e6,upper=false
for(let i=0;i<rows.length;i+=3){
    const sign=rows[i],k=Math.abs(sign)-1,f=sg.ways[k]
    const spans=network.spans.get(f)
    const e=sign<0?spans[0].reverse:spans.at(-1).forward
    const g=sg.ways[rows[i+1]],p=closest(g,e.end.x,e.end.z,.324**2)
    assert(p&&p.i===rows[i+2])
    assert(!e.end.next.some(q=>q.end!==e.start))
    assert(!(g.flags&3)&&!(f.flags&3))
    const d=Math.sqrt(p.d2)
    nearest=Math.min(nearest,d)
    worst=Math.max(worst,d)
    targets.add(g)
    if(visited.has(e)){duplicate++;continue}
    visited.set(e,k)
    roadTypes[f.type]=(roadTypes[f.type]??0)+1
    const out=connectedOutgoing(v,e)
    assert(out.length>0)
    assert.equal(connectedOutgoing(v,e),out)
    openings++
    for(const target of out){
       const {entry,start,first,last,length,step,basis}=target
       assert(entry&&start===e.end&&target.end===basis.end)
       assert(step===basis.step&&step*(last-first)>0&&target.f.type<=19)
       const a=target.f.pts
       const firstDistance=Math.hypot(a[first+step]-start.x,a[first+step+1]-start.z)
       minSegment=Math.min(minSegment,firstDistance)
       let s=firstDistance
       for(let j=first+step;j!==last;j+=step)s+=Math.hypot(a[j+step]-a[j],a[j+step+1]-a[j+1])
       assert(Number.isFinite(s)&&Math.abs(s-length)<.001)
       assert(!(target.f.flags&4)||step>0)
       if(k===144644&&target.f===sg.ways[144678])upper=true
       entries++
    }
}
console.log({raw:rows.length/3,installed:network.repaired,openings,entries,duplicate,throughWays:targets.size,roadTypes,nearest,worst,minSegment,upper})
assert(upper&&nearest>=0&&worst<.324&&minSegment>=.12)

