// The palm centre check in sg-hoops.mjs is complemented here by samples
// of the actual skinned basketball / finger / forearm and face surfaces.
import * as T from 'three'
import {hoopPlayer} from '../plugins/basketball/motion.js'
import {pickup} from '../plugins/basketball/match.js'
import {R} from '../plugins/basketball/flight.js'
import assert from 'node:assert/strict'
const hz=Number(process.argv.find(x=>/^\d+$/.test(x))??120)
const root=new T.Group(),athlete=hoopPlayer(root,false)
const {avatar:a}=athlete,mesh=a.mesh
const {skinIndex:j,skinWeight:w,position:p}=mesh.geometry.attributes
const right=[],left=[],fore=[]
for(let i=0;i<p.count;i++){
  const hand=(j.getX(i)>=16&&j.getX(i)<=17?j.getX(i):j.getY(i)>=16&&j.getY(i)<=17&&w.getY(i)>.117?j.getY(i):-1)
  if(hand===16)left.push(i)
  else if(hand===17)right.push(i)
  else if([5,6,10,11,14,15].includes(j.getX(i)))fore.push(i)
}
const group=()=>({min:Infinity,max:-Infinity,count:0,delta:0})
const result={},sample=new T.Vector3(),head=new T.Vector3(),chin=new T.Vector3()
function check(key,value,frame,h){
 const q=result[key]??=group()
 if(value<q.min){q.min=value;q.low=[frame,h]}
 if(value>q.max){q.max=value;q.high=[frame,h]}
 q.count+=value<-.002?1:0
}
const court={width:15,length:28,arc:6.75}
const scenarios=[['ideal',.009],['early',.235],['late',-.141],['switch',.011,true,false],['lay',.009,false,true],['scoop',.01,true,true],['move',.118,true,true,.376]]
for(const [shot,stop,swap=false,run=false,advance=run?.536:.415] of scenarios){
 const game=pickup(court),v=game.state
 let contact=0,lay=false,switched=false
 const last=[0,1].map(()=>({q:new T.Quaternion(),p:new T.Vector3(),e:new T.Vector3()}))
 for(let k=0;k<hz*2;k++){
    const h=v.home.shot
    game.update(1/hz,{press:k===Math.round(advance*hz),shoot:!h||h.age<h.ideal-stop,
       x:0,y:run?1:0,run,swap:swap&&k===1})
    if(v.home.shot?.lay)lay=true
    if(v.home.shot?.hand<0)switched=true
    athlete.draw(v.home,v,1/hz)
    root.updateMatrixWorld(true)
    const age=v.home.shot?.age??-1
    const event=age<0?'dribble':v.home.shot.released?'released':'gather'
    const frame=shot+'-'+k
    if(k){
       for(let n=0;n<2;n++){
          const arm=a.arms[n],prior=last[n],Q=new T.Quaternion()
          arm.hand.getWorldQuaternion(Q)
          if(k>1)check('spin'+n,Q.angleTo(prior.q)*hz,frame,age)
          prior.q.copy(Q)
          arm.hand.getWorldPosition(sample)
          if(k>1)check('travel'+n,sample.distanceTo(prior.p)*hz,frame,age)
          prior.p.copy(sample)
          arm.elbow.getWorldPosition(sample)
          if(k>1)check('elbow'+n,sample.distanceTo(prior.e)*hz,frame,age)
          prior.e.copy(sample)
       }
    }
    head.set(0,0,.002).applyMatrix4(a.head.matrixWorld)
    chin.set(0,-.071,-.039).applyMatrix4(a.head.matrixWorld)
    for(const [id,pts] of [['L',left],['R',right],['forearm',fore]]){
       let ball=1.2,face=1.2
       for(let i=0;i<pts.length;i+=2){
          sample.fromBufferAttribute(p,pts[i])
          mesh.applyBoneTransform(pts[i],sample).applyMatrix4(mesh.matrixWorld)
          ball=Math.min(ball,sample.distanceTo(v.ball.p)-R)
          face=Math.min(face,sample.distanceTo(head)-.092,sample.distanceTo(chin)-.063)
       }
       if(process.argv.includes('--'+shot)&&event!=='dribble'&&id!=='forearm'){
          const arm=a.arms[id==='R'?1:0]
          const ideal=athlete.o[id==='R'?'right':'left']
          const C=arm.hand.getWorldPosition(sample)
          const actual=C.distanceTo(v.ball.p)
          a.root.worldToLocal(C)
          const error=C.distanceTo(ideal)
          console.log(event,frame,id,age.toFixed(3),Math.round(actual*1000),Math.round(ball*10000)/10,Math.round(error*1000),Math.round(ideal.distanceTo(v.home.pos)*1000))
       }
       if(event==='gather'&&id===(v.home.shot.finish<0?'L':'R')&&age>.128){
          check('locked',ball,frame,age);contact++
       }
       if(event==='gather'&&id===(v.home.shot.hand>0?'R':'L')&&age<.12)check('pickup',ball,frame,age)
       check(event+id,ball,frame,age)
       check('face'+id,face,frame,age)
    }
 }
 console.log(shot,contact,lay,switched)
 if(process.argv.includes('--strict'))assert.ok(contact>=3&&(!run||advance<.485||lay)&&(!swap||switched))
}
console.log({left:left.length,right:right.length,fore:fore.length,hz,R})
for(const [key,q] of Object.entries(result)){
 const factor=/^(spin|travel|elbow)/.test(key)?1:1000
 console.log(key,Math.round(q.min*factor*10)/10,Math.round(q.max*factor*10)/10,q.count,q.low[0],q.high[0])
}
if(process.argv.includes('--strict')){
  for(const side of ['L','R','forearm'])for(const phase of ['gather','dribble','released']){
    const q=result[phase+side]
    assert.ok(q.min>-.00155,phase+side+' penetration '+q.min+' at '+q.low)
  }
  assert.ok(result.locked.max<.001&&result.pickup.max<.001)
  for(const side of [0,1]){
    assert.ok(result['spin'+side].max<34)
    assert.ok(result['travel'+side].max<14.1)
  }
  for(const key of ['L','R','forearm'])assert.ok(result['face'+key].min>-.014)
}
