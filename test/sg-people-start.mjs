// Repeat the filmed walking start with the real 60 Hz input trace.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {makeActor} from '../src/models/actors/actors.js'
import {Vector3} from 'three'
const [tag]=process.argv.slice(2).filter(arg=>!arg.startsWith('--'))
if(tag)assert.match(tag,/^[a-z0-9_-]+$/i)
const archived='test/output/sg-hunt/StepsSeal/actions.json',prior=!tag&&existsSync(archived)
const live='test/output/sg-hunt/'+(tag??'StrideFilm')+'/actions.json'
const track=JSON.parse(readFileSync(prior?archived:live)).stroll
const actor=makeActor(),foot=actor.userData.paddles[2]
const shell=actor.getObjectByName('City • shaded walkwear')
const joint=shell.skeleton.bones.indexOf(foot),{skinIndex}=shell.geometry.attributes
const floorAt=()=>2.113,dt=1/60,p=new Vector3()
const mm=n=>Math.round(n*1000)
const first=[]
for(let i=-8;i<92;i++){
  const a=track[i]||track[0],speed=i<0?0:a.speed
  actor.rotation.y=-a.face
  if(i<0)actor.position.set(-4193.05,2.113,-929.6)
  else actor.position.fromArray(a.p)
  actor.userData.pose({floorAt,t:i<0?a.t+i*dt:a.t,dt,speed,moveX:0,moveZ:-speed,casual:true,pushOff:a.force})
  actor.updateMatrixWorld(true)
  if(i<0)continue
  let y=Infinity
  for(let j=0;j<skinIndex.count;j++){
    if(skinIndex.getX(j)===joint)y=Math.min(y,shell.getVertexPosition(j,p).applyMatrix4(shell.matrixWorld).y)
  }
  const gap=y-floorAt()
  const ankle=foot.getWorldPosition(p)
  first.push({i,speed:a.speed.toFixed(2),gap:mm(gap),original:mm(a.shoes[0].gap),shift:mm(ankle.distanceTo(actor.position)),hip:mm(actor.children[0].children[0].position.y),height:mm(ankle.y-floorAt())})
}
const stutter=(rows,k='gap')=>Math.max(...rows.slice(1,-1).map((v,i)=>v[k]-.5*(rows[i][k]+rows[i+2][k])))
console.table(first.slice(24,42))
console.log('peak excess',stutter(first.slice(23,49)),prior?'original':'current capture',stutter(first.slice(23,49),'original'))
if(process.argv.includes('--strict'))assert(stutter(first.slice(23,49))<7)
