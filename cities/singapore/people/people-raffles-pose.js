// Extra end-effector passes for hotel guests, cast on the standard
// 14 joints. All coordinates are measured in metres from the floor.
import {Vector3,Euler,MathUtils,Matrix4} from 'three'
const {sin,cos}=Math
const {smoothstep:S}=MathUtils
const a=new Vector3(),lip=new Vector3(),rim=new Vector3(),angles=new Euler()
// The handle has its own fixed grip. A conventional forearm twist
// becomes singular when a diner raises the hand directly up to the lip.
const cupGrip=new Matrix4(),trayInverse=new Matrix4(),palmLocal=new Matrix4()
// Millimetres from the cup foot to the middle knuckle. The contact
// rolls from the pad of the index finger to the inside bend.
const grip=[[97,29,15],[97,28,12],[98,27,9],[100,31,9],[100,32,11],[99,30,11],[98,28,11],[98,25,10],
   [98,26,7],[98,25,5],[97,24,3],[97,23,3],[96,22,5],[97,22,7],[97,22,5],[97,22,4],[98,22,4]]
export function teaPose(w,t,b,reach){
 const phase=t*.872+w.rhythm,scale=(w.height+w.width)*.5
 const f=w.fitted,side=w.cup?1:w.lookSide
 const turn=w.cue+t*.654,breath=sin(phase*2.103)
 const h=(w.seatHeight+.091)/w.height
 // Lift in an arc, let the wrist tip only at the lips, then clear the
 // rim before lowering the hand. Talk and drink cannot overlap.
 const clock=(t+w.cue*1.182)%10.19
 const sip=w.cup?S(clock,1.064,2.267)*(1-S(clock,3.011,4.493)):0
 const tilt=.46*S(clock,2.239,2.553)*(1-S(clock,2.804,3.087))
 const nod=.041*breath+.054*w.listen*sin(turn*6.137)
 b[0].makeRotationFromEuler(angles.set(-.047-.048*w.chat-.082*sip+.018*breath,.061*sin(turn),.017*cos(phase),'YXZ')).setPosition(0,h,0)
 b[1].makeRotationFromEuler(angles.set(nod-.142*sip+.118*tilt,.122*sin(phase*.767),.027*cos(phase),'YXZ')).setPosition(0,.697,-.022).premultiply(b[0])
 for(let i=0;i<2;i++){
   const s=i?1:-1,active=s===side
   if(i&&w.cup){
      const tea=b[12].makeRotationX(tilt)
      lip.set(.002,-.07,-.096).applyMatrix4(b[1])
      rim.set(0,.075,.044).applyMatrix4(tea)
      const hold=a.set(.131+.01*cos(turn),.769/w.height,-.39/scale)
      hold.lerp(lip.sub(rim),sip)
      hold.z-=.12*sip*(1-sip)
      tea.setPosition(hold)
      const amount=sip-.635*tilt
      const u=amount*16,j=Math.min(15,Math.floor(u)),angle=1.28*amount
      const at=i=>(grip[j][i]+(u-j)*(grip[j+1][i]-grip[j][i]))*.001
      cupGrip.makeRotationX(Math.PI*.5+angle).setPosition(at(0),at(1)-.301*sin(angle),at(2)+.301*cos(angle))
      b[13].multiplyMatrices(tea,cupGrip)
      a.set(0,-.229,0).applyMatrix4(b[13])
   }else if(active){
      const raised=w.chat*S(sin(phase*2.511),-.832,.341)
      a.set(s*(.138+.033*sin(turn)),(.784+.168*raised+.008*breath)/w.height,(-.277-.083*raised)/scale)
   }else{
      // Fold one wrist inwards, clear of the upholstered arm and of the
      // tablecloth. This foreground hand remains below the saucers.
      a.set(s*(.107+.019*cos(turn)),h+.119+.009*breath,-.188-.028*sin(turn))
   }
   reach(i,b[0],f,a,i&&w.cup?.229:.303)
 }
}
export function hotelPose(w,t,b,reach){
 const phase=t*1.149+w.rhythm,breath=sin(phase*1.863)
 if(w.role==='visitor')return
 const body=b[0],head=b[1]
 if(w.role==='waiter'){
   // Keep the tray stable in world space. A little motion follows the
   // server's tread, the rest is removed at the elbows and wrists.
   const stride=cos(w.phase*6.28318530718)*w.speed
   b[12].makeRotationFromEuler(angles.set(.006*breath,.014*stride,.007*stride)).setPosition(.008*stride,1.101+.006*stride+.003*breath,-.439)
   trayInverse.copy(b[12]).invert()
   for(let i=0;i<2;i++){
      const side=i?1:-1
      let height=-.057
      // The support point rolls from the thumb pad to the base of the
      // index finger as the elbow swings. Measure both in tray space
      // after each IK solve instead of baking an offset to a single gait.
      for(let pass=0;pass<3;pass++){
        a.set(side*.134,height,.09).applyMatrix4(b[12])
        reach(i,body,false,a,.305)
        if(pass===2)break
        const e=palmLocal.multiplyMatrices(trayInverse,b[10+i]).elements
        const thumb=-side*.016378*e[1]-.26553*e[5]-.045247*e[9]
        const knuckle=-side*.040404*e[1]-.321392*e[5]-.046879*e[9]
        const gap=e[13]+Math.max(thumb,knuckle)
        if(Math.abs(.00016-gap)<.00009)break
        height+=.00016-gap
      }
   }
   return
 }
 const door=w.role==='porter',greet=w.nod||0,ask=w.watch||0
 const check=door?0:S(sin(phase*.74),-.136,.69)*(1-ask)
 head.makeRotationFromEuler(angles.set(-.021+.025*breath-.199*greet-.357*check,
   .174*cos(phase*.657)*(1-ask)-w.glance*ask,.025*sin(phase),'YXZ')).setPosition(0,.697,-.022).premultiply(body)
 for(let i=0;i<2;i++){
   const s=i?1:-1
   if(door){
      a.set(s*(.044+.023*sin(phase)*.31),1.007+s*.018+.009*breath,-.207-.003*s)
      if(i)a.lerp(lip.set(-.036,1.274,-.178),greet)
   }else if(w.role==='guide'){
      const point=i?greet*.711+ask*.14:0
      a.set(s*(.126+.017*breath+.108*point),(1.08+.005*breath+.217*point)/w.height,-.449+.076*point)
   }else{
      const point=i?check:0
      a.set(s*(.139+.019*breath-.124*point),(1.172+.006*breath-.014*i-.008*point)/w.height,-.431-.065*point)
   }
   reach(i,body,w.fitted,a,.302)
 }
}
