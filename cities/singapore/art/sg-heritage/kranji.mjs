// Horizontal reference points, natural heights and architectural datums.
// Only this small interpolated patch replaces the coarse island mesh.
import {sg} from '../../../../test/sg-data.mjs'
import {writeFileSync} from 'node:fs'
import {memorial,kranjiPoint,memorialOrigin,kranjiAngle,memorialLand,memorialBlend,planting,memorialBeds,slope} from '../../places/heritage/kranji-plan.js'
const {rows,trees}=planting()
const rr=x=>+x.toFixed(4)
const grade=(u,b)=>{
 const {x,z}=kranjiPoint(u,b)
 return rr(memorialLand(x,z,sg.bare(x,z))-28)
}
const us=[-80,-71,-69,-67,...Array.from({length:105},(_,i)=>(i-52)*1.253),67,69,71,80]
const bs=[-39.9,-31.7,-28.41,-26.81,...Array.from({length:150},(_,i)=>-25+i*1.185),16.677,18.78,20.616,22.716,32.25,34.668,102.454,104.812,109.479,111.139,117.93,119.92,136.202,138.961,152.44,157.6].sort((a,b)=>a-b)
const n=us.length
const lawn=bs.map(b=>us.map(u=>{
 const f=memorialBlend(u,b)
 return rr(grade(u,b)-.042+.044*f-.147*(1-f))
}))
const lines=rows.map(([x,b,m,d,s,a])=>[x,b,m,d,s,a,Array.from({length:m},(_,i)=>grade(x+s*i*d,b+a*d*i))])
const woodland=trees.map(([u,b,t,s])=>[u,b,t,rr(s),grade(u,b)])
const data={...memorial,angle:kranjiAngle,origin:memorialOrigin,lines,woodland,us,bs,lawn,beds:memorialBeds(rows).map(row=>row.map(rr))}
writeFileSync(new URL('./kranji-site.json',import.meta.url),JSON.stringify(data)+'\n')
console.log(n,bs.length,rows.length,lines.reduce((n,r)=>n+r[2],0))

