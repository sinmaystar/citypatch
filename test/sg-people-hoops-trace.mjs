import * as T from 'three'
import {hoopPlayer} from '../plugins/basketball/motion.js'
import {pickup} from '../plugins/basketball/match.js'
const [hzS='120',shot='late',cut='16',start='0',finish=''] = process.argv.slice(2),hz=+hzS
const root=new T.Group(),athlete=hoopPlayer(root,false),a=athlete.avatar
const scenarios={ideal:[.009],early:[.235],late:[-.141],switch:[.011,true],lay:[.009,false,true],scoop:[.01,true,true],move:[.118,true,true,.376]}
const [stop,swap=false,run=false,advance=run?.536:.415]=scenarios[shot]||scenarios.late
const game=pickup({width:15,length:28,arc:6.75}),v=game.state
const previous=a.arms.map(()=>({q:new T.Quaternion(),hand:new T.Vector3(),elbow:new T.Vector3()}))
const report=(vals)=>vals.map(q=>+Number(q).toFixed(2))
for(let k=0;k<hz*2;k++){
 const h=v.home.shot
 game.update(1/hz,{press:k===Math.round(advance*hz),shoot:!h||h.age<h.ideal-stop,x:0,y:run?1:0,run,swap:swap&&k===1})
 athlete.draw(v.home,v,1/hz)
 root.updateMatrixWorld(true)
 const snap=[]
 for(const [i,arm] of a.arms.entries()){
     const {q,hand,elbow}=previous[i]
     const r=arm.hand.getWorldQuaternion(new T.Quaternion())
     const p=arm.hand.getWorldPosition(new T.Vector3())
     const u=arm.elbow.getWorldPosition(new T.Vector3())
     snap.push(...[p.distanceTo(hand),q.angleTo(r)*.2,u.distanceTo(elbow)].map(d=>d*hz))
     q.copy(r);hand.copy(p);elbow.copy(u)
 }
 if(k>0&&k>=+start&&(!finish||k<=+finish)&&Math.max(...snap)>+cut){
    const P=v.home,Q=P.shot,o=athlete.o
    console.log(k,v.phase,P.hand,Q?.age?.toFixed(3),Q?.pressed?.toFixed(3),Q?.released,
      report(snap).join(','),'x y z',report(o.left.toArray()).join(','),report(o.right.toArray()).join(','),
      'yaw',P.yaw.toFixed(2),'body',report([o.turn,o.roll,o.pitch,o.crouch,o.jump]).join(','))
 }
}
