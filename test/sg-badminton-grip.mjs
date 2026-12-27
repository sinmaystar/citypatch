// Check the stroke envelope against the player's own head, chin, torso
// and free hand. This catches a bad quaternion taking the short way
// through the body in the frames immediately following a smash.
import * as T from 'three'
import assert from 'node:assert/strict'
import {singles} from '../plugins/badminton/match.js'
import {racketPlayer} from '../plugins/badminton/motion.js'
const V=(...v)=>new T.Vector3(...v)
const q={net:{halfWidth:3.05,top:x=>1.524+.026*Math.min(1,(x/3.05)**2)}}
const root=new T.Group(),sample=V(),head=V(),chin=V(),left=V(),chest=V()
const athlete=[racketPlayer(root,{side:1}),racketPlayer(root,{side:-1})]
function examine(p,k,out,v){
  const {actor:a,bat}=p.rig
  a.root.updateMatrixWorld(true)
  const local=(o,x,y,z)=>o.set(x,y,z).applyMatrix4(bat.matrix)
  head.set(0,0,-.006).applyMatrix4(a.head.matrixWorld)
  chin.set(0,-.064,-.045).applyMatrix4(a.head.matrixWorld)
  left.setFromMatrixPosition(a.arms[0].hand.matrixWorld)
  chest.set(0,.351,0).applyMatrix4(a.body.matrixWorld)
  for(const v of [head,chin,left,chest])a.root.worldToLocal(v)
  const report=(name,d,j)=>{
     if(!(name in out))out[name]={n:0,d:Infinity}
     const r=out[name]
     if(d<0)r.n++
     if(d<r.d)Object.assign(r,{d,k,side:p.side,j,kind:p.swing?.kind,until:p.swing?.hit-v.time,local:p.swing?.local?.toArray(),back:p.swing?.back,origin:bat.position.toArray(),world:sample.toArray(),head:head.toArray(),chest:chest.toArray()})
  }
  const near=(j,r)=>{
     report('head',sample.distanceTo(head)-.096-r,j)
     report('chin',sample.distanceTo(chin)-.063-r,j)
     report('free',sample.distanceTo(left)-.044-r,j)
     const x=sample.x-chest.x,y=sample.y-chest.y,z=sample.z-chest.z
     report('chest',Math.hypot(x*.754,y*.53,z)-.122-r,j)
     report('net',Math.max(sample.z+Math.abs(p.z),sample.y-1.539,.749-sample.y)-r,j)
  }
  for(let j=0;j<=13;j++){
     local(sample,0,-.073+j*.033,0)
     near(j,j<6?.015:.004)
  }
  for(let j=0;j<=12;j++){
     const angle=j*Math.PI/6
     local(sample,.099*Math.cos(angle),.471+.125*Math.sin(angle),0)
     near(14+j,.005)
  }
  local(sample,0,.471,0);near(27,.001)
}
function game(timing,short,mode=0,hz=60){
  const m=singles(q,()=>{},(p,s)=>p.rig.draw(v,1/240)<.057)
  const v=m.state,result={}
  v.participants.forEach((p,i)=>{p.rig=athlete[i];p.rig.bind(p)})
  for(let k=0;k<hz*145&&v.phase!=='final';k++){
     const {home:h,away:a}=v,mark=h.mark
     const start=v.phase==='ready'&&!v.wait&&v.age>.228
     const hit=v.phase==='rally'&&v.receiver===h&&mark&&!v.armed&&mark.time+v.struck<v.time+timing
     const shot=mode===1?'smash':mode===2?'drop':a.z< -4?'drop':'smash'
     const key=hit?shot:start?(short?'drop':'clear'):null
     m.update(1/hz,{x:hit?(a.x>.04?-1:1):0,forward:0,stroke:key})
     for(const p of v.participants){p.rig.draw(v,1/hz);examine(p,k,result,v)}
  }
  console.log('game',timing,short,mode,hz)
  for(const [key,r] of Object.entries(result)){
     console.log(key,r.n,Math.round(r.d*1000),r.kind,r.side,r.k,r.j,+r.until.toFixed(3))
     if(process.argv.includes('--detail')&&r.d<0)console.log(r)
     if(process.argv.includes('--strict'))assert.ok(r.d>0,'contact '+key)
  }
}
game(.245,false)
if(process.argv.includes('--sweep'))for(const hz of [23,40,60,120]){
  for(const t of [.213,.351,.693,1.12])for(const policy of [0,1,2])game(t,policy===1,policy,hz)
}
else if(!process.argv.includes('--fast')){
  game(.246,true)
  game(.95,false,1)
  game(.221,true,2,30)
}

