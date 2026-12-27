import {Euler,Vector3,Matrix4,MathUtils} from 'three'
import {lawnCompanion} from '../../people/people.js'

const {cos,sin,max,sqrt}=Math,{smoothstep}=MathUtils
const angles=new Euler(),head=new Matrix4()
const hip=new Vector3(),foot=new Vector3(),normal=new Vector3(),pole=new Vector3()
const knee=new Vector3(),palm=new Vector3(),target=new Vector3(0,1,0),carpus=new Vector3()

function kitePose(w,t,b,arm,anchor,elbow){
 const a=t*(.587+.233*w.variation)+w.rhythm
 const pause=smoothstep(sin(a*1.081),.248,.943)
 const breath=.5+.5*sin(t*2.097+w.rhythm)
 const fitted=w.fitted||w.style===16
 const h=.904+.006*breath
 const turn=-.159+.097*sin(a*.578)
 const sway=.017*sin(a*.782)
 const pitch=.084+.037*sin(a*.753)
 const body=b[0].makeRotationFromEuler(angles.set(pitch,turn,sway,'YXZ')).setPosition(0,h,0)
 const look=.481+.123*sin(.896*a)-.344*pause
 const nod=.014*sin(a*7.6)
 const scan=-.128+.223*sin(.554*a)
 head.makeRotationFromEuler(angles.set(look+nod-pitch,scan-turn,-sway+.024*sin(a),'YXZ'))
 b[1].multiplyMatrices(body,head.setPosition(0,.697,-.022))
 b[12].identity();b[13].identity()
 for(let i=0;i<2;i++){
   const s=i?1:-1
   hip.set(s*.084,h,0)
   foot.set(s*.177,.089,-.117*s)
   normal.subVectors(foot,hip)
   const d=normal.length()
   normal.normalize()
   pole.set(s*.266,0,-1)
   pole.addScaledVector(normal,-normal.dot(pole)).normalize()
   knee.copy(hip).lerp(foot,.5).addScaledVector(pole,sqrt(max(.00001,.418**2-d*d*.25)))
   anchor(b[2+i],hip,knee);anchor(b[4+i],knee,foot)
   b[6+i].makeRotationFromEuler(angles.set(0,-s*.156,0,'YXZ')).setPosition(foot)
 }
 const pull=smoothstep(sin(a*.971),-.629,.716)
 palm.set(-.241+.292*pull-.015*cos(a),.879+.311*pull+.064*sin(a*1.873),-.164-.2*pull)
 arm(0,body,fitted,palm)
 // The vertical reel grip is measured in metres so it does not scale with the actor.
 palm.set(.37/w.width,1.37/w.height,-.35/((w.width+w.height)*.5))
 arm(1,body,fitted,palm,w.detail?.319:.301)
 if(w.detail){
   for(let i=0;i<3;i++){
     normal.subVectors(elbow,palm)
     normal.y=0;normal.normalize()
     carpus.copy(palm).addScaledVector(normal,.087)
     arm(1,body,fitted,carpus,.232)
   }
   pole.crossVectors(normal,target)
   b[13].makeBasis(pole,normal,target).setPosition(palm)
 }
}

export function kiteHandler(style,seed){
 return Object.assign(lawnCompanion(style,seed),{
   role:'kite',seatHeight:.43,guestPose:kitePose,gripDetail:true,groundedFeet:true
 })
}
